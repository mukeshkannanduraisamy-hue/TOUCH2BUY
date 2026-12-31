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
import { CouponBox, Notes, Totals } from "./Summary";

function newAttempt() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}-${Math.random().toString(36).slice(2, 12)}`;
}

export function CheckoutView() {
  const router = useRouter();
  const pincode = useDeviceStore(pinStore);
  const { hydrated, lines, code, quote: q, notes, failed, pending, reload } = useQuote(pincode);
  const form = useRef<HTMLFormElement>(null);
  const attempt = useRef<string | null>(null);
  const submittingRef = useRef(false);
  const stickRef = useStickyColumn();
  const [errors, setErrors] = useState<AddressErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [step, setStep] = useState<"form" | "sending" | "paying" | "leaving">("form");
  const [wanted, setWanted] = useState<"online" | "cod" | null>(null);

  const away = step === "paying" || step === "leaving";
  useEffect(() => { if (away) window.scrollTo(0, 0); }, [away]);

  const stepper = (
    <nav className="steps" aria-label="Checkout progress">
      <span><Link href="/bag"><i>1</i>Bag</Link></span>
      <span className="is-on"><i>2</i>Delivery &amp; payment</span>
      <span><i>3</i>Confirmation</span>
    </nav>
  );

  if (away) {
    return (
      <div className="empty" role="status">
        <h1>{step === "paying" ? "Opening payment" : "Opening your order"}</h1>
        <p>{step === "paying" ? "Finish paying in the Razorpay window. Your items are being held." : "One moment."}</p>
      </div>
    );
  }
  if (hydrated && !lines.length) {
    return (
      <>
        {stepper}
        <div className="empty">
          <h1>Checkout</h1>
          <Notes notes={notes} />
          <p>Your bag is empty.</p>
          <Link className="btn" href="/shop">See all clothing</Link>
        </div>
      </>
    );
  }
  if (failed && !q) {
    return (
      <>
        {stepper}
        <div className="empty" role="alert">
          <h1>Checkout</h1>
          <p>Checkout did not load. Your bag is safe and nothing was ordered.</p>
          <button className="btn" type="button" onClick={reload}>Try again</button>
        </div>
      </>
    );
  }
  if (!q) {
    return (
      <>
        {stepper}
        <h1>Checkout</h1>
        <div role="status" className="split">
          <span className="sr">Loading checkout</span>
          <div className="grid content-start gap-3" aria-hidden="true">
            {Array.from({ length: 5 }, (_, i) => <div key={i} className="bone h-10" />)}
          </div>
          <div className="side" aria-hidden="true"><div className="bone h-24" /></div>
        </div>
      </>
    );
  }
  if (!q.open) {
    return (
      <>
        {stepper}
        <div className="empty">
          <h1>Checkout is in DEMO mode</h1>
          <p>
            No live PostgreSQL order database or payment gateway is connected in this environment.
            Your shopping bag ({inr(q.total)}) and wishlist remain safely stored on this device.
          </p>
          <div className="actions">
            <Link className="btn" href="/bag">Back to bag</Link>
            <Link className="btn btn-line" href="/admin">View Demo Orders</Link>
          </div>
        </div>
      </>
    );
  }
  if (q.lines.some((l) => l.qty === 0) || !q.lines.length) {
    return (
      <>
        {stepper}
        <div className="empty">
          <h1>Checkout</h1>
          <p>Something in your bag has sold out. Remove it to continue.</p>
          <Link className="btn" href="/bag">Back to bag</Link>
        </div>
      </>
    );
  }

  const codBlocked = q.codBlocked;
  const method = !q.online ? "cod" : codBlocked ? "online" : wanted ?? "online";
  const canPay = method === "online" ? q.online : !codBlocked;
  const notServed = q.delivery?.status === "not-served" ? q.delivery.to : null;
  const busy = step === "sending";

  const focusFirst = (e: AddressErrors) =>
    requestAnimationFrame(() => {
      const field = [...(form.current?.elements ?? [])].find((el) => (el as HTMLInputElement).name in e);
      (field as HTMLElement | undefined)?.focus();
    });

  function recheck(e: React.FormEvent) {
    const key = (e.target as HTMLInputElement).name as keyof Address;
    if (!errors[key] || !form.current) return;
    const now = checkAddress(Object.fromEntries(new FormData(form.current))).errors?.[key];
    setErrors((old) => {
      const next = { ...old };
      if (now) next[key] = now;
      else delete next[key];
      return next;
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (submittingRef.current || busy || pending || !q || !canPay) return;
    const address = Object.fromEntries(new FormData(form.current!)) as Record<string, string>;
    const checked = checkAddress(address);
    setMessage(null);
    if (checked.errors) {
      setErrors(checked.errors);
      return focusFirst(checked.errors);
    }
    setErrors({});
    submittingRef.current = true;
    setStep("sending");
    attempt.current ??= newAttempt();
    try {
      const r = await submitOrder({
        attempt: attempt.current,
        lines: q.lines.map(({ id, colour, size, qty }) => ({ id, colour, size, qty })),
        address: checked.value,
        method,
        code: q.coupon?.code ?? "",
        expectedTotal: q.total,
      });
      if (r.status === "invalid") {
        setErrors(r.errors);
        setStep("form");
        submittingRef.current = false;
        return focusFirst(r.errors);
      }
      if (r.status === "changed" || r.status === "refused") {
        attempt.current = null;
        setMessage(r.status === "changed" ? `${r.message} We have updated your order. Check it and try again.` : r.message);
        setStep("form");
        submittingRef.current = false;
        return reload();
      }
      setStep(r.status === "pay" ? "paying" : "leaving");
      bagStore.set([]);
      codeStore.set("");
      orderStore.set(r.number);
      if (r.status === "pay") {
        const done = await openRazorpay(r.pay).catch(() => null);
        setStep("leaving");
        if (done) {
          await confirmPayment({
            orderId: done.razorpay_order_id,
            paymentId: done.razorpay_payment_id,
            signature: done.razorpay_signature,
          }).catch(() => null);
        }
      }
      router.replace(`/order/${r.number}`);
    } catch {
      submittingRef.current = false;
      setMessage("We could not reach the store. Check your connection and try again. You will not be charged twice.");
      setStep("form");
    }
  }

  const field = (
    key: keyof Address,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> & { hint?: string; required?: boolean } = {},
  ) => {
    const { hint, required = true, ...rest } = props;
    const wrong = errors[key];
    return (
      <div className="field">
        <label htmlFor={`f-${key}`}>{label}</label>
        {hint && <p className="note" id={`h-${key}`}>{hint}</p>}
        <input
          id={`f-${key}`}
          name={key}
          aria-required={required || undefined}
          aria-invalid={Boolean(wrong)}
          aria-describedby={[hint && `h-${key}`, wrong && `e-${key}`].filter(Boolean).join(" ") || undefined}
          maxLength={LIMITS[key as keyof typeof LIMITS]}
          {...rest}
        />
        {wrong && <p className="error" id={`e-${key}`}><Icon name="circle-alert" />{wrong}</p>}
      </div>
    );
  };

  const button = (
    <button
      className="btn btn-full"
      type="submit"
      form="checkout"
      disabled={!canPay || busy || pending}
      aria-busy={busy || pending}
    >
      {busy ? "Placing order…" : method === "online" ? `Pay ${inr(q.total)}` : "Place order"}
    </button>
  );
  const count = Object.keys(errors).length;

  return (
    <>
      {stepper}
      <h1>Checkout</h1>
      <Notes notes={notes} />
      <div className="split">
        <form id="checkout" ref={form} noValidate onSubmit={submit} onInput={recheck} className="form-sec">
          <fieldset className="form-sec" disabled={busy}>
            <legend style={{ fontFamily: "var(--font-heading)", fontSize: 22, marginBottom: 8 }}>Delivery address</legend>
            {count > 0 && (
              <p className="error" role="alert">
                <Icon name="circle-alert" />{count === 1 ? "One detail needs" : `${count} details need`} fixing before you can order.
              </p>
            )}
            {field("name", "Full name", { autoComplete: "name" })}
            <div className="pair">
              {field("mobile", "Mobile number", { type: "tel", inputMode: "tel", autoComplete: "tel-national", maxLength: 16, hint: "Used by the courier for delivery." })}
              {field("email", "Email (optional)", { type: "email", inputMode: "email", autoComplete: "email", required: false })}
            </div>
            <div>
              {field("pincode", "Pincode", {
                inputMode: "numeric",
                autoComplete: "postal-code",
                maxLength: 6,
                defaultValue: pincode,
                onInput: (e) => {
                  const el = e.currentTarget;
                  el.value = el.value.replace(/\D/g, "");
                  if (el.value.length === 6) pinStore.set(el.value);
                  else if (pincode) pinStore.set("");
                },
              })}
              <div role="status" style={{ marginTop: 6 }}>
                {notServed ? (
                  <p className="error"><Icon name="circle-alert" />We do not deliver to {notServed} yet.</p>
                ) : (
                  q.delivery?.status === "ok" && <p className="ok-note"><Icon name="truck" /><span>Delivery by <b>{q.delivery.by}</b> to {q.delivery.to}</span></p>
                )}
              </div>
            </div>
            {field("line1", "Flat, house or building", { autoComplete: "address-line1" })}
            {field("line2", "Street and area", { autoComplete: "address-line2" })}
            {field("landmark", "Landmark (optional)", { autoComplete: "address-line3", required: false })}
            <div className="pair">
              {field("city", "City or town", { autoComplete: "address-level2" })}
              <div className="field">
                <label htmlFor="f-state">State</label>
                <select
                  id="f-state"
                  name="state"
                  autoComplete="address-level1"
                  defaultValue=""
                  aria-required="true"
                  aria-invalid={Boolean(errors.state)}
                  aria-describedby={errors.state ? "e-state" : undefined}
                >
                  <option value="" disabled>Choose state</option>
                  {STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
                {errors.state && <p className="error" id="e-state"><Icon name="circle-alert" />{errors.state}</p>}
              </div>
            </div>
          </fieldset>

          <fieldset className="form-sec" disabled={busy} style={{ marginTop: 12 }}>
            <legend style={{ fontFamily: "var(--font-heading)", fontSize: 22, marginBottom: 8 }}>Payment method</legend>
            <label className="pay-opt">
              <input type="radio" name="method" value="online" checked={method === "online"} disabled={!q.online} onChange={() => setWanted("online")} />
              <span><b>Pay online</b><span className="block note">{q.online ? "UPI, cards & net banking via Razorpay" : "Not configured yet"}</span></span>
            </label>
            <label className="pay-opt">
              <input type="radio" name="method" value="cod" checked={method === "cod"} disabled={Boolean(codBlocked)} onChange={() => setWanted("cod")} />
              <span><b>Cash on Delivery</b><span className="block note">{codBlocked ?? `Pay ${inr(q.total)} on arrival`}</span></span>
            </label>
          </fieldset>
        </form>

        <div>
          <div ref={stickRef} className="side">
            <div className="head-row" style={{ marginBottom: 4 }}>
              <h2>Your order</h2>
              <Link className="link" href="/bag">Edit bag</Link>
            </div>
            <ul className="mini">
              {q.lines.map((l) => (
                <li key={`${l.id}-${l.colour}-${l.size}`}>
                  <Photo alt={`${l.name} in ${l.colour.toLowerCase()}`} photo={l.photo} sizes="52px" />
                  <div>
                    <p style={{ fontWeight: 500 }}>{l.name}</p>
                    <p className="note">{l.colour}, {sizeText(l.size)}{l.qty > 1 && ` × ${l.qty}`}</p>
                  </div>
                  <p>{inr(l.price * l.qty)}</p>
                </li>
              ))}
            </ul>
            <CouponBox quote={q} code={code} pending={pending} />
            <Totals of={q} />
            {message && <p className="error" role="alert"><Icon name="circle-alert" />{message}</p>}
            {!canPay && <p className="error"><Icon name="circle-alert" />Cash on Delivery is unavailable for this order, and online payment is not open yet.</p>}
            <div className="only-desktop">{button}</div>
            <p className="note">Easy {store.returnDays}-day returns and exchanges.</p>
          </div>
        </div>
      </div>

      <div className="bottom-bar only-mobile">
        {method === "cod" && <div><span className="sr">Total </span><b>{inr(q.total)}</b></div>}
        {button}
      </div>
    </>
  );
}
