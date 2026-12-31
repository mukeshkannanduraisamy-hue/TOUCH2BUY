"use client";

import Link from "next/link";
import { useState } from "react";
import { packMany } from "@/app/actions/admin";
import { inr, plural, showDay, showTime } from "@/lib/format";
import type { OrderLine } from "@/lib/office";
import { Problem, useDo } from "./Ask";
import { Payment, Status } from "./Status";

/** `pack`: rows can be ticked and marked as packed together. */
export function OrderTable({ orders, pack }: { orders: OrderLine[]; pack: boolean }) {
  const [on, setOn] = useState<string[]>([]);
  const { pending, problem, run } = useDo();
  const ticked = orders.filter((o) => on.includes(o.id)).map((o) => o.id);
  return (
    <>
      {pack && <div className="bulk"><label className="tick"><input type="checkbox" checked={ticked.length === orders.length} ref={(el) => { if (el) el.indeterminate = ticked.length > 0 && ticked.length < orders.length; }} onChange={(e) => setOn(e.target.checked ? orders.map((o) => o.id) : [])} />Choose all on this page</label>
        <button className="btn" type="button" disabled={!ticked.length} aria-busy={pending} onClick={() => run(() => packMany(ticked), "Marked as packed", () => setOn([]))}>{ticked.length ? `Mark ${plural(ticked.length, "order", "orders")} as packed` : "Mark as packed"}</button></div>}
      <Problem>{problem}</Problem>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Orders">
        <table className="list">
          <thead><tr>{pack && <th scope="col"><span className="sr">Choose</span></th>}<th scope="col">Order</th><th scope="col" className="wide">Shopper</th><th scope="col" className="r wide">Pieces</th><th scope="col" className={pack ? "wide" : undefined}>Status</th><th scope="col" className="wide">Payment</th><th scope="col" className="wider">Promised by</th><th scope="col" className="r">Total</th></tr></thead>
          <tbody>{orders.map((o) => (
            <tr key={o.id}>
              {pack && <td className="tick-cell"><label className="tick"><input type="checkbox" checked={on.includes(o.id)} onChange={(e) => setOn(e.target.checked ? [...on, o.id] : on.filter((x) => x !== o.id))} /><span className="sr">Choose order {o.number}</span></label></td>}
              <th scope="row"><Link className="row-link nobr" href={`/admin/orders/${o.number}`}>{o.number}</Link><span className="note block nobr">{showDay(o.createdAt.getTime())}<span className="only-wide">, {showTime(o.createdAt.getTime())}</span></span><span className="note narrow">{o.name}, {o.city}{o.note && ". Has a note"}</span></th>
              <td className="wide">{o.name}<span className="note block">{o.city}{o.note && ". Has a note"}</span></td>
              <td className="r wide">{o.pieces}</td>
              <td className={pack ? "wide" : undefined}><Status order={o} payment /></td>
              <td className="wide"><Payment order={o} /></td>
              <td className="wider">{showDay(o.deliverBy.getTime())}</td>
              <td className="r">{inr(o.total)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
