import type { MoveReason } from "./stock.ts";
import type { Order } from "./orders.ts";
import type { ReturnStatus } from "./returns.ts";

/* The words the office uses, in one place, so a status is called the same thing on every page. */

export const EXPENSE_KINDS = ["Courier", "Packaging", "Rent", "Salaries", "Advertising", "Photography", "Payment fees", "Repairs", "Other"];

export const ORDER_WORD: Record<Order["status"], string> = { awaiting_payment: "Waiting for payment", placed: "To pack", packed: "To send", shipped: "On the way", out_for_delivery: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled", expired: "Not paid" };
export const RETURN_WORD: Record<ReturnStatus, string> = { requested: "To answer", approved: "Coming back", received: "To finish", done: "Finished", rejected: "Turned down", withdrawn: "Stopped by shopper" };
export const MOVE_WORD: Record<MoveReason, string> = { opening: "Opening stock", order: "Ordered", order_ended: "Order cancelled or not paid", return: "Came back", exchange: "Exchange", received: "New stock", damaged: "Damaged or lost", counted: "Counted", corrected: "Corrected" };

export function paymentWord(o: Pick<Order, "paymentMethod" | "paymentStatus" | "status">): string {
  if (o.paymentStatus === "refund_due") return "Refund to send";
  if (o.paymentStatus === "refunded") return "Refunded";
  if (o.paymentStatus === "paid") return o.paymentMethod === "cod" ? "Cash collected" : "Paid online";
  if (o.status === "cancelled" || o.status === "expired") return "Nothing to pay";
  return o.paymentMethod === "cod" ? "Cash on delivery" : "Not paid yet";
}
