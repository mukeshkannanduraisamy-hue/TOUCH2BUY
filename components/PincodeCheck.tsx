"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { checkDelivery } from "@/app/actions/delivery";
import type { DeliveryResult } from "@/lib/delivery";
import { pinStore } from "@/lib/device-store";
import { Icon } from "./Icon";

export function PincodeCheck({ slug }: { slug: string }) {
  const input = useRef<HTMLInputElement>(null);
  const seqRef = useRef(0);
  const [result, setResult] = useState<DeliveryResult | { status: "failed" } | null>(null);
  const [pending, start] = useTransition();

  const run = (rawPin: string) => {
    const pin = rawPin.trim();
    const mySeq = ++seqRef.current;
    start(async () => {
      try {
        const r = await checkDelivery(pin, slug);
        if (seqRef.current !== mySeq) return;
        if (r.status !== "invalid") pinStore.set(pin);
        setResult(r);
      } catch {
        if (seqRef.current !== mySeq) return;
        setResult({ status: "failed" });
      }
    });
  };

  /* Reuse saved pincode and re-check when product slug changes (P2-15). */
  useEffect(() => {
    const saved = pinStore.get();
    if (saved && input.current) {
      input.current.value = saved;
      run(saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  return (
    <form className="field" style={{ marginTop: 18, paddingTop: 18, borderTop: "1px solid var(--line)" }} id="pin" noValidate onSubmit={(e) => { e.preventDefault(); run(input.current?.value ?? ""); }}>
      <label htmlFor="pincode">Check delivery date &amp; COD</label>
      <div className="pin-row">
        <input
          ref={input}
          id="pincode"
          name="pincode"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          placeholder="6-digit pincode (e.g. 600001)"
          aria-describedby="pin-result"
          aria-invalid={result?.status === "invalid"}
          onInput={(e) => {
            e.currentTarget.value = e.currentTarget.value.replace(/\D/g, "");
            if (e.currentTarget.value.length < 6) setResult(null);
          }}
        />
        <button className="btn btn-line btn-sm" type="submit" aria-busy={pending}>Check</button>
      </div>
      <div id="pin-result" role="status" aria-busy={pending}><Result result={result} /></div>
    </form>
  );
}

function Result({ result: r }: { result: DeliveryResult | { status: "failed" } | null }) {
  if (!r) return null;
  if (r.status === "invalid") return <p className="error"><Icon name="circle-alert" />Enter a 6-digit Indian pincode, such as 600001.</p>;
  if (r.status === "failed") return <p className="error"><Icon name="circle-alert" />Could not check that pincode. Try again.</p>;
  if (r.status === "not-served") return <p className="error"><Icon name="circle-alert" />Not deliverable to {r.to} yet. Try another pincode.</p>;
  return (
    <p className="ok-note">
      <Icon name="truck" />
      <span>
        <b>Estimated delivery by {r.by}</b> to {r.to}. {r.cod ? "Cash on Delivery available." : "Prepaid only for this order."}
        <span className="block note">Demo delivery estimate</span>
      </span>
    </p>
  );
}
