import type { Metadata } from "next";
import Link from "next/link";
import { Pages } from "@/components/Pages";
import { Filters } from "@/components/office/Filters";
import { hrefWith, Office, one, PageHead, pageOf, pick } from "@/components/office/Office";
import { MOVE_REASON } from "@/lib/db/schema";
import { dayOf, shortDay } from "@/lib/dates";
import { showTime } from "@/lib/format";
import { moveList, PAGE } from "@/lib/office";
import { MOVE_WORD } from "@/lib/office-words";
import { skuOf } from "@/lib/stock-code";

export const metadata: Metadata = { title: "Stock history" };
const WHY = [{ key: "", name: "Any reason" }, ...MOVE_REASON.map((key) => ({ key, name: MOVE_WORD[key] }))];

export default function HistoryPage({ searchParams }: PageProps<"/admin/stock/history">) {
  return <Office need="products">{async ({ db, may }) => {
    const p = await searchParams;
    const size = /^\d{1,9}$/.test(one(p.size)) ? one(p.size) : "", product = one(p.product, 20), reason = pick(WHY, p.reason), page = pageOf(p.page);
    const { rows, total } = await moveList(db, { variantId: size ? Number(size) : undefined, productId: product || undefined, reason, page });
    const [first] = rows;
    const about = first && (size ? `${first.name}, ${first.colour.toLowerCase()}, ${first.size}` : product ? first.name : null);
    return (
      <>
        <PageHead title="Stock history" back={{ href: product || size ? `/admin/stock?q=${product || first?.productId || ""}` : "/admin/stock", name: "Stock" }} note={about ? <>{about}. <Link className="link" href="/admin/stock/history">Show every product</Link></> : "Every change to stock, newest first."} />
        <Filters path="/admin/stock/history" keep={{ product, size }} choices={[{ name: "reason", label: "Reason", value: reason, options: WHY }]} />
        {rows.length ? <div className="table-wrap" tabIndex={0} role="region" aria-label="Stock changes"><table className="list"><thead><tr><th scope="col">When</th><th scope="col">Piece</th><th scope="col">Why</th><th scope="col" className="r">Change</th><th scope="col" className="r wide">Left</th></tr></thead><tbody>{rows.map((m) => (
          <tr key={m.id}><td><span className="nobr">{shortDay(dayOf(m.at))}</span><span className="note block nobr">{showTime(m.at.getTime())}</span></td>
            <th scope="row">{m.name}<span className="note block">{m.colour}, {m.size}. {skuOf(m)}</span></th>
            <td>{MOVE_WORD[m.reason]}{m.order && <> {may("orders") ? <Link className="link" href={`/admin/orders/${m.order}`}>{m.order}</Link> : m.order}</>}{(m.note || m.by) && <span className="note block">{[m.note, m.by].filter(Boolean).join(", by ")}</span>}</td>
            <td className="r"><b>{m.change > 0 ? `+${m.change}` : `−${-m.change}`}</b><span className="note narrow">{m.left} left</span></td><td className="r wide">{m.left}</td></tr>
        ))}</tbody></table></div> : <p className="office-none">No changes for this reason yet.</p>}
        <Pages page={page} pages={Math.ceil(total / PAGE)} href={(n) => hrefWith("/admin/stock/history", { size, product, reason, page: n })} />
      </>
    );
  }}</Office>;
}
