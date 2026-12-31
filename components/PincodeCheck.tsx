"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { checkDelivery } from "@/app/actions/delivery";
import type { DeliveryResult } from "@/lib/delivery";
import { pinStore } from "@/lib/device-store";
import { Icon } from "./Icon";

export function PincodeCheck({ slug }: { slug: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<DeliveryResult | { status: "failed" } | null>(null);
  const [pending, start] = useTransition();
  /* Only the answer to the last question counts, whichever arrives first. */
  const asked = useRef(0);

  const run = (pin: string) => start(async () => {
    const mine = ++asked.current;
    const r = await checkDelivery(pin, slug).catch(() => ({ status: "failed" }) as const);
    if (mine !== asked.current) return;
    if (r.status !== "invalid" && r.status !== "failed") pinStore.set(pin);
    start(() => setResult(r));
  });

  /* Reuse the pincode from the last product. */
  useEffect(() => {
    const saved = pinStore.get();
    if (saved && input.current && !input.current.value) { input.current.value = saved; input.current.form?.requestSubmit(); }
  }, []);

  return (
    <form className="pin" id="pin" noValidate onSubmit={(e) => { e.preventDefault(); run(input.current!.value); }}>
      <label htmlFor="pincode">Check delivery date</label>
      <div className="pin-row">
        <input ref={input} id="pincode" name="pincode" inputMode="numeric" autoComplete="postal-code" maxLength={6} placeholder="6-digit pincode" aria-describedby="pin-result" aria-invalid={result?.status === "invalid"} onInput={(e) => { e.currentTarget.value = e.currentTarget.value.replace(/\D/g, ""); asked.current++; setResult(null); }} />
        <button className="btn btn-line" type="submit" aria-busy={pending}>Check</button>
      </div>
      <div id="pin-result" role="status" aria-busy={pending}><Result result={result} /></div>
    </form>
  );
}

function Result({ result: r }: { result: DeliveryResult | { status: "failed" } | null }) {
  if (!r) return null;
  if (r.status === "invalid") return <p className="error"><Icon name="circle-alert" />Enter a 6-digit pincode, such as 600001</p>;
  if (r.status === "failed") return <p className="error"><Icon name="circle-alert" />We could not check that. Check your connection and try again.</p>;
  if (r.status === "not-served") return <p><b>Not delivered here yet</b><br />We do not reach {r.to}. Try another pincode.</p>;
  return (
    <>
      <p><b>Delivery by {r.by}</b> to {r.to}<br />{r.cod ? "Cash on Delivery available" : "Cash on Delivery not available for this order"}</p>
      <p className="note">Sample delivery date</p>
    </>
  );
}
