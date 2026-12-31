import type { Metadata } from "next";
import Link from "next/link";
import { hideReview, showReview } from "@/app/actions/admin";
import { Stars } from "@/components/bits";
import { Ask, Do } from "@/components/office/Ask";
import { hrefWith, Office, PageHead, pageOf, pick, Tabs } from "@/components/office/Office";
import { Pages } from "@/components/Pages";
import { showDay, sizeText } from "@/lib/format";
import { PAGE } from "@/lib/office";
import { HIDE_REASONS, REVIEW_TABS, reviewList } from "@/lib/reviews";

export const metadata: Metadata = { title: "Reviews" };
const NONE = { waiting: "No review is waiting. Shoppers can write one once their order has been delivered.", shown: "No review is in the shop yet.", hidden: "You have not kept any review out of the shop." };

export default function ReviewsPage({ searchParams }: PageProps<"/admin/reviews">) {
  return <Office need="products">{async ({ db, may }) => {
    const p = await searchParams;
    const tab = pick(REVIEW_TABS, p.tab), page = pageOf(p.page);
    const { counts, rows, total } = await reviewList(db, tab, page, PAGE);
    return (
      <>
        <PageHead title="Reviews" note="Show every honest review, good or bad. Shoppers trust a shop more when not all of them are perfect, and hiding criticism misleads them." />
        <Tabs label="Reviews" now={tab} tabs={REVIEW_TABS.map((x) => ({ ...x, count: counts[x.key], href: hrefWith("/admin/reviews", { tab: x.key === "waiting" ? "" : x.key }) }))} />
        {rows.length ? <ul className="read-list">{rows.map(({ review: r, ...x }) => (
          <li key={r.id}>
            <div>
              <Stars stars={r.stars} />
              {r.text ? <p className="words">{r.text}</p> : <p className="note">Only stars, no words.</p>}
              <p className="note"><Link className="link" href={`/product/${x.slug}#reviews`}>{x.name}</Link>, {x.colour.toLowerCase()}, {sizeText(x.size)}. {x.city}, {showDay(r.createdAt.getTime())}. Order {may("orders") ? <Link className="link" href={`/admin/orders/${x.number}`}>{x.number}</Link> : x.number}.{r.by && ` Read by ${r.by}.`}</p>
              {r.why && <p className="note">Not shown because: {r.why}.</p>}
            </div>
            <div className="actions">
              {r.status !== "shown" && <Do className={r.status === "waiting" ? "btn" : "btn btn-line"} action={showReview.bind(null, r.id, r.version)} done="The review is in the shop">Show in the shop</Do>}
              {r.status !== "hidden" && <Ask className="link" label={r.status === "shown" ? "Take out of the shop" : "Do not show"} title="Why not?" text={<p>The shopper sees the reason on their order page and can change what they wrote. Few stars are not a reason.</p>} submit="Do not show it" done="The review is not shown" action={hideReview.bind(null, r.id, r.version)}>
                <fieldset className="ticks"><legend className="sr">Reason</legend>{HIDE_REASONS.map((w) => <label key={w} className="tick-row"><input type="radio" name="why" value={w} /><span>{w}</span></label>)}</fieldset>
              </Ask>}
            </div>
          </li>
        ))}</ul> : <p className="office-none">{NONE[tab]}</p>}
        <Pages page={page} pages={Math.ceil(total / PAGE)} href={(n) => hrefWith("/admin/reviews", { tab: tab === "waiting" ? "" : tab, page: n })} />
      </>
    );
  }}</Office>;
}
