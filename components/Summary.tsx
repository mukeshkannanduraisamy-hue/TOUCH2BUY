"use client";

import { useId, useState } from "react";
import type { Quote } from "@/lib/pricing";
import { store } from "@/lib/config";
import { codeStore } from "@/lib/device-store";
import { inr } from "@/lib/format";
import { Icon } from "./Icon";

type Money = { itemsTotal: number; coupon: { code: string; discount: number } | null; deliveryFee: number; total: number };

const DEMO_COUPON_HINTS = ["WELCOME10", "FIRSTBUY15", "FASHION20", "FESTIVE25"];

export function Totals({ of: q, paid }: { of: Money; paid?: boolean }) {
  return (
    <div className="totals">
      <dl>
        <div><dt>Items</dt><dd>{inr(q.itemsTotal)}</dd></div>
        {q.coupon && <div><dt>Coupon {q.coupon.code}</dt><dd>−{inr(q.coupon.discount)}</dd></div>}
        <div><dt>Delivery</dt><dd>{q.deliveryFee ? inr(q.deliveryFee) : "Free"}</dd></div>
        <div className="grand"><dt>{paid ? "Total paid" : "Total"}</dt><dd>{inr(q.total)}</dd></div>
      </dl>
      <p className="note" style={{ marginTop: 8 }}>Inclusive of all taxes</p>
    </div>
  );
}

export function FreeDeliveryMeter({ quote: q }: { quote: Quote }) {
  const target = store.freeDeliveryOver + 1;
  const pct = Math.min(100, Math.round((q.itemsTotal / target) * 100));
  const remaining = Math.max(0, target - q.itemsTotal);
  return (
    <div className="ship-meter" role="status">
      {q.deliveryFee > 0 ? (
        <p>Add <b>{inr(remaining)}</b> more for <b>free shipping</b>.</p>
      ) : (
        <p><Icon name="check" /> You unlocked <b>free shipping</b> across India.</p>
      )}
      <div className="ship-bar" aria-hidden="true">
        <i style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function FreeDeliveryHint({ quote: q }: { quote: Quote }) {
  return q.deliveryFee > 0 ? <p className="note">Add items worth {inr(store.freeDeliveryOver + 1 - q.itemsTotal)} more for free delivery.</p> : null;
}

export function CouponBox({ quote: q, code, pending }: { quote: Quote; code: string; pending: boolean }) {
  const [text, setText] = useState(code);
  const inputId = useId();
  const errId = useId();
  if (q.coupon) {
    return (
      <p className="coupon-on">
        <Icon name="check" />
        <span><b>{q.coupon.code}</b> applied (−{inr(q.coupon.discount)})</span>
        <button className="link" type="button" onClick={() => { codeStore.set(""); setText(""); }}>
          Remove<span className="sr"> coupon {q.coupon.code}</span>
        </button>
      </p>
    );
  }
  return (
    <form
      className="field"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        codeStore.set(text.trim().toUpperCase());
      }}
    >
      <label htmlFor={inputId}>Coupon code <span className="note">(DEMO)</span></label>
      <div className="pin-row">
        <input
          id={inputId}
          value={text}
          maxLength={30}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="e.g. WELCOME10"
          aria-describedby={errId}
          aria-invalid={Boolean(code && q.couponError)}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn btn-line btn-sm" type="submit" aria-busy={pending}>Apply</button>
      </div>
      <div className="coupon-hints" aria-label="Available demo coupon codes">
        {DEMO_COUPON_HINTS.map((hint) => (
          <button
            key={hint}
            type="button"
            className="coupon-chip"
            onClick={() => { setText(hint); codeStore.set(hint); }}
          >
            {hint}
          </button>
        ))}
      </div>
      <div id={errId} role="status">
        {code && !pending && q.couponError && (
          <p className="error">
            <Icon name="circle-alert" />
            <span>{code}: {q.couponError}</span>
          </p>
        )}
      </div>
    </form>
  );
}

export function Notes({ notes }: { notes: string[] }) {
  return (
    <div role="status">
      {notes.map((n) => (
        <p key={n} className="error" style={{ marginBottom: 8 }}>
          <Icon name="circle-alert" />
          {n}
        </p>
      ))}
    </div>
  );
}
