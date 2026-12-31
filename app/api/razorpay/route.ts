import { db } from "@/lib/db";
import { markRefunded } from "@/lib/orders";
import { checkPayment, refundFailed, settle } from "@/lib/payments";
import { webhookSigned } from "@/lib/razorpay";
import { shopChanged } from "@/lib/shop-changed";

type Event = {
  event?: string;
  payload?: {
    payment?: { entity?: { id?: string; order_id?: string; amount?: number; currency?: string; created_at?: number } };
    refund?: { entity?: { id?: string; payment_id?: string; notes?: { ref?: unknown } | unknown[] } };
  };
};

/** Razorpay's own messages are a few kilobytes. */
const MOST = 256 * 1024;

/** Razorpay's webhook. It records a payment even if the shopper closes the page straight after paying.
    When something fails here, Razorpay gets an error back and sends the same message again later. Hearing it twice is safe. */
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length")) > MOST) return new Response("Too large", { status: 413 });
  const body = await request.text();
  if (body.length > MOST) return new Response("Too large", { status: 413 });
  if (!db || !webhookSigned(body, request.headers.get("x-razorpay-signature") ?? "")) return new Response("Not accepted", { status: 401 });
  let message: Event;
  try { message = JSON.parse(body); } catch { return new Response("Not readable", { status: 400 }); }

  const { event, payload } = message ?? {};
  const p = payload?.payment?.entity, r = payload?.refund?.entity;
  if (event === "payment.captured" && p?.id && p.order_id && typeof p.amount === "number" && p.currency === "INR") {
    await settle(db, { razorpayOrderId: p.order_id, paymentId: p.id, amount: p.amount, at: typeof p.created_at === "number" ? p.created_at * 1000 : undefined });
    shopChanged("route");
  }
  /* The bank has set the money aside but nobody has taken it yet. Checking takes it, if the order still needs it. */
  if (event === "payment.authorized" && p?.order_id) {
    await checkPayment(db, p.order_id);
    shopChanged("route");
  }
  if (event === "refund.processed" && r?.payment_id) await markRefunded(db, r.payment_id);
  if (event === "refund.failed" && r?.id && r.payment_id) {
    const ref = Array.isArray(r.notes) ? null : r.notes?.ref;
    await refundFailed(db, { id: r.id, paymentId: r.payment_id, ref: typeof ref === "string" ? ref : null });
  }
  return new Response("OK");
}
