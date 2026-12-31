"use server";

import { shopChanged } from "@/lib/shop-changed";
import { checkAddress, type AddressErrors } from "@/lib/address";
import { readBag, readCode, readUuid } from "@/lib/bag-input";
import { saveAddress } from "@/lib/accounts";
import { me } from "@/lib/auth";
import { connectionId } from "@/lib/connection";
import { allowed } from "@/lib/limits";
import { db } from "@/lib/db";
import { myOrder, rememberOrder } from "@/lib/my-order";
import { cancelUnpaid, placeOrder, switchToCod } from "@/lib/orders";
import { checkPayment, payDetails, type PayDetails } from "@/lib/payments";
import { onlineReady, paymentSigned } from "@/lib/razorpay";

const DAY = 86_400_000;
/** Paying by UPI takes about a minute, so do not start with less. */
const LEAST_TO_PAY = 90_000;

/* Each of these can be called by anyone on the internet, so each checks everything it is given. */

export type OrderResult =
  | { status: "placed"; number: string }
  | { status: "pay"; number: string; pay: PayDetails }
  | { status: "invalid"; errors: AddressErrors }
  | { status: "changed"; message: string }
  | { status: "refused"; message: string }
  /** The first try had got through after all, with the details it had then. */
  | { status: "earlier"; number: string };

const refused = (message: string) => ({ status: "refused", message }) as const;

export async function submitOrder(raw: { attempt?: unknown; lines?: unknown; address?: unknown; method?: unknown; code?: unknown; expectedTotal?: unknown }): Promise<OrderResult> {
  if (!db) return refused("Checkout is not open yet.");
  const attempt = readUuid(raw?.attempt);
  const method = raw?.method === "online" || raw?.method === "cod" ? raw.method : null;
  if (!attempt || !method || !Number.isInteger(raw.expectedTotal)) return refused("Something went wrong. Reload the page and try again.");
  if (method === "online" && !onlineReady) return refused("Online payment is not available yet. Choose Cash on Delivery.");
  const { value: address, errors } = checkAddress(raw.address);
  if (errors) return { status: "invalid", errors };
  const lines = readBag(raw.lines);
  if (!lines.length) return { status: "changed", message: "Your bag is empty." };

  const customer = await me();
  const placed = await placeOrder(db, { attempt, lines, address, method, couponCode: readCode(raw.code), expectedTotal: raw.expectedTotal as number, connection: await connectionId(), customerId: customer?.id });
  if (!placed.ok && placed.reason === "earlier") {
    await rememberOrder(placed.order, placed.key);
    return { status: "earlier", number: placed.order.number };
  }
  if (!placed.ok) return { status: placed.reason, message: placed.message };
  const { order, key } = placed;
  if (customer) await saveAddress(db, customer.id, address);
  await rememberOrder(order, key);
  shopChanged();
  if (order.status !== "awaiting_payment") return { status: "placed", number: order.number };
  try {
    return { status: "pay", number: order.number, pay: await payDetails(db, order) };
  } catch (e) {
    console.error("Razorpay order failed:", e instanceof Error ? e.message : JSON.stringify(e));
    await cancelUnpaid(db, order.id, "Razorpay could not be reached");
    shopChanged();
    return refused("Online payment is not responding, and nothing was charged. Try again in a minute, or choose Cash on Delivery.");
  }
}

/** Called when Razorpay's window reports success. The signature proves Razorpay said so. */
export async function confirmPayment(raw: { orderId?: unknown; paymentId?: unknown; signature?: unknown }): Promise<{ paid: boolean }> {
  const { orderId, paymentId, signature } = raw ?? {};
  if (!db || typeof orderId !== "string" || typeof paymentId !== "string" || typeof signature !== "string" || !paymentSigned(orderId, paymentId, signature)) return { paid: false };
  try {
    const result = await checkPayment(db, orderId);
    shopChanged();
    return { paid: result === "paid" || result === "already" };
  } catch (e) {
    /* The order page checks again, and the webhook reports it too. */
    console.error("Payment check failed:", e instanceof Error ? e.message : JSON.stringify(e));
    return { paid: false };
  }
}

/** Looks again for a payment on an order this browser placed. */
export async function recheckPayment(number: unknown): Promise<{ paid: boolean; failed?: boolean }> {
  const mine = typeof number === "string" ? await myOrder(number) : null;
  if (!db || !mine?.order.razorpayOrderId) return { paid: false };
  const { id, razorpayPaymentId, status, heldUntil } = mine.order;
  if (razorpayPaymentId) return { paid: true };
  /* An old order is not worth asking about, and neither is the same one again and again. The webhook reports every payment anyway. */
  if ((status !== "awaiting_payment" && status !== "expired") || Date.now() > (heldUntil?.getTime() ?? 0) + DAY) return { paid: false };
  if (!(await allowed(db, [{ key: `payment:${id}`, most: 30, minutes: 10 }]))) return { paid: false };
  try {
    const result = await checkPayment(db, mine.order.razorpayOrderId);
    if (result !== "none") shopChanged();
    return { paid: result !== "none" };
  } catch {
    return { paid: false, failed: true };
  }
}

export async function payAgain(number: unknown): Promise<{ pay: PayDetails } | { message: string }> {
  const mine = typeof number === "string" ? await myOrder(number) : null;
  if (!db || !mine?.held) return { message: "The time to pay for this order has run out." };
  if (mine.order.heldUntil!.getTime() - Date.now() < LEAST_TO_PAY) return { message: "There is too little time left to pay for this order. Put the items back in your bag and order again." };
  try {
    return { pay: await payDetails(db, mine.order) };
  } catch {
    return { message: "Online payment is not responding. Try again in a minute." };
  }
}

/** Lets go of an order that is waiting for its payment, so the shopper can change the bag. */
export async function letGo(number: unknown): Promise<{ ok: boolean; paid?: boolean; message?: string }> {
  const mine = typeof number === "string" ? await myOrder(number) : null;
  if (!db || !mine) return { ok: false, message: "We could not open this order." };
  const { id, razorpayOrderId } = mine.order;
  /* A payment may be on its way. If so, the order goes ahead. If Razorpay does not answer, a payment that turns up later is sent back. */
  if (razorpayOrderId && mine.held) {
    const found = await checkPayment(db, razorpayOrderId).catch(() => "none" as const);
    if (found !== "none") { shopChanged(); return { ok: false, paid: true }; }
  }
  if (!(await cancelUnpaid(db, id, "The shopper went back to change the bag"))) return { ok: false, message: "This order has already changed. Reload the page to see it." };
  shopChanged();
  return { ok: true };
}

export async function payOnDelivery(number: unknown): Promise<{ ok: boolean; message?: string }> {
  const mine = typeof number === "string" ? await myOrder(number) : null;
  if (!db || !mine) return { ok: false, message: "We could not open this order." };
  return switchToCod(db, mine.order.id);
}
