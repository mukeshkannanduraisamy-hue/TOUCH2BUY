import { eq, sql } from "drizzle-orm";
import { stockMoves, variants } from "./db/schema.ts";
import type { Tx } from "./orders.ts";

export type MoveReason = (typeof stockMoves.$inferSelect)["reason"];

/** The only way stock changes, so the history is always complete. The database refuses to go below zero. Returns what is left. */
export async function moveStock(tx: Tx, variantId: number, change: number, reason: MoveReason, more: { orderId?: string; note?: string | null; by?: string } = {}) {
  const [{ stock }] = await tx.update(variants).set({ stock: sql`${variants.stock} + ${change}` }).where(eq(variants.id, variantId)).returning({ stock: variants.stock });
  await tx.insert(stockMoves).values({ variantId, change, left: stock, reason, ...more });
  return stock;
}
