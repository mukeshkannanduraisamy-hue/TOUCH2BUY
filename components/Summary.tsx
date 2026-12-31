"use client";

import { useState } from "react";
import type { Quote } from "@/lib/pricing";
import { store } from "@/lib/config";
import { codeStore } from "@/lib/device-store";
import { inr } from "@/lib/format";
import { Icon } from "./Icon";

type Money = { itemsTotal: number; coupon: { code: string; discount: number } | null; deliveryFee: number; total: number };

export function Totals({ of: q, paid }: { of: Money; paid?: boolean }) {
  return (
    <div className="totals"><dl>
      <div><dt>Items</dt><dd>{inr(q.itemsTotal)}</dd></div>
      {q.coupon && <div><dt>Coupon {q.coupon.code}</dt><dd>−{inr(q.coupon.discount)}</dd></div>}
      <div><dt>Delivery</dt><dd>{q.deliveryFee ? inr(q.deliveryFee) : "Free"}</dd></div>
      <div className="grand"><dt>{paid ? "Total paid" : "Total"}</dt><dd>{inr(q.total)}</dd></div>
    </dl><p className="note">Inclusive of all taxes</p></div>
  );
}

export function FreeDeliveryHint({ quote: q }: { quote: Quote }) {
  if (!q.deliveryFee) return null;
  const reached = Math.min(100, Math.round((q.itemsTotal / (store.freeDeliveryOver + 1)) * 100));
  return <div className="reach"><p>Add items worth {inr(store.freeDeliveryOver + 1 - q.itemsTotal)} more for free delivery.</p><i aria-hidden="true" style={{ "--w": `${reached}%` } as React.CSSProperties} /></div>;
}

export function CouponBox({ quote: q, code, pending, id = "coupon" }: { quote: Quote; code: string; pending: boolean; id?: string }) {
  /* Until something is typed, a code that did not work stays in the field, next to the reason. */
  const [typed, setText] = useState<string | null>(null);
  const text = typed ?? code;
  if (q.coupon) return <p className="coupon-on"><Icon name="check" /><span><b>{q.coupon.code}</b> applied</span><button className="link" type="button" onClick={() => { codeStore.set(""); setText(null); }}>Remove<span className="sr"> coupon {q.coupon.code}</span></button></p>;
  return (
    <details className="coupon" open={Boolean(code)}><summary>Have a coupon code?<Icon name="chevron-down" /></summary>
    <form className="field" noValidate onSubmit={(e) => { e.preventDefault(); codeStore.set(text.trim().toUpperCase()); }}>
      <label className="sr" htmlFor={id}>Coupon code</label>
      <div className="pin-row">
        <input id={id} value={text} maxLength={30} autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-describedby={`${id}-error`} aria-invalid={Boolean(code && q.couponError)} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-line" type="submit" aria-busy={pending}>Apply</button>
      </div>
      <div id={`${id}-error`} role="status">{code && !pending && q.couponError && <p className="error"><Icon name="circle-alert" />{q.couponError}</p>}</div>
    </form></details>
  );
}

export function Notes({ notes }: { notes: string[] }) {
  return <div role="status">{notes.map((n) => <p key={n} className="error"><Icon name="circle-alert" />{n}</p>)}</div>;
}
