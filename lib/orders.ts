import { createHash, randomBytes, randomInt, randomUUID } from "node:crypto";
import { and, eq, gt, inArray, isNotNull, lt, notInArray, or, sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { Address } from "./address.ts";
import { store } from "./config.ts";
import * as t from "./db/schema.ts";
import { checkPincode } from "./delivery.ts";
import { plural } from "./format.ts";
import { LETTERS } from "./order-number.ts";
import { couponDiscount, priceBag, type Quote } from "./pricing.ts";
import { moveStock } from "./stock.ts";
import type { BagLine, Product } from "./types.ts";

export type Db = NodePgDatabase<typeof t>;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
export type Order = typeof t.orders.$inferSelect;
export type Status = Order["status"];

export const hashKey = (key: string) => createHash("sha256").update(key).digest("hex");

const newNumber = () => Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join("").replace(/^(.{4})/, "$1-");

/* ---------- Reading products ---------- */

export async function loadProducts(db: Db | Tx, only?: { ids?: string[]; slug?: string }): Promise<Product[]> {
  const where = and(eq(t.products.active, true), only?.ids && inArray(t.products.id, only.ids), only?.slug ? eq(t.products.slug, only.slug) : undefined);
  const rows = await db.select().from(t.products).innerJoin(t.variants, and(eq(t.variants.productId, t.products.id), eq(t.variants.active, true))).where(where).orderBy(t.products.createdAt, t.products.id, t.variants.colourOrder, t.variants.sizeOrder);
  const found = new Map<string, Product>();
  for (const { products: p, variants: v } of rows) {
    let product = found.get(p.id);
    if (!product) found.set(p.id, (product = { id: p.id, slug: p.slug, name: p.name, category: p.category, fabric: p.fabric, ...(p.brand && { brand: p.brand }), occasions: p.occasions, price: p.price, mrp: p.mrp ?? undefined, newRank: p.newRank ?? undefined, bestRank: p.bestRank ?? undefined, colours: [], stock: {} }));
    if (!product.stock[v.colour]) { product.colours.push(v.colour); product.stock[v.colour] = {}; }
    product.stock[v.colour][v.size] = v.stock;
  }
  const photos = await db.select({ id: t.photos.id, productId: t.photos.productId, colour: t.photos.colour }).from(t.photos).where(only?.ids && inArray(t.photos.productId, only.ids)).orderBy(t.photos.place, t.photos.id);
  for (const { id, productId, colour } of photos) {
    const p = found.get(productId);
    if (!p) continue;
    const count = (p.photos ??= []).filter((x) => x.colour === (colour ?? undefined)).length;
    p.photos.push({ src: `/photos/${id}`, alt: `${p.name}${colour ? ` in ${colour.toLowerCase()}` : ""}, photo ${count + 1}`, ...(colour && { colour }) });
  }
  return [...found.values()];
}

export const findCoupon = async (db: Db | Tx, code: string) => (await db.select().from(t.coupons).where(eq(t.coupons.code, code)))[0] ?? null;

/* ---------- Placing an order ---------- */

export type NewOrder = { attempt: string; lines: BagLine[]; address: Address; method: "online" | "cod"; couponCode: string; expectedTotal: number; /** From connectionId(), or null when unknown. */ connection?: string | null; /** Set when the shopper is signed in. */ customerId?: string | null };
export type Placed =
  | { ok: true; order: Order; key: string }
  | { ok: false; reason: "changed"; message: string }
  | { ok: false; reason: "refused"; message: string }
  /** The same press of the button already made an order, but with other details. */
  | { ok: false; reason: "earlier"; order: Order; key: string };

const refuse = (message: string) => ({ ok: false, reason: "refused", message }) as const;
const changed = (message: string) => ({ ok: false, reason: "changed", message }) as const;

export async function placeOrder(db: Db, input: NewOrder, now = Date.now()): Promise<Placed> {
  await releaseExpired(db, now);
  const { address, connection = null } = input;
  const online = input.method === "online";
  const pieces = input.lines.reduce((a, l) => a + l.qty, 0);
  if (pieces > store.piecesPerOrder) return refuse(`${store.piecesPerOrder} pieces is the most in one order. Call us to order more.`);
  const key = randomBytes(32).toString("base64url");

  return db.transaction(async (tx): Promise<Placed> => {
    /* One order at a time for each press of the button, for each mobile number, then for each connection. This makes the repeat check and the limits reliable. */
    await tx.execute(sql`select pg_advisory_xact_lock(5, hashtext(${input.attempt}))`);
    await tx.execute(sql`select pg_advisory_xact_lock(1, hashtext(${address.mobile}))`);
    if (connection) await tx.execute(sql`select pg_advisory_xact_lock(2, hashtext(${connection}))`);

    /* The first try got through, but its answer was lost on the way back. */
    const [earlier] = await tx.select().from(t.orders).where(eq(t.orders.attempt, input.attempt)).for("update");
    if (earlier && (earlier.status === "expired" || earlier.status === "cancelled")) await tx.update(t.orders).set({ attempt: randomUUID() }).where(eq(t.orders.id, earlier.id));
    else if (earlier) {
      const [order] = await tx.update(t.orders).set({ keyHash: hashKey(key) }).where(eq(t.orders.id, earlier.id)).returning();
      return (await sameOrder(tx, order, input)) ? { ok: true, order, key } : { ok: false, reason: "earlier", order, key };
    }

    const today = await tx.$count(t.orders, and(eq(t.orders.mobile, address.mobile), gt(t.orders.createdAt, new Date(now - 86_400_000)), notInArray(t.orders.status, ["expired", "cancelled"])));
    if (today >= store.ordersPerDay) return refuse(`This mobile number has placed ${store.ordersPerDay} orders today. Call us to place another.`);

    if (online) {
      const unpaid = await tx.$count(t.orders, and(eq(t.orders.mobile, address.mobile), gt(t.orders.createdAt, new Date(now - 86_400_000)), eq(t.orders.status, "expired")));
      if (unpaid >= store.unpaidPerDay) return refuse("Several online orders from this number were not paid for today. Choose Cash on Delivery, or try again tomorrow.");
    }
    if (connection) {
      /* Every order counts here, unpaid ones too, because a new mobile number costs nothing to invent. */
      const here = await tx.$count(t.orders, and(eq(t.orders.connection, connection), gt(t.orders.createdAt, new Date(now - 86_400_000))));
      if (here >= store.ordersPerDayPerConnection) return refuse("Too many orders have come from this internet connection today. Try another connection, or call us.");
      if (online) {
        const [{ held }] = await tx.select({ held: sql<number>`coalesce(sum(${t.orderItems.qty}), 0)::int` }).from(t.orderItems).innerJoin(t.orders, eq(t.orders.id, t.orderItems.orderId)).where(and(eq(t.orders.connection, connection), eq(t.orders.status, "awaiting_payment")));
        if (held + pieces > store.heldPiecesPerConnection) return refuse(`Too many unpaid orders are open from this internet connection. Pay for one, or try again in ${store.holdMinutes} minutes.`);
      }
    }

    /* Lock the exact stock being bought, always in the same order so two shoppers cannot block each other. */
    const wanted = or(...input.lines.map((l) => and(eq(t.variants.productId, l.id), eq(t.variants.colour, l.colour), eq(t.variants.size, l.size))));
    const locked = await tx.select().from(t.variants).where(wanted).orderBy(t.variants.id).for("update");
    const products = await loadProducts(tx, { ids: [...new Set(input.lines.map((l) => l.id))] });
    const [coupon] = input.couponCode ? await tx.select().from(t.coupons).where(eq(t.coupons.code, input.couponCode)).for("update") : [];
    const quote = priceBag(input.lines, products, { coupon, couponCode: input.couponCode, pincode: address.pincode, now });

    const problem = checkQuote(quote, input);
    if (problem) return problem;
    const delivery = quote.delivery!;
    if (delivery.status !== "ok") return refuse(`We do not deliver to ${address.pincode} yet.`);

    const variantOf = (l: { id: string; colour: string; size: string }) => locked.find((v) => v.productId === l.id && v.colour === l.colour && v.size === l.size)!;
    if (quote.coupon) await tx.update(t.coupons).set({ used: sql`${t.coupons.used} + 1` }).where(eq(t.coupons.code, quote.coupon.code));

    /* A coupon can pay for everything. Then there is nothing to collect, online or at the door. */
    const free = quote.total === 0, waits = online && !free;
    let number = newNumber();
    while (await tx.$count(t.orders, eq(t.orders.number, number))) number = newNumber();
    const [order] = await tx.insert(t.orders).values({
      ...address, connection, customerId: input.customerId, number, keyHash: hashKey(key), attempt: input.attempt,
      status: waits ? "awaiting_payment" : "placed", paymentMethod: input.method, paymentStatus: waits ? "pending" : free ? "paid" : "due",
      itemsTotal: quote.itemsTotal, couponCode: quote.coupon?.code, discount: quote.coupon?.discount ?? 0, deliveryFee: quote.deliveryFee, total: quote.total,
      deliverBy: new Date(delivery.day), heldUntil: waits ? new Date(now + store.holdMinutes * 60_000) : null, createdAt: new Date(now),
    }).returning();
    for (const l of quote.lines) await moveStock(tx, variantOf(l).id, -l.qty, "order", { orderId: order.id });
    const known = await tx.select({ id: t.products.id, cost: t.products.cost, hsn: t.products.hsn }).from(t.products).where(inArray(t.products.id, quote.lines.map((l) => l.id)));
    await tx.insert(t.orderItems).values(quote.lines.map((l) => { const { cost, hsn } = known.find((k) => k.id === l.id)!; return { orderId: order.id, cost, hsn, variantId: variantOf(l).id, productId: l.id, slug: l.slug, name: l.name, colour: l.colour, size: l.size, price: l.price, qty: l.qty }; }));
    await log(tx, order.id, order.status, waits ? "Waiting for payment" : free ? "Order placed, nothing to pay" : "Order placed, Cash on Delivery");
    return { ok: true, order, key };
  });
}

/** Whether an order is what this request asks for, down to the address and the pieces. */
async function sameOrder(tx: Tx, order: Order, { address, lines, method, couponCode, expectedTotal }: NewOrder) {
  const items = await tx.select().from(t.orderItems).where(eq(t.orderItems.orderId, order.id));
  const list = (all: { id: string; colour: string; size: string; qty: number }[]) => all.map((l) => `${l.id} ${l.colour} ${l.size} ${l.qty}`).sort().join();
  return (Object.keys(address) as (keyof Address)[]).every((k) => (order[k] ?? null) === (address[k] ?? null)) && order.paymentMethod === method && (order.couponCode ?? "") === couponCode && order.total === expectedTotal && list(items.map((i) => ({ ...i, id: i.productId }))) === list(lines);
}

function checkQuote(q: Quote, input: NewOrder) {
  if (!q.lines.length) return changed("Your bag is empty.");
  const short = q.lines.filter((l) => l.qty < l.asked);
  if (q.gone || short.length) {
    const first = short[0];
    return changed(!first ? "Something in your bag is no longer sold." : first.available === 0 ? `${first.name} in size ${first.size} has just sold out.` : `Only ${plural(first.available, "piece", "pieces")} of ${first.name} in size ${first.size} left.`);
  }
  if (q.couponError) return changed(`${q.couponError}.`);
  if (q.total !== input.expectedTotal) return changed("The price of something in your bag has changed.");
  if (input.method === "cod" && q.codBlocked && q.total > 0) return refuse(`Cash on Delivery is not available for this order. ${q.codBlocked}.`);
  return null;
}

/** `status` is null when the order did not move and there is only something to note. */
export const log = (tx: Db | Tx, orderId: string, status: Status | null, note: string | null, by?: string) => tx.insert(t.orderEvents).values({ orderId, status, note, by });

/* ---------- Giving stock back ---------- */

export async function putBack(tx: Tx, order: Order, by?: string) {
  const items = await tx.select().from(t.orderItems).where(eq(t.orderItems.orderId, order.id)).orderBy(t.orderItems.variantId);
  for (const i of items) await moveStock(tx, i.variantId, i.qty, "order_ended", { orderId: order.id, by });
  if (order.couponCode) await tx.update(t.coupons).set({ used: sql`greatest(${t.coupons.used} - 1, 0)` }).where(eq(t.coupons.code, order.couponCode));
}

/** When the next unpaid order runs out of time, or null. */
export async function nextRelease(db: Db): Promise<number | null> {
  const [o] = await db.select({ at: t.orders.heldUntil }).from(t.orders).where(and(eq(t.orders.status, "awaiting_payment"), isNotNull(t.orders.heldUntil))).orderBy(t.orders.heldUntil).limit(1);
  return o?.at?.getTime() ?? null;
}

/** Puts the stock of unpaid orders back on sale once their time is up. Returns how many ended. */
export async function releaseExpired(db: Db, now = Date.now()) {
  /* Usually there is nothing to do, so look before locking anything. */
  const next = await nextRelease(db);
  if (next === null || next >= now) return 0;
  return db.transaction(async (tx) => {
    /* "Skip locked": if another request is already ending an order, leave it to that one. */
    const late = await tx.select().from(t.orders).where(and(eq(t.orders.status, "awaiting_payment"), lt(t.orders.heldUntil, new Date(now)))).limit(50).for("update", { skipLocked: true });
    /* One order puts back pieces 1 and 5, the next piece 3, while a shopper is buying 3 and 5. Taking every lock first, in the usual order, means nobody waits in a circle. */
    if (late.length) {
      const pieces = tx.select({ id: t.orderItems.variantId }).from(t.orderItems).where(inArray(t.orderItems.orderId, late.map((o) => o.id)));
      await tx.select({ id: t.variants.id }).from(t.variants).where(inArray(t.variants.id, pieces)).orderBy(t.variants.id).for("update");
      const codes = late.flatMap((o) => o.couponCode ?? []);
      if (codes.length) await tx.select({ code: t.coupons.code }).from(t.coupons).where(inArray(t.coupons.code, codes)).orderBy(t.coupons.code).for("update");
    }
    for (const order of late) {
      await putBack(tx, order);
      await tx.update(t.orders).set({ status: "expired", updatedAt: new Date(now) }).where(eq(t.orders.id, order.id));
      await log(tx, order.id, "expired", "Not paid in time. Stock released.");
    }
    return late.length;
  });
}

/** For when Razorpay cannot be reached straight after an order was saved, or when the shopper would rather change the bag. False if it is no longer waiting. */
export async function cancelUnpaid(db: Db, id: string, note: string) {
  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(t.orders).where(and(eq(t.orders.id, id), eq(t.orders.status, "awaiting_payment"))).for("update");
    if (!order) return false;
    await putBack(tx, order);
    await tx.update(t.orders).set({ status: "cancelled", updatedAt: new Date() }).where(eq(t.orders.id, id));
    await log(tx, id, "cancelled", note);
    return true;
  });
}

/* ---------- Payment ---------- */

/** "extra": the order did not need this money, so it has to go back and the order stays as it is. */
export type PaidResult = "paid" | "already" | "refund_due" | "extra" | "unknown";
export type Payment = { razorpayOrderId: string; paymentId: string; /** In paise. */ amount: number; /** When the shopper paid, which can be long before we hear of it. */ at?: number };

/* An old Razorpay order can still be paid days later. By then prices and coupons may have changed, so there is a limit. */
const tooLate = (order: Order, at: number, now: number) => {
  const end = (order.heldUntil ?? order.createdAt).getTime();
  return at > end + store.latePaymentMinutes * 60_000 || now > end + 86_400_000;
};
/** An order changed to Cash on Delivery can still be paid online until it is packed. After that the courier may already be collecting the cash. */
const waitsForCash = (order: Order) => order.status === "placed" && order.paymentStatus === "due";

/** Whether to take money the bank has only set aside. */
export const takesPayment = (order: Order, pay: { amount: number; at: number }, now = Date.now()) =>
  !order.razorpayPaymentId && pay.amount === order.total * 100 && (waitsForCash(order) || ((order.status === "awaiting_payment" || order.status === "expired") && !tooLate(order, pay.at, now)));

/** Records a payment that Razorpay has taken. Safe to call twice: the page and the webhook both do. */
export async function markPaid(db: Db, pay: Payment, now = Date.now()): Promise<{ result: PaidResult; order?: Order }> {
  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(t.orders).where(eq(t.orders.razorpayOrderId, pay.razorpayOrderId)).for("update");
    if (!order) return { result: "unknown" };
    if (order.razorpayPaymentId === pay.paymentId) return { result: "already", order };
    if (pay.amount !== order.total * 100) {
      console.error(`Payment ${pay.paymentId} is for ${pay.amount} paise but order ${order.number} is ${order.total} rupees`);
      return { result: "unknown", order };
    }
    const waiting = order.status === "awaiting_payment" || order.status === "expired";
    if (order.razorpayPaymentId || !(waiting || waitsForCash(order) || order.status === "cancelled")) return { result: "extra", order };
    const save = async (set: Partial<Order>, note: string) => {
      const [saved] = await tx.update(t.orders).set({ razorpayPaymentId: pay.paymentId, updatedAt: new Date(now), ...set }).where(eq(t.orders.id, order.id)).returning();
      await log(tx, order.id, saved.status === order.status ? null : saved.status, note);
      return saved;
    };
    const paid = { paymentStatus: "paid", paymentMethod: "online" } as const;
    const late = tooLate(order, pay.at ?? now, now);
    const refund = async (why: string) => ({ result: "refund_due" as const, order: await save({ paymentStatus: "refund_due", status: "cancelled" }, `${why} Full refund due.`) });

    if (waitsForCash(order)) return { result: "paid", order: await save(paid, "Paid online after all. There is no cash to collect") };
    if (order.status === "cancelled") return refund("Paid after the order was cancelled.");
    if (order.status === "awaiting_payment" && late) {
      await putBack(tx, order);
      return refund("Payment received too late.");
    }
    if (order.status === "awaiting_payment") return { result: "paid", order: await save({ ...paid, status: "placed", heldUntil: null }, "Payment received") };

    /* The money arrived after the stock was let go. Go ahead only if the same order could still be placed, otherwise refund. */
    if (late) return refund("Payment received too late.");
    const items = await tx.select().from(t.orderItems).where(eq(t.orderItems.orderId, order.id));
    const stock = await tx.select().from(t.variants).where(inArray(t.variants.id, items.map((i) => i.variantId))).orderBy(t.variants.id).for("update");
    const products = await loadProducts(tx, { ids: [...new Set(items.map((i) => i.productId))] });
    if (items.some((i) => (products.find((p) => p.id === i.productId)?.price ?? Infinity) > i.price)) return refund("Payment received after a price went up.");
    if (order.couponCode) {
      const [coupon] = await tx.select().from(t.coupons).where(eq(t.coupons.code, order.couponCode)).for("update");
      const still = couponDiscount(coupon, order.itemsTotal, now);
      if ("error" in still || still.discount < order.discount) return refund("Payment received after the coupon ended.");
    }
    if (items.every((i) => stock.find((v) => v.id === i.variantId)!.stock >= i.qty)) {
      for (const i of items) await moveStock(tx, i.variantId, -i.qty, "order", { orderId: order.id });
      if (order.couponCode) await tx.update(t.coupons).set({ used: sql`${t.coupons.used} + 1` }).where(eq(t.coupons.code, order.couponCode));
      return { result: "paid", order: await save({ ...paid, status: "placed", heldUntil: null }, "Payment received late. Stock was still available.") };
    }
    return refund("Payment received after the items sold out.");
  });
}

export async function markRefunded(db: Db, paymentId: string) {
  await db.update(t.orders).set({ paymentStatus: "refunded", updatedAt: new Date() }).where(and(eq(t.orders.razorpayPaymentId, paymentId), eq(t.orders.paymentStatus, "refund_due")));
}

/** Changes an unpaid online order to Cash on Delivery, for when a UPI or card payment will not go through. */
export async function switchToCod(db: Db, id: string, now = Date.now()): Promise<{ ok: true } | { ok: false; message: string }> {
  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(t.orders).where(eq(t.orders.id, id)).for("update");
    if (order?.status !== "awaiting_payment" || !order.heldUntil || order.heldUntil.getTime() < now) return { ok: false, message: "This order can no longer be changed." };
    if (codBlockedFor(order, now)) return { ok: false, message: "Cash on Delivery is not available for this order." };
    await tx.update(t.orders).set({ status: "placed", paymentMethod: "cod", paymentStatus: "due", heldUntil: null, updatedAt: new Date(now) }).where(eq(t.orders.id, id));
    await log(tx, id, "placed", "Changed to Cash on Delivery");
    return { ok: true };
  });
}

export const codBlockedFor = (order: Pick<Order, "total" | "pincode">, now = Date.now()) => {
  const d = checkPincode(order.pincode, order.total, now);
  return d.status !== "ok" || !d.cod;
};

/* ---------- Reading one order ---------- */

/** Needs the key from the customer's cookie, or the account it was placed from. Anything wrong looks the same as a wrong number. */
export async function findOrder(db: Db, number: string, who: { key?: string; customerId?: string }, now = Date.now()) {
  const mine = or(who.key ? eq(t.orders.keyHash, hashKey(who.key)) : undefined, who.customerId ? eq(t.orders.customerId, who.customerId) : undefined);
  if (!mine) return null;
  const [order] = await db.select().from(t.orders).where(and(eq(t.orders.number, number), mine));
  if (!order) return null;
  const items = await db.select().from(t.orderItems).where(eq(t.orderItems.orderId, order.id)).orderBy(t.orderItems.id);
  const events = await eventsOf(db, order.id);
  /* Held: not paid yet, but there is still time to. */
  return { order, items, events, held: order.status === "awaiting_payment" && (order.heldUntil?.getTime() ?? 0) > now };
}
export type FullOrder = NonNullable<Awaited<ReturnType<typeof findOrder>>>;

/** The steps an order went through. Notes for the team are left out. */
const eventsOf = async (db: Db, orderId: string) => (await db.select({ status: t.orderEvents.status, at: t.orderEvents.at }).from(t.orderEvents).where(eq(t.orderEvents.orderId, orderId)).orderBy(t.orderEvents.id)).flatMap(({ status, at }) => (status ? [{ status, at }] : []));

/** For someone who knows the order number and the mobile number on it. Leaves out the name, address, payment and prices. */
export async function trackOrder(db: Db, number: string, mobile: string) {
  const [o] = await db.select().from(t.orders).where(and(eq(t.orders.number, number), eq(t.orders.mobile, mobile)));
  if (!o) return null;
  const items = await db.select({ productId: t.orderItems.productId, slug: t.orderItems.slug, name: t.orderItems.name, colour: t.orderItems.colour, size: t.orderItems.size, qty: t.orderItems.qty }).from(t.orderItems).where(eq(t.orderItems.orderId, o.id)).orderBy(t.orderItems.id);
  return { number: o.number, status: o.status, deliverBy: o.deliverBy, courier: o.courier, trackingNumber: o.trackingNumber, city: o.city, items, events: await eventsOf(db, o.id) };
}
export type Tracked = NonNullable<Awaited<ReturnType<typeof trackOrder>>>;
