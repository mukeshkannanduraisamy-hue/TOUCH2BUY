import { eq, sql } from "drizzle-orm";
import { readEmail } from "./accounts.ts";
import * as t from "./db/schema.ts";
import type { Db } from "./orders.ts";
import { isRight, type Right } from "./rights.ts";

/* The people the owners let into the store office. */

export const STAFF_MOST = 50;
export type Staff = typeof t.staff.$inferSelect;

export const staffList = (db: Db) => db.select().from(t.staff).orderBy(t.staff.createdAt);
export const rightsIn = async (db: Db, email: string): Promise<Right[] | null> => (await db.select({ rights: t.staff.rights }).from(t.staff).where(eq(t.staff.email, email)))[0]?.rights ?? null;

/** Adds someone, or changes what they may do. `owners` are the addresses in ADMIN_EMAILS. */
export async function saveStaff(db: Db, raw: { email: string; name: string; rights: unknown[] }, by: string, owners: string[], add: boolean): Promise<{ ok: boolean; message?: string }> {
  const email = readEmail(raw.email), rights = [...new Set(raw.rights.filter(isRight))];
  if (!raw.name) return { ok: false, message: "Enter their name." };
  if (!email) return { ok: false, message: "Enter an email address like name@example.com." };
  if (owners.includes(email)) return { ok: false, message: "This is an owner’s address. Owners can already open everything." };
  if (!rights.length) return { ok: false, message: "Choose at least one thing they may do." };
  if (!add) return (await db.update(t.staff).set({ name: raw.name, rights }).where(eq(t.staff.email, email)).returning({ email: t.staff.email })).length ? { ok: true } : { ok: false, message: "This person is no longer on the team. Reload to see who is." };
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(4, 2)`);
    if (await tx.$count(t.staff, eq(t.staff.email, email))) return { ok: false, message: "This person is already on the team. Change what they may do in the list." };
    if ((await tx.$count(t.staff)) >= STAFF_MOST) return { ok: false, message: `${STAFF_MOST} people is the most. Remove someone first.` };
    await tx.insert(t.staff).values({ email, name: raw.name, rights, addedBy: by });
    return { ok: true };
  });
}

/** Takes effect at their next click: the office looks here every time. Their own account and orders as a shopper stay. */
export const removeStaff = async (db: Db, email: string) => (await db.delete(t.staff).where(eq(t.staff.email, email)).returning({ email: t.staff.email })).length > 0;
