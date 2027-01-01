"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { confirmPayment, submitOrder } from "@/app/actions/checkout";
import type { Address, AddressErrors } from "@/lib/address";
import { addressStore, typedAddress } from "@/lib/checkout-store";
import { store } from "@/lib/config";
import { bagStore, codeStore, orderStore, pinStore, useDeviceStore } from "@/lib/device-store";
import { inr, plural, sizeText } from "@/lib/format";
import { openRazorpay } from "@/lib/open-razorpay";
import type { QuoteLine } from "@/lib/pricing";
import { useQuote } from "@/lib/use-quote";
import { stickyColumn } from "@/lib/sticky-column";
import { AddressForm, AddressText } from "./AddressForm";
import { Photo } from "./bits";
import { Icon } from "./Icon";
import { CouponBox, Notes, Totals } from "./Summary";

/* randomUUID is missing on a plain http address, such as this computer's own when trying the store on a phone. */
const newAttempt = () => crypto.randomUUID?.() ?? "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16));
const KEYS = ["name", "mobile", "line1", "line2", "landmark", "city", "state", "pincode"] as const;
const same = (a: Address, b: Address) => KEYS.every((k) => a[k] === b[k]);

/** Two stages on one page: the address, then payment with everything to check. The browser's Back button moves between them.
    `account`: addresses from the shopper's account, last used first. Absent when they are not signed in. `canSignIn`: signing in is open. */
export function CheckoutView({ account: mine, email = "", canSignIn }: { account?: Address[]; email?: string; canSignIn?: boolean }) {
  const account = mine ?? [];
  const router = useRouter();
  const pincode = useDeviceStore(pinStore);
  const kept = useDeviceStore(addressStore);
  const { hydrated, lines, code, quote: q, notes, failed, pending, reload } = useQuote(pincode);
  const top = useRef<HTMLHeadingElement>(null);
  const alert = useRef<HTMLParagraphElement>(null);
  const attempt = useRef<string | null>(null);
  const pushed = useRef(false);
  const [address, setAddress] = useState<Address | null>(typedAddress.get);
  const [form, setForm] = useState<{ start: Partial<Address> | null } | null>(null);
  const [found, setFound] = useState<AddressErrors>();
  const [message, setMessage] = useState<string | null>(null);
  const [earlier, setEarlier] = useState<string | null>(null);
  const [step, setStep] = useState<"form" | "sending" | "paying" | "leaving">("form");
  const [wanted, setWanted] = useState<"online" | "cod" | null>(null);
  const paying = useSearchParams().get("step") === "payment" && address !== null;
  /* The button is at the bottom of a phone screen, so bring what it opened into view. */
  const away = step === "paying" || step === "leaving";
  useEffect(() => { if (away) window.scrollTo(0, 0); }, [away]);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } window.scrollTo(0, 0); top.current?.focus({ preventScroll: true }); }, [paying]);
  useEffect(() => { if (message) alert.current?.scrollIntoView({ block: "center" }); }, [message]);

  if (away) return <div className="empty" role="status"><h1>{step === "paying" ? "Opening payment" : "Opening your order"}</h1><p>{step === "paying" ? "Finish paying in the Razorpay window. Your items are being held." : "One moment."}</p></div>;
  if (hydrated && !lines.length) return <div className="empty"><h1>Checkout</h1><Notes notes={notes} /><p>Your bag is empty.</p><Link className="btn" href="/shop">See all products</Link></div>;
  if (failed && !q) return <div className="empty" role="alert"><h1>Checkout</h1><p>Checkout did not load. Your bag is safe and nothing was ordered.</p><button className="btn" type="button" onClick={reload}>Try again</button></div>;
  if (!q) return <CheckoutSkeleton />;
  if (!q.open) return <div className="empty"><h1>Checkout is not open yet</h1><p>This is a test store without an order system connected. Your bag is kept on this device.</p><Link className="btn" href="/bag">Back to bag</Link></div>;
  if (q.lines.some((l) => l.qty === 0) || !q.lines.length) return <div className="empty"><h1>Checkout</h1><p>Something in your bag has sold out. Remove it to continue.</p><Link className="btn" href="/bag">Back to bag</Link></div>;

  const saved = [...account, ...(kept && !account.some((a) => same(a, kept)) ? [kept] : [])];
  const chosen = saved.find((a) => address && same(a, address)) ?? saved[0];
  const picking = !form && saved.length > 0 && !(address && !saved.some((a) => same(a, address)));
  const method = !q.online ? "cod" : q.codBlocked ? "online" : wanted ?? "online";
  const free = q.total === 0;
  const canPay = free || (method === "online" ? q.online : !q.codBlocked);
  const d = q.delivery;
  const served = d?.status !== "not-served";
  const busy = step === "sending";
  const pieces = q.lines.reduce((a, l) => a + l.qty, 0);
  const setPin = (p: string) => { if (p !== pinStore.get()) pinStore.set(p); };

  function toPayment(a: Address, keep?: boolean) {
    setFound(undefined); setMessage(null); setForm(null); setAddress(a); setPin(a.pincode);
    typedAddress.set(a);
    if (keep !== undefined) addressStore.set(keep ? a : null);
    /* After a reload of the payment step the address is asked for again, and the step is already in the address bar. */
    if (new URLSearchParams(window.location.search).get("step") === "payment") return;
    pushed.current = true;
    window.history.pushState(null, "", "/checkout?step=payment");
  }
  const toAddress = () => {
    setMessage(null);
    if (pushed.current) { pushed.current = false; window.history.back(); }
    else window.history.replaceState(null, "", "/checkout");
  };

  async function order() {
    /* Not while a new price is on its way: what is on the screen may be about to change. */
    if (busy || pending || !q || !address || !canPay || !served) return;
    setMessage(null); setEarlier(null); setStep("sending");
    attempt.current ??= newAttempt();
    try {
      const r = await submitOrder({ attempt: attempt.current, lines: q.lines.map(({ id, colour, size, qty }) => ({ id, colour, size, qty })), address, method, code: q.coupon?.code ?? "", expectedTotal: q.total });
      if (r.status === "invalid") { setFound(r.errors); setForm({ start: address }); setStep("form"); return toAddress(); }
      if (r.status === "changed" || r.status === "refused") {
        attempt.current = null;
        setMessage(r.status === "changed" ? `${r.message} We have updated your order. Check it and try again.` : r.message);
        setStep("form");
        return reload();
      }
      if (r.status === "earlier") {
        attempt.current = null;
        orderStore.set(r.number);
        setMessage("Your first try did go through, with the details you had entered then. Look at that order before you place another one.");
        setEarlier(r.number);
        return setStep("form");
      }
      /* The order now holds the items, so the bag has done its job. */
      setStep(r.status === "pay" ? "paying" : "leaving");
      bagStore.set([]); codeStore.set(""); orderStore.set(r.number);
      if (r.status === "pay") {
        const done = await openRazorpay(r.pay).catch(() => null);
        setStep("leaving");
        if (done) await confirmPayment({ orderId: done.razorpay_order_id, paymentId: done.razorpay_payment_id, signature: done.razorpay_signature }).catch(() => null);
      }
      router.replace(`/order/${r.number}`);
    } catch {
      /* Keep the same attempt number: if the first try did reach the server, this finds that order instead of making another. */
      setMessage("We could not reach the store. Check your connection and try again. You will not be charged twice.");
      setStep("form");
    }
  }

  const button = paying
    ? <button className="btn btn-full" type="submit" form="checkout" disabled={!canPay || !served} aria-busy={busy || pending} aria-disabled={busy || pending}>{busy ? "Placing order" : method === "online" && !free ? `Pay ${inr(q.total)}` : "Place order"}</button>
    : <button className="btn btn-full" type="submit" form="checkout" aria-busy={pending}>Continue to payment</button>;
  const review = <><Items lines={q.lines} /><Totals of={q} /></>;

  return (
    <>
      <h1>Checkout</h1>
      <ol className="stages">
        <li className={paying ? "is-done" : undefined} aria-current={paying ? undefined : "step"}>{paying ? <button type="button" onClick={toAddress}>Address<Icon name="check" /></button> : "Address"}</li>
        <li aria-current={paying ? "step" : undefined}>Payment</li>
        <li>Order placed</li>
      </ol>
      <Notes notes={notes} />
      <div className="split">
        <div className="checkout">
          {!paying && <details className="peek only-mobile"><summary><span>{plural(pieces, "item", "items")}</span><b>{inr(q.total)}</b><Icon name="chevron-down" /></summary>{review}<CouponBox id="coupon-peek" quote={q} code={code} pending={pending} /><Link className="link" href="/bag">Edit bag</Link></details>}

          {!paying && picking && (
            <form id="checkout" className="stage" onSubmit={(e) => { e.preventDefault(); toPayment(chosen); }}>
              <h2 ref={top} tabIndex={-1}>Where should we deliver?</h2>
              {saved.map((a) => (
                <label key={JSON.stringify(a)} className="pay-row address-row"><input type="radio" name="saved" checked={a === chosen} onChange={() => { setAddress(a); setPin(a.pincode); }} /><span><AddressText of={a} /></span></label>
              ))}
              <div className="actions"><button className="link" type="button" onClick={() => setForm({ start: chosen })}>Edit this address</button><button className="link" type="button" onClick={() => setForm({ start: { email, pincode } })}>Use another address</button></div>
            </form>
          )}
          {!paying && !picking && (
            <div className="stage">
              <h2 ref={top} tabIndex={-1}>Where should we deliver?</h2>
              {canSignIn && !mine && <p>Have an account? <Link className="link" href="/account?next=/checkout">Sign in</Link> to use your saved addresses.</p>}
              <AddressForm key={form ? "edit" : "new"} id="checkout" start={form?.start ?? address ?? { email, pincode }} found={found} city={d && d.status !== "invalid" && d.to.length > 7 ? d.to.slice(0, -7) : undefined} onPincode={setPin}
                onDone={(a) => toPayment(a, mine ? undefined : new FormData(document.getElementById("checkout") as HTMLFormElement).has("keep"))}
                extra={mine ? <p className="note">We keep this address in your account when you order.</p> : <label className="opt"><input type="checkbox" name="keep" defaultChecked={kept !== null} /><span>Remember this address on this device</span></label>}>
                {d?.status === "not-served" ? <p className="error"><Icon name="circle-alert" />We do not deliver to {d.to} yet.</p> : d?.status === "ok" && <p>Delivery by {d.by} to {d.to}</p>}
              </AddressForm>
              {saved.length > 0 && <button className="link" type="button" onClick={() => { setForm(null); setAddress(saved[0]); }}>Use a saved address</button>}
            </div>
          )}

          {paying && <>
            <form id="checkout" className="stage" onSubmit={(e) => { e.preventDefault(); order(); }}>
              <h2 ref={top} tabIndex={-1}>Check and pay</h2>
              {message && <p ref={alert} className="error checkout-alert" role="alert"><Icon name="circle-alert" /><span>{message}{earlier && <> <Link className="link" href={`/order/${earlier}`}>Open order {earlier}</Link></>}</span></p>}
              <div className="deliver-to">
                <p><AddressText of={address} /></p>
                <button className="link" type="button" onClick={toAddress}>Change<span className="sr"> address</span></button>
                {d?.status === "ok" ? <p className="deliver-by"><Icon name="truck" /><span>Delivery by <b>{d.by}</b></span></p> : d?.status === "not-served" && <p className="error"><Icon name="circle-alert" />We do not deliver to {d.to} yet. Change the address to go on.</p>}
              </div>
              {free ? <p>Your coupon covers everything. There is nothing to pay.</p> : <fieldset disabled={busy}><legend>How would you like to pay?</legend>
                <label className="pay-row"><input type="radio" name="method" value="online" checked={method === "online"} disabled={!q.online} onChange={() => setWanted("online")} /><span><b>Pay online</b><small>{q.online ? "UPI, cards and net banking, through Razorpay" : "Not available yet"}</small></span></label>
                <label className="pay-row"><input type="radio" name="method" value="cod" checked={method === "cod"} disabled={Boolean(q.codBlocked)} onChange={() => setWanted("cod")} /><span><b>Cash on Delivery</b><small>{q.codBlocked ?? `Pay ${inr(q.total)} when it arrives`}</small></span></label>
              </fieldset>}
              {!canPay && <p className="error"><Icon name="circle-alert" />Cash on Delivery is not available for this order, and online payment is not open yet.</p>}
            </form>
            {/* Outside the form above: the coupon has a form of its own, and sending that one must never send the order */}
            <section className="only-mobile stage" aria-label="Your order"><div className="head-row m-0"><h2>Your order</h2><Link className="link" href="/bag">Edit bag</Link></div>{review}<CouponBox id="coupon-pay" quote={q} code={code} pending={pending} /></section>
            <p className="note">You can return or exchange within {store.returnDays} days of delivery.</p>
          </>}
        </div>

        <div className="only-desktop"><div ref={stickyColumn} className="side">
          <div className="head-row m-0"><h2>Your order</h2><Link className="link" href="/bag">Edit bag</Link></div>
          {review}
          <CouponBox quote={q} code={code} pending={pending} />
          {button}
        </div></div>
      </div>
      <div className="bottom-bar buy only-mobile">{(!paying || method === "cod" || free) && <p><span className="sr">Total </span><b>{inr(q.total)}</b></p>}{button}</div>
    </>
  );
}

function Items({ lines }: { lines: QuoteLine[] }) {
  return (
    <ul className="mini">{lines.map((l) => (
      <li key={`${l.id}-${l.colour}-${l.size}`}><Photo alt="" photo={l.photo} sizes="56px" /><div><p>{l.name}</p><p className="note">{l.colour}, {sizeText(l.size)}{l.qty > 1 && `, quantity ${l.qty}`}</p></div><p>{inr(l.price * l.qty)}</p></li>
    ))}</ul>
  );
}

export function CheckoutSkeleton() {
  return <><h1>Checkout</h1><div role="status" className="split"><span className="sr">Loading checkout</span><div className="grid content-start gap-2" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <div key={i} className="bone h-6" />)}</div><div className="side only-desktop" aria-hidden="true"><div className="bone h-20" /></div></div></>;
}
