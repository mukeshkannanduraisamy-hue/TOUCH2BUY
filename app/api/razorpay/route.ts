import { revalidateTag } from "next/cache";
import { db } from "@/lib/db";
import { markRefunded } from "@/lib/orders";
import { checkPayment, settle } from "@/lib/payments";
import { webhookSigned } from "@/lib/razorpay";

type Event = { event?: string; payload?: { payment?: { entity?: { id?: string; order_id?: string; amount?: number } }; refund?: { entity?: { payment_id?: string } } } };

/** Razorpay's webhook. It records a payment even if the shopper closes the page straight after paying. */
export async function POST(request: Request) {
  const body = await request.text();
  if (!db || !webhookSigned(body, request.headers.get("x-razorpay-signature") ?? "")) return new Response("Not accepted", { status: 401 });
  const { event, payload } = JSON.parse(body) as Event;
  const p = payload?.payment?.entity;
  if (event === "payment.captured" && p?.id && p.order_id && typeof p.amount === "number") {
    await settle(db, { razorpayOrderId: p.order_id, paymentId: p.id, amount: p.amount });
    revalidateTag("products", { expire: 0 });
  }
  /* The bank has approved it but the money is not collected yet. Checking collects it. */
  if (event === "payment.authorized" && p?.order_id) {
    await checkPayment(db, p.order_id);
    revalidateTag("products", { expire: 0 });
  }
  if (event === "refund.processed" && payload?.refund?.entity?.payment_id) await markRefunded(db, payload.refund.entity.payment_id);
  return new Response("OK");
}
