"use client";

import Link from "next/link";
import { useState } from "react";
import { changeStock } from "@/app/actions/admin";
import { store } from "@/lib/config";
import { plural, sizeText } from "@/lib/format";
import type { StockProduct } from "@/lib/office";
import { skuOf } from "@/lib/stock-code";
import { Dot } from "../bits";
import { Sheet } from "../Sheet";
import { Problem, useDo } from "./Ask";

type Variant = StockProduct["variants"][number];
const HOW = [["received", "New stock came in", "How many came in?"], ["damaged", "Some are damaged or lost", "How many are gone?"], ["counted", "I counted the shelf", "How many are on the shelf?"]] as const;

/** For each product, a table of colours by sizes. Each number is a button that changes it. */
export function StockTables({ products }: { products: StockProduct[] }) {
  const [open, setOpen] = useState<{ v: Variant; name: string } | null>(null);
  return (
    <>
      <div className="stock-list">{products.map((p) => {
        const sizes = [...new Set(p.variants.map((v) => v.size))], colours = [...new Set(p.variants.map((v) => v.colour))];
        return (
          <section key={p.id} aria-labelledby={`s-${p.id}`}>
            <div className="stock-head"><h2 id={`s-${p.id}`}><Link href={`/admin/products/${p.id}`}>{p.name}</Link></h2><p className="note">{p.id.toUpperCase()}, {plural(p.variants.reduce((a, v) => a + v.stock, 0), "piece", "pieces")} for sale. <Link className="link" href={`/admin/stock/history?product=${p.id}`}>History<span className="sr"> of {p.name}</span></Link></p></div>
            <div className="table-wrap" tabIndex={0} role="region" aria-labelledby={`s-${p.id}`}><table className="matrix"><thead><tr><th scope="col">Colour</th>{sizes.map((s) => <th key={s} scope="col">{s.endsWith(" years") ? <>{s.slice(0, -6)}<br />years</> : s}</th>)}</tr></thead>
              <tbody>{colours.map((c) => <tr key={c}><th scope="row"><span><Dot colour={c} />{c}</span></th>{sizes.map((s) => {
                const v = p.variants.find((x) => x.colour === c && x.size === s);
                const low = v && v.stock <= store.lowStock;
                return <td key={s}>{v ? <button type="button" className={low ? "is-low" : undefined} aria-haspopup="dialog" aria-label={`${c}, ${sizeText(s)}: ${v.stock} for sale${v.kept ? `, ${v.kept} promised` : ""}. Change`} onClick={() => setOpen({ v, name: p.name })}><b>{v.stock}</b><small>{v.stock === 0 ? "Sold out" : low ? "Low" : ""}{v.kept > 0 && `${low ? ", " : ""}+${v.kept}`}</small></button> : <span className="note">None</span>}</td>;
              })}</tr>)}</tbody></table></div>
          </section>
        );
      })}</div>
      <p className="note">A small +2 means two more are on the shelf, but promised to orders that have not left yet or kept for an exchange.</p>
      {open && <Change key={open.v.id} {...open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Change({ v, name, onClose }: { v: Variant; name: string; onClose: () => void }) {
  const [how, setHow] = useState<(typeof HOW)[number][0]>("received");
  const [n, setN] = useState("");
  const { pending, problem, run } = useDo();
  const typed = /^\d{1,5}$/.test(n) ? Number(n) : null;
  const after = typed === null ? null : how === "received" ? v.stock + typed : how === "damaged" ? v.stock - typed : typed - v.kept;
  return (
    <Sheet title={`${name}, ${v.colour.toLowerCase()}, ${sizeText(v.size)}`} titleId="change-title" onClose={onClose}>
      <form className="ask" noValidate onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); if (!pending) run(() => changeStock(v.id, form), "Stock saved", onClose); }}>
        <dl className="sums"><div><dt>Code</dt><dd>{skuOf(v)}</dd></div><div><dt>For sale</dt><dd>{v.stock}</dd></div><div><dt>Promised to orders</dt><dd>{v.kept}</dd></div><div><dt>On the shelf</dt><dd>{v.stock + v.kept}</dd></div></dl>
        <fieldset className="ticks"><legend className="sr">What happened?</legend>{HOW.map(([key, label]) => <label key={key} className="tick-row"><input type="radio" name="how" value={key} checked={how === key} onChange={() => setHow(key)} /><span>{label}</span></label>)}</fieldset>
        <div className="field"><label htmlFor="number">{HOW.find(([k]) => k === how)![2]}</label><input id="number" name="number" inputMode="numeric" maxLength={5} autoComplete="off" value={n} onChange={(e) => setN(e.target.value)} /><p className="note" aria-live="polite">{after !== null && after >= 0 ? `${after} will be for sale.` : how === "counted" ? "Count every piece on the shelf, promised ones too." : " "}</p></div>
        <div className="field"><label htmlFor="note">Note (optional)</label><input id="note" name="note" maxLength={200} autoComplete="off" /></div>
        <Problem>{problem}</Problem>
        <div className="actions"><button className="btn" type="submit" aria-busy={pending}>Save</button><Link className="btn btn-line" href={`/admin/stock/history?size=${v.id}`}>See its history</Link></div>
      </form>
    </Sheet>
  );
}
