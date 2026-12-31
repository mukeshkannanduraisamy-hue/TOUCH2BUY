"use client";

import { useState } from "react";

type Start = { kind: "percent" | "amount"; value: string; minOrder: string; maxDiscount: string; maxUses: string; from: string; until: string };

/** The fields of a coupon. They are sent by the form around them. */
export function CouponFields({ start, isNew }: { start: Start; isNew?: boolean }) {
  const [kind, setKind] = useState(start.kind);
  const number = (name: keyof Start, label: string, note?: string) => <div className="field"><label htmlFor={`c-${name}`}>{label}</label><input id={`c-${name}`} name={name} inputMode="numeric" maxLength={10} autoComplete="off" defaultValue={start[name]} aria-describedby={note && `c-${name}-note`} />{note && <p className="note" id={`c-${name}-note`}>{note}</p>}</div>;
  const day = (name: "from" | "until", label: string) => <div className="field"><label htmlFor={`c-${name}`}>{label}</label><input id={`c-${name}`} name={name} type="date" min="2020-01-01" max="2099-12-31" defaultValue={start[name]} /></div>;
  return (
    <>
      {isNew && <div className="field"><label htmlFor="c-code">Code</label><input id="c-code" name="code" maxLength={20} autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-describedby="c-code-note" /><p className="note" id="c-code-note">3 to 20 letters and numbers. It cannot be changed later.</p></div>}
      <div className="pair">
        <div className="field"><label htmlFor="c-kind">Takes off</label><select id="c-kind" name="kind" value={kind} onChange={(e) => setKind(e.target.value as Start["kind"])}><option value="percent">A percentage</option><option value="amount">Rupees</option></select></div>
        {number("value", kind === "percent" ? "Percent" : "Amount in ₹")}
      </div>
      <div className="pair">
        {number("minOrder", "Smallest order in ₹ (optional)", kind === "amount" ? "Without it, a smaller order than the discount is free." : undefined)}
        {kind === "percent" && number("maxDiscount", "Most it takes off in ₹ (optional)")}
      </div>
      <div className="pair">{day("from", "First day (optional)")}{day("until", "Last day (optional)")}</div>
      {number("maxUses", "How many orders can use it (optional)", "Each order counts once. Cancelled and unpaid orders give it back.")}
    </>
  );
}
