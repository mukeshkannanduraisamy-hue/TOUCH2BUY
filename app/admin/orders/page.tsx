import type { Metadata } from "next";
import { Pages } from "@/components/Pages";
import { Filters } from "@/components/office/Filters";
import { hrefWith, Office, one, PageHead, pageOf, pick, Tabs } from "@/components/office/Office";
import { OrderTable } from "@/components/office/OrderTable";
import { ORDER_TABS, orderList, PAGE } from "@/lib/office";

export const metadata: Metadata = { title: "Orders" };
const PAY = [{ key: "", name: "Any payment" }, { key: "cod", name: "Cash on Delivery" }, { key: "online", name: "Paid online" }] as const;
const NONE: Record<string, string> = { all: "No orders yet. The first one appears here as soon as it is placed.", pack: "Nothing to pack.", send: "No packed parcels are waiting for a courier.", way: "No parcels are on the way.", late: "No order is late.", delivered: "Nothing delivered yet.", cancelled: "No cancelled orders.", refund: "Every refund has been sent.", unpaid: "No unpaid orders." };

export default function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return <Office need="orders">{async ({ db }) => {
    const p = await searchParams;
    const q = one(p.q), tab = pick(ORDER_TABS, p.tab), pay = pick(PAY, p.pay), page = pageOf(p.page);
    const { counts, rows, total } = await orderList(db, { tab, q, pay, page });
    const href = (more: Record<string, string | number>) => hrefWith("/admin/orders", { q, tab: tab === "all" ? "" : tab, pay, ...more });
    return (
      <>
        <PageHead title="Orders" />
        <Filters path="/admin/orders" q={q} hint="Order number, name, mobile or city" keep={{ tab: tab === "all" ? "" : tab }} choices={[{ name: "pay", label: "Payment", value: pay, options: [...PAY] }]} />
        <Tabs label="Status" now={tab} tabs={ORDER_TABS.filter((x) => counts[x.key] > 0 || ["all", "pack", "send", "way", "delivered", tab].includes(x.key)).map((x) => ({ ...x, count: counts[x.key], href: href({ tab: x.key === "all" ? "" : x.key }) }))} />
        {rows.length ? <OrderTable key={tab + page + q} orders={rows} pack={tab === "pack"} /> : <p className="office-none">{q || pay ? "No order matches this search. Check the spelling, or look under All." : NONE[tab]}</p>}
        <Pages page={page} pages={Math.ceil(total / PAGE)} href={(n) => href({ page: n })} />
      </>
    );
  }}</Office>;
}
