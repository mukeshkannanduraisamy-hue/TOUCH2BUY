import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { store } from "./config.ts";
import { orders } from "./db/schema.ts";
import { markPaid, markRefunded, type Db, type Order } from "./orders.ts";
import { createRazorpayOrder, findPayment, razorpayKeyId, refundInFull } from "./razorpay.ts";

/** What the browser needs to open Razorpay. The key ID is public by design; the secret stays on the server. */
export type PayDetails = { key: string; orderId: string; amount: number; store: string; name: string; mobile: string; email: string; secondsLeft: number };

export async function payDetails(db: Db, order: Order): Promise<PayDetails> {
  let orderId = order.razorpayOrderId;
  if (!orderId) {
    const created = await createRazorpayOrder(order.number, order.total);
    /* If the same order was sent twice at once, both must use the first Razorpay order, or a payment could go unnoticed. */
    const [mine] = await db.update(orders).set({ razorpayOrderId: created }).where(and(eq(orders.id, order.id), isNull(orders.razorpayOrderId))).returning({ id: orders.id });
    const [saved] = mine ? [] : await db.select({ first: orders.razorpayOrderId }).from(orders).where(eq(orders.id, order.id));
    orderId = saved?.first ?? created;
  }
  return { key: razorpayKeyId, orderId, amount: order.total * 100, store: store.name, name: order.name, mobile: order.mobile, email: order.email ?? "", secondsLeft: Math.max(0, Math.floor(((order.heldUntil?.getTime() ?? 0) - Date.now()) / 1000)) };
}

/** Records a confirmed payment. If it came too late for the stock, sends the money straight back. */
export async function settle(db: Db, pay: { razorpayOrderId: string; paymentId: string; amount: number }) {
  const { result, order } = await markPaid(db, pay);
  if (result === "refund_due" && order) {
    try {
      await refundInFull(pay.paymentId, order.total);
      await markRefunded(db, pay.paymentId);
    } catch (e) {
      /* Stays "refund due", which the admin panel lists. */
      console.error(`Refund for order ${order.number} failed. Do it by hand:`, e instanceof Error ? e.message : e);
    }
  }
  return result;
}

/** Asks Razorpay whether an order has been paid, and records it if so. */
export async function checkPayment(db: Db, razorpayOrderId: string) {
  const found = await findPayment(razorpayOrderId);
  return found ? settle(db, { razorpayOrderId, ...found }) : "none";
}
