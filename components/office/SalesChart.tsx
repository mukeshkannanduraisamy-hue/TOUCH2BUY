"use client";

import { useState } from "react";
import { inr, plural } from "@/lib/format";

export type Bar = { key: string; /** On the axis. */ short: string; /** In the label and the table. */ long: string; sales: number; orders: number; /** Still going on. */ open?: boolean };

/** The top of the scale and the steps to it: round numbers, four steps at most. */
function scale(most: number) {
  const rough = most / 4, unit = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((x) => x * unit).find((x) => x >= rough)!;
  const n = Math.ceil(most / step);
  return Array.from({ length: n + 1 }, (_, i) => i * step);
}

/** Sales over time, one bar for each day, week or month. */
export function SalesChart({ bars, unit }: { bars: Bar[]; unit: "Day" | "Week" | "Month" }) {
  const [at, setAt] = useState<number | null>(null);
  const most = Math.max(...bars.map((b) => b.sales));
  if (!most) return <p className="office-none">No sales in this period yet. They appear here from the first order.</p>;
  const steps = scale(most), top = steps[steps.length - 1];
  const every = Math.ceil(bars.length / 6);
  const now = at === null ? null : bars[at];
  const say = (b: Bar) => `${b.long}${b.open ? ", so far" : ""}: ${inr(b.sales)}, ${plural(b.orders, "order", "orders")}`;
  return (
    <figure className="chart">
      <div className="chart-plot" role="group" tabIndex={0} aria-label={`Sales by ${unit.toLowerCase()}. Use the left and right arrow keys to read each one.`}
        onKeyDown={(e) => { const next = { ArrowRight: Math.min(bars.length - 1, (at ?? -1) + 1), ArrowLeft: Math.max(0, (at ?? bars.length) - 1), Home: 0, End: bars.length - 1 }[e.key]; if (next !== undefined) { e.preventDefault(); setAt(next); } if (e.key === "Escape") setAt(null); }}
        onBlur={() => setAt(null)} onPointerLeave={(e) => { if (e.pointerType === "mouse") setAt(null); }}>
        <div className="chart-grid" aria-hidden="true">{steps.map((s) => <i key={s} style={{ bottom: `${(s / top) * 100}%` }}><span>{inr(s)}</span></i>)}</div>
        <div className="chart-bars" aria-hidden="true">{bars.map((b, i) => <div key={b.key} className={i === at ? "is-on" : undefined} onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)}><i style={{ height: `${(b.sales / top) * 100}%` }} /></div>)}</div>
        {now && at !== null && <div className="chart-tip" aria-hidden="true" style={{ "--at": (at + 0.5) / bars.length, "--shift": `${-((at + 0.5) / bars.length) * 100}%` } as React.CSSProperties}><b>{inr(now.sales)}</b>{plural(now.orders, "order", "orders")}<span>{now.long}{now.open && ", so far"}</span></div>}
        <p className="sr" aria-live="polite">{now && say(now)}</p>
      </div>
      <div className="chart-days" aria-hidden="true">{bars.map((b, i) => <span key={b.key}>{i % every === 0 && <b>{b.short}</b>}</span>)}</div>
      <details className="chart-table"><summary className="link">See the numbers as a table</summary>
        <div className="table-wrap" tabIndex={0} role="region" aria-label={`Sales by ${unit.toLowerCase()}, table`}><table><thead><tr><th scope="col">{unit}</th><th scope="col" className="r">Orders</th><th scope="col" className="r">Sales</th></tr></thead><tbody>{bars.map((b) => <tr key={b.key}><th scope="row">{b.long}</th><td className="r">{b.orders}</td><td className="r">{inr(b.sales)}</td></tr>)}</tbody></table></div>
      </details>
    </figure>
  );
}
