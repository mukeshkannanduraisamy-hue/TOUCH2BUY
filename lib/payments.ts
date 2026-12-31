import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { store } from "./config.ts";
import { orders, returns } from "./db/schema.ts";
import { log, markPaid, markRefunded, takesPayment, type Db, type Order, type Payment } from "./orders.ts";
import { createRazorpayOrder, paymentsFor, razorpayKeyId, refundOnce, takePayment } from "./razorpay.ts";
import { claimRefund, moveReturn, reopenRefund, unclaimRefund } from "./returns.ts";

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

/** Records money that Razorpay has taken. Sends it straight back if it came too late, or if the order did not need it. */
export async function settle(db: Db, pay: Payment) {
  const { result, order } = await markPaid(db, pay);
  if (result === "refund_due" && order) await refundOrder(db, order);
  /* Fails loudly when the money cannot be sent back, so that Razorpay reports the payment again later and this is tried again. */
  if (result === "extra" && order) {
    const { sent } = await refundOnce(pay.paymentId, pay.amount / 100, `extra-${order.number}`);
    if (sent) await log(db, order.id, null, `A payment of ₹${(pay.amount / 100).toLocaleString("en-IN")} that this order did not need came in and was sent back. Razorpay payment ${pay.paymentId}`);
  }
  return result;
}

/** For a refund that Razorpay had accepted and the bank then turned down. The office lists it as still to send. */
export async function refundFailed(db: Db, { id, paymentId, ref }: { id: string; paymentId: string; ref: string | null }) {
  const back = ref?.match(/^return-(\d{1,9})$/)?.[1];
  if (back) return reopenRefund(db, Number(back), id);
  const extra = ref?.match(/^extra-(.+)$/)?.[1];
  const [order] = extra ? await db.select({ id: orders.id }).from(orders).where(eq(orders.number, extra))
    : await db.update(orders).set({ paymentStatus: "refund_due", updatedAt: new Date() }).where(and(eq(orders.razorpayPaymentId, paymentId), eq(orders.paymentStatus, "refunded"))).returning({ id: orders.id });
  if (order) await log(db, order.id, null, `The bank turned down the refund. ${extra ? `Send it again in Razorpay, for payment ${paymentId}` : "Send it again"}`);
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
  const changed = { ok: false, message: "Someone has already changed this return. Reload to see it." };
  const [found] = await db.select().from(returns).innerJoin(orders, eq(orders.id, returns.orderId)).where(eq(returns.id, id));
  if (!found || found.returns.status !== "received" || found.returns.kind !== "refund") return changed;
  const { returns: row, orders: order } = found;
  /* The money went out last time, and only the last step was missed. */
  if (row.refundRef) return moveReturn(db, id, "done", { by });
  /* A coupon that paid for everything leaves nothing to send back. */
  const online = order.paymentMethod === "online" && row.refund > 0;
  const ref = row.refund === 0 ? "nothing to send" : online ? null : upiRef;
  if (!online && !ref) return { ok: false, message: "Enter the UPI reference number first." };
  if (!(await claimRefund(db, id, ref))) return changed;
  if (online) {
    try {
      if (!order.razorpayPaymentId) throw new Error("No payment number");
      const { id: refundRef } = await refundOnce(order.razorpayPaymentId, row.refund, `return-${id}`);
      await db.update(returns).set({ refundRef }).where(eq(returns.id, id));
    } catch (e) {
      await unclaimRefund(db, id);
      console.error(`Refund for return ${id} failed:`, e instanceof Error ? e.message : JSON.stringify(e));
      return { ok: false, message: "Razorpay did not accept the refund. Nothing was sent. Try again in a few minutes." };
    }
  }
  return moveReturn(db, id, "done", { by });
}

/** Asks Razorpay what has been paid for an order, and records it. Money that is only set aside is taken when the order can still use it.
    Otherwise it is left alone, and the bank gives it back by itself. */
export async function checkPayment(db: Db, razorpayOrderId: string) {
  const all = await paymentsFor(razorpayOrderId);
  const taken = all.filter((p) => p.taken);
  if (!taken.length) for (const p of all) {
    const [order] = await db.select().from(orders).where(eq(orders.razorpayOrderId, razorpayOrderId));
    /* Someone else took it while we were asking. */
    if (order?.razorpayPaymentId === p.paymentId) return "already";
    if (!order || !takesPayment(order, p)) continue;
    await takePayment(p);
    taken.push(p);
    break;
  }
  const results = [];
  for (const { paymentId, amount, at } of taken) results.push(await settle(db, { razorpayOrderId, paymentId, amount, at }));
  return results[0] ?? "none";
}
