import { randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { and, asc, count, desc, eq, gt, inArray, isNull, lt, sql } from "drizzle-orm";
import type { Address } from "./address.ts";
import { store } from "./config.ts";
import * as t from "./db/schema.ts";
import { hashKey, type Db, type Order } from "./orders.ts";

/* Signing in: a code goes to the email address, and the browser that asked for it types it in. There are no passwords to steal. */

export type Customer = typeof t.customers.$inferSelect;
export type SavedAddress = Address & { id: number };
/** Turns a private text into a code only this store can make. See scramble() in connection.ts. */
type Scramble = (text: string) => string;

export const CODE_MINUTES = 10;
export const CODE_TRIES = 5;
const DAY = 86_400_000;
const newKey = () => randomBytes(32).toString("base64url");

export function readEmail(raw: unknown): string | null {
  const v = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  return v.length <= 120 && /^[^\s@<>",;:]+@[^\s@<>",;:]+\.[^\s@<>",;:]{2,}$/.test(v) ? v : null;
}

/** Makes a code to send by email, and a key for the browser that asked. */
export async function startSignIn(db: Db, email: string, scramble: Scramble, now = Date.now()) {
  const browserKey = newKey();
  const browserHash = hashKey(browserKey);
  const code = String(randomInt(1_000_000)).padStart(6, "0");
  await db.delete(t.loginCodes).where(lt(t.loginCodes.expiresAt, new Date(now)));
  await db.insert(t.loginCodes).values({ browserHash, email, codeHash: scramble(`${browserHash}:${code}`), expiresAt: new Date(now + CODE_MINUTES * 60_000) });
  return { browserKey, code };
}

export type SignIn = { ok: true; key: string; customer: Customer } | { ok: false; triesLeft: number };

/** 0 tries left also means the code has run out or was asked for in another browser. */
export async function finishSignIn(db: Db, browserKey: string, code: string, scramble: Scramble, now = Date.now()): Promise<SignIn> {
  const browserHash = hashKey(browserKey);
  /* Count the try before looking at it, so many tries at once cannot get past the limit. */
  const [asked] = await db.update(t.loginCodes).set({ tries: sql`${t.loginCodes.tries} + 1` }).where(and(eq(t.loginCodes.browserHash, browserHash), lt(t.loginCodes.tries, CODE_TRIES), gt(t.loginCodes.expiresAt, new Date(now)))).returning();
  if (!asked) return { ok: false, triesLeft: 0 };
  const want = Buffer.from(asked.codeHash);
  const got = Buffer.from(scramble(`${browserHash}:${code}`));
  if (want.length !== got.length || !timingSafeEqual(want, got)) return { ok: false, triesLeft: CODE_TRIES - asked.tries };
  return db.transaction(async (tx) => {
    /* A code works once, even when it is sent twice at the same moment. */
    const [mine] = await tx.delete(t.loginCodes).where(eq(t.loginCodes.browserHash, browserHash)).returning();
    if (!mine) return { ok: false, triesLeft: 0 };
    const [customer] = await tx.insert(t.customers).values({ email: asked.email }).onConflictDoUpdate({ target: t.customers.email, set: { email: asked.email } }).returning();
    const key = newKey();
    await tx.delete(t.sessions).where(lt(t.sessions.expiresAt, new Date(now)));
    await tx.insert(t.sessions).values({ keyHash: hashKey(key), customerId: customer.id, createdAt: new Date(now), expiresAt: new Date(now + store.signedInDays * DAY) });
    return { ok: true, key, customer };
  });
}

export async function findSession(db: Db, key: string, now = Date.now()): Promise<{ customer: Customer; since: Date } | null> {
  const [row] = await db.select({ customer: t.customers, since: t.sessions.createdAt }).from(t.sessions).innerJoin(t.customers, eq(t.customers.id, t.sessions.customerId)).where(and(eq(t.sessions.keyHash, hashKey(key)), gt(t.sessions.expiresAt, new Date(now))));
  return row ?? null;
}
export const endSession = (db: Db, key: string) => db.delete(t.sessions).where(eq(t.sessions.keyHash, hashKey(key)));
export const endAllSessions = (db: Db, customerId: string) => db.delete(t.sessions).where(eq(t.sessions.customerId, customerId));

/* ---------- Addresses ---------- */

const fields = ({ name, mobile, line1, line2, landmark, city, state, pincode }: Address) => ({ name, mobile, line1, line2, landmark, city, state, pincode });

export async function listAddresses(db: Db, customer: Pick<Customer, "id" | "email">): Promise<SavedAddress[]> {
  const rows = await db.select().from(t.addresses).where(eq(t.addresses.customerId, customer.id)).orderBy(desc(t.addresses.usedAt), desc(t.addresses.id));
  return rows.map((a) => ({ id: a.id, ...fields({ ...a, email: null }), email: customer.email }));
}

/** Saves a new address, or changes one. The same address is never kept twice. */
export async function saveAddress(db: Db, customerId: string, a: Address, id?: number, now = Date.now()): Promise<{ ok: boolean; message?: string }> {
  const value = { ...fields(a), usedAt: new Date(now) };
  if (id) return { ok: (await db.update(t.addresses).set(value).where(and(eq(t.addresses.id, id), eq(t.addresses.customerId, customerId))).returning({ id: t.addresses.id })).length === 1 };
  const [twin] = await db.update(t.addresses).set({ usedAt: value.usedAt }).where(and(eq(t.addresses.customerId, customerId), eq(t.addresses.name, a.name), eq(t.addresses.mobile, a.mobile), eq(t.addresses.line1, a.line1), eq(t.addresses.line2, a.line2), eq(t.addresses.city, a.city), eq(t.addresses.pincode, a.pincode))).returning({ id: t.addresses.id });
  if (twin) return { ok: true };
  if (await db.$count(t.addresses, eq(t.addresses.customerId, customerId)) >= store.maxAddresses) return { ok: false, message: `${store.maxAddresses} addresses is the most you can save. Remove one first.` };
  await db.insert(t.addresses).values({ customerId, ...value });
  return { ok: true };
}
export const removeAddress = (db: Db, customerId: string, id: number) => db.delete(t.addresses).where(and(eq(t.addresses.id, id), eq(t.addresses.customerId, customerId)));

export const saveProfile = (db: Db, customerId: string, set: { name: string | null; mobile: string | null }) => db.update(t.customers).set(set).where(eq(t.customers.id, customerId));

/* ---------- Wishlist ---------- */

/** Adds and removes, then gives the whole list, oldest first. Pieces the shop does not know are left out, and past the most there is room for the oldest go. */
export async function syncWishes(db: Db, customerId: string, add: string[], remove: string[], now = Date.now()): Promise<string[]> {
  return db.transaction(async (tx) => {
    const mine = eq(t.wishes.customerId, customerId);
    if (remove.length) await tx.delete(t.wishes).where(and(mine, inArray(t.wishes.productId, remove)));
    if (add.length) {
      const known = new Set((await tx.select({ id: t.products.id }).from(t.products).where(inArray(t.products.id, add))).map((p) => p.id));
      const rows = [...new Set(add)].filter((id) => known.has(id)).map((productId, i) => ({ customerId, productId, addedAt: new Date(now + i) }));
      if (rows.length) await tx.insert(t.wishes).values(rows).onConflictDoNothing();
    }
    const list = (await tx.select({ id: t.wishes.productId }).from(t.wishes).where(mine).orderBy(asc(t.wishes.addedAt), asc(t.wishes.productId))).map((w) => w.id);
    const over = list.slice(0, Math.max(0, list.length - store.maxWishes));
    if (over.length) await tx.delete(t.wishes).where(and(mine, inArray(t.wishes.productId, over)));
    return list.slice(over.length);
  });
}

/* ---------- Orders ---------- */

export type OrderRow = Pick<Order, "id" | "number" | "status" | "paymentStatus" | "paymentMethod" | "total" | "createdAt" | "deliverBy"> & { items: { productId: string; slug: string; name: string; colour: string; size: string; qty: number }[] };

export async function listOrders(db: Db, customerId: string, page = 1, size = 10): Promise<{ orders: OrderRow[]; total: number }> {
  const where = eq(t.orders.customerId, customerId);
  const [rows, total] = await Promise.all([
    db.select().from(t.orders).where(where).orderBy(desc(t.orders.createdAt)).limit(size).offset((page - 1) * size),
    db.$count(t.orders, where),
  ]);
  const items = rows.length ? await db.select().from(t.orderItems).where(sql`${t.orderItems.orderId} in ${rows.map((o) => o.id)}`).orderBy(t.orderItems.id) : [];
  return { total, orders: rows.map((o) => ({ ...o, items: items.filter((i) => i.orderId === o.id) })) };
}

/** Orders placed with this email address before signing in. */
const loose = (email: string) => and(isNull(t.orders.customerId), eq(sql`lower(${t.orders.email})`, email));
export async function countLoose(db: Db, email: string) {
  const [{ n }] = await db.select({ n: count() }).from(t.orders).where(loose(email));
  return n;
}
/** Anyone can type any email at checkout, so an order joins an account only with the mobile number that is on it. */
export async function addLoose(db: Db, customer: Pick<Customer, "id" | "email">, mobile: string) {
  return (await db.update(t.orders).set({ customerId: customer.id }).where(and(loose(customer.email), eq(t.orders.mobile, mobile))).returning({ id: t.orders.id })).length;
}
