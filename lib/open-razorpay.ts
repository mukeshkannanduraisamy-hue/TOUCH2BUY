import type { PayDetails } from "./payments";

type Success = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayWindow = new (options: Record<string, unknown>) => { open: () => void };
declare global { interface Window { Razorpay?: RazorpayWindow } }

let script: Promise<void> | null = null;
/** Loaded only when someone pays, so it never slows the store down. */
function load() {
  return (script ??= new Promise<void>((done, fail) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => done();
    s.onerror = () => { script = null; s.remove(); fail(new Error("Razorpay did not load")); };
    document.head.append(s);
  }));
}

/** Opens Razorpay's own payment window. Card and UPI details go to Razorpay and never touch this site. */
export async function openRazorpay(pay: PayDetails): Promise<Success | null> {
  await load();
  const brand = getComputedStyle(document.documentElement).getPropertyValue("--emerald").trim();
  return new Promise((done) => {
    new window.Razorpay!({
      key: pay.key, order_id: pay.orderId, amount: pay.amount, currency: "INR", name: pay.store,
      prefill: { name: pay.name, contact: pay.mobile, email: pay.email },
      theme: { color: brand },
      /* Close the window before the held stock is let go. */
      timeout: Math.max(30, pay.secondsLeft - 30),
      handler: (r: Success) => done(r),
      modal: { ondismiss: () => done(null) },
    }).open();
  });
}
