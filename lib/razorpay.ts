import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";

const { RAZORPAY_KEY_ID: keyId, RAZORPAY_KEY_SECRET: keySecret, RAZORPAY_WEBHOOK_SECRET: webhookSecret, RAZORPAY_FAKE_URL: fakeUrl } = process.env;

/** False until both keys are set, and while the first is only a word to fill the space. Then checkout offers Cash on Delivery only. */
export const onlineReady = Boolean(/^rzp_(test|live)_/.test(keyId ?? "") && keySecret);
export const razorpayKeyId = keyId ?? "";
/** For the office's Settings page: whether money can move, and whether Razorpay's own messages are understood. */
export const razorpayMode = !onlineReady ? "none" : keyId!.startsWith("rzp_live_") ? "live" : "test";
export const webhookReady = Boolean(webhookSecret);

let shared: Razorpay | undefined;
function client() {
  if (!onlineReady) throw new Error("Razorpay keys are not set");
  if (shared) return shared;
  shared = new Razorpay({ key_id: keyId!, key_secret: keySecret! });
  /* Tests stand in for Razorpay on this computer. Any other address, and any live key, is refused, so real payments cannot be redirected. */
  if (fakeUrl && keyId!.startsWith("rzp_test_") && /^http:\/\/localhost:\d+$/.test(fakeUrl)) (shared as unknown as { api: { rq: { defaults: { baseURL: string } } } }).api.rq.defaults.baseURL = fakeUrl;
  return shared;
}

function signed(text: string, signature: string, secret: string | undefined) {
  /* Checked as text first: reading it as hex would quietly drop anything odd at the end. */
  if (!secret || !/^[0-9a-f]{64}$/i.test(signature)) return false;
  const want = createHmac("sha256", secret).update(text).digest();
  const got = Buffer.from(signature, "hex");
  return timingSafeEqual(got, want);
}
export const paymentSigned = (orderId: string, paymentId: string, signature: string) => signed(`${orderId}|${paymentId}`, signature, keySecret);
export const webhookSigned = (body: string, signature: string) => signed(body, signature, webhookSecret);

export async function createRazorpayOrder(number: string, rupees: number) {
  const order = await client().orders.create({ amount: rupees * 100, currency: "INR", receipt: number });
  return order.id;
}

export type Paid = { paymentId: string; /** In paise. */ amount: number; /** When the shopper paid. */ at: number };

/** Every payment Razorpay has for an order, oldest first. Not `taken`: the bank has set the money aside, but it is still the shopper's. */
export async function paymentsFor(razorpayOrderId: string): Promise<(Paid & { taken: boolean })[]> {
  const { items } = await client().orders.fetchPayments(razorpayOrderId);
  return items.filter((p) => p.currency === "INR" && (p.status === "captured" || p.status === "authorized")).sort((a, b) => a.created_at - b.created_at)
    .map((p) => ({ paymentId: p.id, amount: Number(p.amount), at: p.created_at * 1000, taken: p.status === "captured" }));
}

/** Takes money the bank has set aside. The page and the webhook can both do this at once, so finding it already taken is fine. */
export async function takePayment(p: Paid) {
  try {
    await client().payments.capture(p.paymentId, p.amount, "INR");
  } catch (e) {
    if ((await client().payments.fetch(p.paymentId)).status !== "captured") throw e;
  }
}

/** Sends money back, once. `ref` says what it is for. If an earlier try got through but its answer was lost, that refund is found and used.
    One that the bank turned down does not count, so it can be sent again. `sent` is false when it had been sent before. */
export async function refundOnce(paymentId: string, rupees: number, ref: string): Promise<{ id: string; sent: boolean }> {
  const { items } = await client().payments.fetchMultipleRefund(paymentId);
  const done = items.find((r) => r.status !== "failed" && (r.notes as Record<string, unknown> | undefined)?.ref === ref);
  if (done) return { id: done.id, sent: false };
  return { id: (await client().payments.refund(paymentId, { amount: rupees * 100, speed: "normal", notes: { ref } })).id, sent: true };
}
