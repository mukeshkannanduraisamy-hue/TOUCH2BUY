import type { Metadata } from "next";
import Link from "next/link";
import { Pages } from "@/components/Pages";
import { Filters } from "@/components/office/Filters";
import { hrefWith, Office, one, PageHead, pageOf, pick, Tabs } from "@/components/office/Office";
import { inr, plural, showDay } from "@/lib/format";
import { CUSTOMER_TABS, customerList, PAGE } from "@/lib/office";

export const metadata: Metadata = { title: "Customers" };

/** Only to look at. What a customer may change about themselves, they change in their own account. */
export default function CustomersPage({ searchParams }: PageProps<"/admin/customers">) {
  return <Office need="orders">{async ({ db }) => {
    const p = await searchParams;
    const q = one(p.q), tab = pick(CUSTOMER_TABS, p.tab), page = pageOf(p.page), kept = tab === "all" ? "" : tab;
    const { counts, rows, accounts, total } = await customerList(db, { tab, q, page });
    const href = (more: Record<string, string | number>) => hrefWith("/admin/customers", { q, tab: kept, ...more });
    return (
      <>
        <PageHead title="Customers" note={`Everyone who ordered, by mobile number. ${plural(accounts, "person has", "people have")} an account.`} />
        <Filters path="/admin/customers" q={q} hint="Name, mobile, email or city" keep={{ tab: kept }} />
        <Tabs label="Customers" now={tab} tabs={CUSTOMER_TABS.map((x) => ({ ...x, count: counts[x.key], href: href({ tab: x.key === "all" ? "" : x.key }) }))} />
        {rows.length ? (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Customers"><table className="list">
            <thead><tr><th scope="col">Customer</th><th scope="col">Reach them</th><th scope="col" className="r">Orders</th><th scope="col" className="r">Bought</th><th scope="col" className="wide">Last order</th></tr></thead>
            <tbody>{rows.map((c) => (
              <tr key={c.mobile}>
                <th scope="row"><Link className="row-link" href={hrefWith("/admin/orders", { q: c.mobile })}>{c.name}</Link><span className="note block">{c.city}{c.account && ". Has an account"}</span></th>
                <td className="nobr">{c.mobile}{c.email && <span className="note block break-all">{c.email}</span>}</td>
                <td className="r">{c.orders}{c.cancelled > 0 && <span className="note block">{c.cancelled} cancelled</span>}</td>
                <td className="r">{inr(c.bought)}</td>
                <td className="wide">{showDay(c.last.getTime())}</td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <p className="office-none">{q ? "Nobody matches this search. Try the mobile number." : tab === "back" ? "Nobody has ordered a second time yet." : "Nobody has ordered yet."}</p>}
        {rows.length > 0 && <p className="note">Bought is what was delivered, before any returns.</p>}
        <Pages page={page} pages={Math.ceil(total / PAGE)} href={(n) => href({ page: n })} />
      </>
    );
  }}</Office>;
}
