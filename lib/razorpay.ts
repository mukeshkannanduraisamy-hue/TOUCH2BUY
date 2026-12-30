import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";

const { RAZORPAY_KEY_ID: keyId, RAZORPAY_KEY_SECRET: keySecret, RAZORPAY_WEBHOOK_SECRET: webhookSecret, RAZORPAY_FAKE_URL: fakeUrl } = process.env;

/** False until both keys are set. Then checkout offers Cash on Delivery only. */
export const onlineReady = Boolean(keyId && keySecret);
export const razorpayKeyId = keyId ?? "";

let shared: Razorpay | undefined;
function client() {
  if (!onlineReady) throw new Error("Razorpay keys are not set");
  if (shared) return shared;
  shared = new Razorpay({ key_id: keyId!, key_secret: keySecret! });
  /* Tests stand in for Razorpay on this computer. Any other address is refused, so real payments cannot be redirected. */
  if (fakeUrl && /^http:\/\/localhost:\d+$/.test(fakeUrl)) (shared as unknown as { api: { rq: { defaults: { baseURL: string } } } }).api.rq.defaults.baseURL = fakeUrl;
  return shared;
}

function signed(text: string, signature: string, secret: string | undefined) {
  if (!secret) return false;
  const want = createHmac("sha256", secret).update(text).digest();
  const got = Buffer.from(signature, "hex");
  return got.length === want.length && timingSafeEqual(got, want);
}
export const paymentSigned = (orderId: string, paymentId: string, signature: string) => signed(`${orderId}|${paymentId}`, signature, keySecret);
export const webhookSigned = (body: string, signature: string) => signed(body, signature, webhookSecret);

export async function createRazorpayOrder(number: string, rupees: number) {
  const order = await client().orders.create({ amount: rupees * 100, currency: "INR", receipt: number });
  return order.id;
}

/** Asks Razorpay what was really paid. Takes the money if the bank has only approved it so far. */
export async function findPayment(razorpayOrderId: string): Promise<{ paymentId: string; amount: number } | null> {
  const { items } = await client().orders.fetchPayments(razorpayOrderId);
  const good = items.find((p) => p.status === "captured") ?? items.find((p) => p.status === "authorized");
  if (!good) return null;
  if (good.status === "authorized") await client().payments.capture(good.id, Number(good.amount), "INR");
  return { paymentId: good.id, amount: Number(good.amount) };
}

/** Sends money back, once. `ref` says what it is for. If an earlier try got through but its answer was lost, that refund is found and used. */
export async function refundOnce(paymentId: string, rupees: number, ref: string): Promise<string> {
  const { items } = await client().payments.fetchMultipleRefund(paymentId);
  const done = items.find((r) => (r.notes as Record<string, unknown> | undefined)?.ref === ref);
  return (done ?? (await client().payments.refund(paymentId, { amount: rupees * 100, speed: "normal", notes: { ref } }))).id;
}
