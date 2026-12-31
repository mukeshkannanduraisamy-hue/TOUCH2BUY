import type { Metadata } from "next";
import Link from "next/link";
import { Pages } from "@/components/Pages";
import { hrefWith, Office, PageHead, pageOf, pick, Tabs } from "@/components/office/Office";
import { inr, showDay } from "@/lib/format";
import { PAGE, RETURN_TABS, returnList } from "@/lib/office";
import { RETURN_WORD } from "@/lib/office-words";

export const metadata: Metadata = { title: "Returns" };
const NONE = { ask: "No return is waiting for an answer.", coming: "Nothing is on its way back.", finish: "No refund or new size is waiting to be sent.", closed: "No finished returns yet." };

export default function ReturnsPage({ searchParams }: PageProps<"/admin/returns">) {
  return <Office need="orders">{async ({ db }) => {
    const p = await searchParams;
    const tab = pick(RETURN_TABS, p.tab), page = pageOf(p.page);
    const { counts, rows, total } = await returnList(db, tab, page);
    return (
      <>
        <PageHead title="Returns" note="Answer, wait for the piece, check it, then send the money or the new size." />
        <Tabs label="Stage" now={tab} tabs={RETURN_TABS.map((x) => ({ ...x, count: counts[x.key], href: hrefWith("/admin/returns", { tab: x.key === "ask" ? "" : x.key }) }))} />
        {rows.length ? <div className="table-wrap" tabIndex={0} role="region" aria-label="Returns"><table className="list"><thead><tr><th scope="col">Return</th><th scope="col">Pieces</th><th scope="col" className="wide">Reason</th><th scope="col" className="wide">Asked on</th>{tab === "closed" && <th scope="col" className="wide">Result</th>}<th scope="col" className="r">Wants</th></tr></thead><tbody>{rows.map((r) => (
          <tr key={r.id}><th scope="row"><Link className="row-link nobr" href={`/admin/returns/${r.id}`}>{r.number}</Link><span className="note block">{r.name}</span></th><td>{r.what}</td><td className="wide">{r.reason}</td><td className="wide">{showDay(r.createdAt.getTime())}</td>{tab === "closed" && <td className="wide">{RETURN_WORD[r.status]}</td>}<td className="r">{r.kind === "refund" ? inr(r.refund) : "New size"}{tab === "closed" && <span className="note narrow">{RETURN_WORD[r.status]}</span>}</td></tr>
        ))}</tbody></table></div> : <p className="office-none">{NONE[tab]}</p>}
        <Pages page={page} pages={Math.ceil(total / PAGE)} href={(n) => hrefWith("/admin/returns", { tab: tab === "ask" ? "" : tab, page: n })} />
      </>
    );
  }}</Office>;
}
