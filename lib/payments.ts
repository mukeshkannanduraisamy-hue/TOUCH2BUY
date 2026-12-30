import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { store } from "./config.ts";
import { orders, returns } from "./db/schema.ts";
import { markPaid, markRefunded, type Db, type Order } from "./orders.ts";
import { createRazorpayOrder, findPayment, razorpayKeyId, refundOnce } from "./razorpay.ts";
import { claimRefund, moveReturn, unclaimRefund } from "./returns.ts";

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
  if (result === "refund_due" && order) await refundOrder(db, order);
  return result;
}

/** Sends back everything paid for an order that will not go ahead. */
export async function refundOrder(db: Db, order: Order): Promise<boolean> {
  if (order.paymentStatus !== "refund_due" || !order.razorpayPaymentId) return false;
  try {
    await refundOnce(order.razorpayPaymentId, order.total, order.number);
    await markRefunded(db, order.razorpayPaymentId);
    return true;
  } catch (e) {
    /* Stays "refund due", which the office lists with a button to try again. */
    console.error(`Refund for order ${order.number} failed:`, e instanceof Error ? e.message : JSON.stringify(e));
    return false;
  }
}

/** Refunds a return: through Razorpay when it was paid online, otherwise by UPI, which the team does by hand and notes here. */
export async function sendReturnRefund(db: Db, id: number, by: string, upiRef: string | null): Promise<{ ok: boolean; message?: string }> {
  const claimed = await claimRefund(db, id, upiRef);
  if (!claimed) return { ok: false, message: "Someone has already changed this return. Reload to see it." };
  const [order] = await db.select().from(orders).where(eq(orders.id, claimed.orderId));
  if (order.paymentMethod === "online") {
    try {
      if (!order.razorpayPaymentId) throw new Error("No payment number");
      await db.update(returns).set({ refundRef: await refundOnce(order.razorpayPaymentId, claimed.refund, `return-${id}`) }).where(eq(returns.id, id));
    } catch (e) {
      await unclaimRefund(db, id);
      console.error(`Refund for return ${id} failed:`, e instanceof Error ? e.message : JSON.stringify(e));
      return { ok: false, message: "Razorpay did not accept the refund. Nothing was sent. Try again in a few minutes." };
    }
  } else if (!upiRef) {
    await unclaimRefund(db, id);
    return { ok: false, message: "Enter the UPI reference number first." };
  }
  return moveReturn(db, id, "done", { by });
}

/** Asks Razorpay whether an order has been paid, and records it if so. */
export async function checkPayment(db: Db, razorpayOrderId: string) {
  const found = await findPayment(razorpayOrderId);
  return found ? settle(db, { razorpayOrderId, ...found }) : "none";
}
