import { and, eq, gt, lt, sql } from "drizzle-orm";
import * as t from "./db/schema.ts";
import type { Db } from "./orders.ts";

const DAY = 86_400_000;

/** Counts this try and says whether it is within the limits. Every key must be within its own limit.
    A refused try is not counted, so waiting always helps. */
export async function allowed(db: Db, limits: { key: string; most: number; minutes: number }[], now = Date.now()): Promise<boolean> {
  return db.transaction(async (tx) => {
    for (const { key } of [...limits].sort((a, b) => (a.key < b.key ? -1 : 1))) await tx.execute(sql`select pg_advisory_xact_lock(3, hashtext(${key}))`);
    for (const { key, most, minutes } of limits) {
      if ((await tx.$count(t.attempts, and(eq(t.attempts.key, key), gt(t.attempts.at, new Date(now - minutes * 60_000))))) >= most) return false;
    }
    await tx.insert(t.attempts).values(limits.map(({ key }) => ({ key, at: new Date(now) })));
    await tx.delete(t.attempts).where(lt(t.attempts.at, new Date(now - DAY)));
    return true;
  });
}
