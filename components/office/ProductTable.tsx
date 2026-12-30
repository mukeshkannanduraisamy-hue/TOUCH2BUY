"use client";

import Link from "next/link";
import { useState } from "react";
import { changeProducts } from "@/app/actions/admin";
import { inr, plural } from "@/lib/format";
import type { ProductRow } from "@/lib/office";
import type { ProductPhoto } from "@/lib/types";
import { Photo } from "../bits";
import { Ask, Problem, useDo } from "./Ask";

export function ProductTable({ products }: { products: (ProductRow & { picture?: ProductPhoto })[] }) {
  const [on, setOn] = useState<string[]>([]);
  const { pending, problem, run } = useDo();
  const ticked = products.filter((p) => on.includes(p.id)).map((p) => p.id);
  const some = plural(ticked.length, "product", "products");
  const change = (what: string) => run(() => changeProducts(ticked, what), "Saved", () => setOn([]));
  return (
    <>
      <div className="bulk"><label className="tick"><input type="checkbox" checked={ticked.length === products.length} ref={(el) => { if (el) el.indeterminate = ticked.length > 0 && ticked.length < products.length; }} onChange={(e) => setOn(e.target.checked ? products.map((p) => p.id) : [])} />{ticked.length ? `${some} chosen` : "Choose all on this page"}</label>
        {ticked.length > 0 && <div className="actions" aria-busy={pending}>
          <button className="link" type="button" onClick={() => change("show")}>Put in the shop</button>
          <Ask className="link" label="Hide" title={`Hide ${some}?`} text={<p>Shoppers no longer see {ticked.length === 1 ? "it" : "them"}, also not in a bag or wishlist. Orders already placed stay as they are. You can put {ticked.length === 1 ? "it" : "them"} back at any time.</p>} submit="Hide" done="Hidden" action={async () => { const r = await changeProducts(ticked, "hide"); if (r.ok) setOn([]); return r; }} />
          <Ask className="link" label="Put on sale" title={`Put ${some} on sale`} text={<p>The discount is taken off the full price, and the full price is shown crossed out.</p>} submit="Start the sale" done="On sale" action={async (form) => { const r = await changeProducts(ticked, "sale", Number(form.get("percent"))); if (r.ok) setOn([]); return r; }}><div className="field"><label htmlFor="percent">Percent off, from 5 to 80</label><input id="percent" name="percent" inputMode="numeric" maxLength={2} autoComplete="off" /></div></Ask>
          <button className="link" type="button" onClick={() => change("end-sale")}>End the sale</button>
        </div>}</div>
      <Problem>{problem}</Problem>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Products">
        <table className="list">
          <thead><tr><th scope="col"><span className="sr">Choose</span></th><th scope="col">Product</th><th scope="col" className="wide">Category</th><th scope="col" className="r">Price</th><th scope="col" className="r wide">In stock</th><th scope="col" className="r wider">Sold in 30 days</th><th scope="col" className="wide">In the shop</th></tr></thead>
          <tbody>{products.map((p) => (
            <tr key={p.id}>
              <td className="tick-cell"><label className="tick"><input type="checkbox" checked={on.includes(p.id)} onChange={(e) => setOn(e.target.checked ? [...on, p.id] : on.filter((x) => x !== p.id))} /><span className="sr">Choose {p.name}</span></label></td>
              <th scope="row"><span className="with-photo"><Photo alt="" photo={p.picture && { ...p.picture, alt: "" }} sizes="48px" /><span><Link className="row-link" href={`/admin/products/${p.id}`}>{p.name}</Link><span className="note block">{p.id.toUpperCase()}. {plural(p.colours, "colour", "colours")}<span className="narrow">. {p.stock ? `${p.stock} in stock` : <b>Sold out</b>}{!p.active && ". Hidden"}</span></span></span></span></th>
              <td className="wide">{p.category}</td>
              <td className="r">{inr(p.price)}{p.mrp && <span className="note block"><span className="sr">Full price </span><s>{inr(p.mrp)}</s></span>}</td>
              <td className="r wide">{p.stock || <b>Sold out</b>}</td>
              <td className="r wider">{p.sold}</td>
              <td className="wide">{p.active ? "Yes" : "Hidden"}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
