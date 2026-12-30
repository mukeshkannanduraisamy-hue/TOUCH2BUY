"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { confirmPayment, submitOrder } from "@/app/actions/checkout";
import { checkAddress, LIMITS, type Address, type AddressErrors } from "@/lib/address";
import { STATES, store } from "@/lib/config";
import { bagStore, codeStore, orderStore, pinStore, useDeviceStore } from "@/lib/device-store";
import { inr, sizeText } from "@/lib/format";
import { openRazorpay } from "@/lib/open-razorpay";
import { useQuote } from "@/lib/use-quote";
import { useStickyColumn } from "@/lib/use-sticky-column";
import { Photo } from "./bits";
import { Icon } from "./Icon";
import { Notes, Totals } from "./Summary";

const newAttempt = () => crypto.randomUUID();

export function CheckoutView() {
  const router = useRouter();
  const pincode = useDeviceStore(pinStore);
  const { hydrated, lines, quote: q, notes, failed, pending, reload } = useQuote(pincode);
  const form = useRef<HTMLFormElement>(null);
  const side = useRef<HTMLDivElement>(null);
  const attempt = useRef<string | null>(null);
  const [errors, setErrors] = useState<AddressErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [step, setStep] = useState<"form" | "sending" | "paying" | "leaving">("form");
  const [wanted, setWanted] = useState<"online" | "cod" | null>(null);
  useStickyColumn(side);
  /* The button is far down the page on a phone, so bring the message that replaces the form into view. */
  const away = step === "paying" || step === "leaving";
  useEffect(() => { if (away) window.scrollTo(0, 0); }, [away]);

  if (away) return <div className="empty" role="status"><h1>{step === "paying" ? "Opening payment" : "Opening your order"}</h1><p>{step === "paying" ? "Finish paying in the Razorpay window. Your items are being held." : "One moment."}</p></div>;
  if (hydrated && !lines.length) return <div className="empty"><h1>Checkout</h1><Notes notes={notes} /><p>Your bag is empty.</p><Link className="btn" href="/shop">See all clothing</Link></div>;
  if (failed && !q) return <div className="empty" role="alert"><h1>Checkout</h1><p>Checkout did not load. Your bag is safe and nothing was ordered.</p><button className="btn" type="button" onClick={reload}>Try again</button></div>;
  if (!q) return <><h1>Checkout</h1><div role="status" className="split"><span className="sr">Loading checkout</span><div className="grid content-start gap-2" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <div key={i} className="bone h-6" />)}</div><div className="side" aria-hidden="true"><div className="bone h-20" /></div></div></>;
  if (!q.open) return <div className="empty"><h1>Checkout is not open yet</h1><p>This is a test store without an order system connected. Your bag is kept on this device.</p><Link className="btn" href="/bag">Back to bag</Link></div>;
  if (q.lines.some((l) => l.qty === 0) || !q.lines.length) return <div className="empty"><h1>Checkout</h1><p>Something in your bag has sold out. Remove it to continue.</p><Link className="btn" href="/bag">Back to bag</Link></div>;

  const codBlocked = q.codBlocked;
  const method = !q.online ? "cod" : codBlocked ? "online" : wanted ?? "online";
  const canPay = method === "online" ? q.online : !codBlocked;
  const notServed = q.delivery?.status === "not-served" ? q.delivery.to : null;
  const busy = step === "sending";

  const focusFirst = (e: AddressErrors) => requestAnimationFrame(() => {
    const field = [...(form.current?.elements ?? [])].find((el) => (el as HTMLInputElement).name in e);
    (field as HTMLElement | undefined)?.focus();
  });

  /* While someone fixes a mistake, take its message away as soon as it is right. */
  function recheck(e: React.FormEvent) {
    const key = (e.target as HTMLInputElement).name as keyof Address;
    if (!errors[key]) return;
    const now = checkAddress(Object.fromEntries(new FormData(form.current!))).errors?.[key];
    setErrors((old) => { const next = { ...old }; if (now) next[key] = now; else delete next[key]; return next; });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !q || !canPay) return;
    const address = Object.fromEntries(new FormData(form.current!)) as Record<string, string>;
    const checked = checkAddress(address);
    setMessage(null);
    if (checked.errors) { setErrors(checked.errors); return focusFirst(checked.errors); }
    setErrors({});
    setStep("sending");
    attempt.current ??= newAttempt();
    try {
      const r = await submitOrder({ attempt: attempt.current, lines: q.lines.map(({ id, colour, size, qty }) => ({ id, colour, size, qty })), address: checked.value, method, code: q.coupon?.code ?? "", expectedTotal: q.total });
      if (r.status === "invalid") { setErrors(r.errors); setStep("form"); return focusFirst(r.errors); }
      if (r.status === "changed" || r.status === "refused") {
        attempt.current = null;
        setMessage(r.status === "changed" ? `${r.message} We have updated your order. Check it and try again.` : r.message);
        setStep("form");
        return reload();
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

  const field = (key: keyof Address, label: string, props: React.InputHTMLAttributes<HTMLInputElement> & { hint?: string } = {}) => {
    const { hint, ...rest } = props;
    const wrong = errors[key];
    return (
      <div className="field">
        <label htmlFor={`f-${key}`}>{label}</label>
        {hint && <p className="note" id={`h-${key}`}>{hint}</p>}
        <input id={`f-${key}`} name={key} aria-invalid={Boolean(wrong)} aria-describedby={[hint && `h-${key}`, wrong && `e-${key}`].filter(Boolean).join(" ") || undefined} maxLength={LIMITS[key as keyof typeof LIMITS]} {...rest} />
        {wrong && <p className="error" id={`e-${key}`}><Icon name="circle-alert" />{wrong}</p>}
      </div>
    );
  };
  const button = <button className="btn btn-full" type="submit" form="checkout" disabled={!canPay} aria-busy={busy || pending}>{busy ? "Placing order" : method === "online" ? `Pay ${inr(q.total)}` : "Place order"}</button>;
  const count = Object.keys(errors).length;

  return (
    <>
      <h1>Checkout</h1>
      <Notes notes={notes} />
      <div className="split">
        <form id="checkout" ref={form} noValidate onSubmit={submit} onInput={recheck} className="checkout">
          <fieldset disabled={busy}>
            <legend>Delivery address</legend>
            {count > 0 && <p className="error" role="alert"><Icon name="circle-alert" />{count === 1 ? "One detail needs" : `${count} details need`} fixing before you can order.</p>}
            {field("name", "Full name", { autoComplete: "name" })}
            {field("mobile", "Mobile number", { type: "tel", inputMode: "tel", autoComplete: "tel-national", maxLength: 16, hint: "The courier will call this number." })}
            {field("email", "Email (optional)", { type: "email", inputMode: "email", autoComplete: "email" })}
            <div className="field">
              {field("pincode", "Pincode", { inputMode: "numeric", autoComplete: "postal-code", maxLength: 6, defaultValue: pincode, onInput: (e) => { const el = e.currentTarget; el.value = el.value.replace(/\D/g, ""); if (el.value.length === 6) pinStore.set(el.value); } })}
              <div role="status">{notServed ? <p className="error"><Icon name="circle-alert" />We do not deliver to {notServed} yet.</p> : q.delivery?.status === "ok" && <p>Delivery by {q.delivery.by} to {q.delivery.to}</p>}</div>
            </div>
            {field("line1", "Flat, house or building", { autoComplete: "address-line1" })}
            {field("line2", "Street and area", { autoComplete: "address-line2" })}
            {field("landmark", "Landmark (optional)", { autoComplete: "address-line3" })}
            <div className="pair">
              {field("city", "City or town", { autoComplete: "address-level2" })}
              <div className="field">
                <label htmlFor="f-state">State</label>
                <select id="f-state" name="state" autoComplete="address-level1" defaultValue="" aria-invalid={Boolean(errors.state)} aria-describedby={errors.state ? "e-state" : undefined}><option value="" disabled>Choose state</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
                {errors.state && <p className="error" id="e-state"><Icon name="circle-alert" />{errors.state}</p>}
              </div>
            </div>
          </fieldset>

          <fieldset disabled={busy}>
            <legend>Payment</legend>
            <label className="pay-row"><input type="radio" name="method" value="online" checked={method === "online"} disabled={!q.online} onChange={() => setWanted("online")} /><span><b>Pay online</b><small>{q.online ? "UPI, cards and net banking, through Razorpay" : "Not available yet"}</small></span></label>
            <label className="pay-row"><input type="radio" name="method" value="cod" checked={method === "cod"} disabled={Boolean(codBlocked)} onChange={() => setWanted("cod")} /><span><b>Cash on Delivery</b><small>{codBlocked ?? `Pay ${inr(q.total)} when it arrives`}</small></span></label>
          </fieldset>
        </form>

        <div><div ref={side} className="side">
          <div className="head-row m-0"><h2>Your order</h2><Link className="link" href="/bag">Edit bag</Link></div>
          <ul className="mini">{q.lines.map((l) => (
            <li key={`${l.id}-${l.colour}-${l.size}`}><Photo alt={`${l.name} in ${l.colour.toLowerCase()}`} photo={l.photo} sizes="56px" /><div><p>{l.name}</p><p className="note">{l.colour}, {sizeText(l.size)}{l.qty > 1 && `, quantity ${l.qty}`}</p></div><p>{inr(l.price * l.qty)}</p></li>
          ))}</ul>
          <Totals of={q} />
          {message && <p className="error" role="alert"><Icon name="circle-alert" />{message}</p>}
          {!canPay && <p className="error"><Icon name="circle-alert" />Cash on Delivery is not available for this order, and online payment is not open yet.</p>}
          <div className="only-desktop">{button}</div>
          <p className="note">You can return or exchange within {store.returnDays} days of delivery.</p>
        </div></div>
      </div>
      <div className="bottom-bar buy only-mobile">{method === "cod" && <p><span className="sr">Total </span><b>{inr(q.total)}</b></p>}{button}</div>
    </>
  );
}
