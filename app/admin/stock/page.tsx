import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Pages } from "@/components/Pages";
import { Filters } from "@/components/office/Filters";
import { hrefWith, Office, one, PageHead, pageOf, pick } from "@/components/office/Office";
import { StockTables } from "@/components/office/StockTables";
import { CATEGORIES, store } from "@/lib/config";
import { STOCK_SHOW, stockList } from "@/lib/office";

export const metadata: Metadata = { title: "Stock" };
const KINDS = [{ key: "", name: "All categories" }, ...CATEGORIES.map((c) => ({ key: c, name: c }))];

export default function StockPage({ searchParams }: PageProps<"/admin/stock">) {
  return <Office need="products">{async ({ db }) => {
    const p = await searchParams;
    const q = one(p.q), category = pick(KINDS, p.category), show = pick(STOCK_SHOW, p.show), page = pageOf(p.page);
    const { products, pages } = await stockList(db, { q, category, show, page });
    return (
      <>
        <PageHead title="Stock" note={`Choose a number to change it. ${store.lowStock} or fewer counts as low.`}><Link className="btn btn-line" href="/admin/stock/history">Stock history</Link><a className="btn btn-line" href={hrefWith("/admin/download/stock", {})}><Icon name="download" />Download</a></PageHead>
        <Filters path="/admin/stock" q={q} hint="Product name or code" choices={[{ name: "category", label: "Category", value: category, options: KINDS }, { name: "show", label: "Show", value: show, options: [...STOCK_SHOW] }]} />
        {products.length ? <StockTables products={products} /> : <p className="office-none">{show === "low" ? "Nothing is running low." : show === "out" ? "Nothing is sold out." : "No product in the shop matches. Check the spelling, or choose all categories."}</p>}
        <Pages page={page} pages={pages} href={(n) => hrefWith("/admin/stock", { q, category, show: show === "all" ? "" : show, page: n })} />
      </>
    );
  }}</Office>;
}
