import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Pages } from "@/components/Pages";
import { Filters } from "@/components/office/Filters";
import { hrefWith, Office, one, PageHead, pageOf, pick } from "@/components/office/Office";
import { ProductTable } from "@/components/office/ProductTable";
import { drawnIn } from "@/lib/catalogue";
import { CATEGORIES } from "@/lib/config";
import { plural } from "@/lib/format";
import { PAGE, PRODUCT_SHOW, PRODUCT_SORT, productList } from "@/lib/office";
import { pictureOf } from "@/lib/pictures";

export const metadata: Metadata = { title: "Products" };
const KINDS = [{ key: "", name: "All categories" }, ...CATEGORIES.map((c) => ({ key: c, name: c }))];

export default function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return <Office need="products">{async ({ db, may }) => {
    const p = await searchParams;
    const q = one(p.q), category = pick(KINDS, p.category), shows = PRODUCT_SHOW.filter((x) => x.key !== "nocost" || may("money")), show = pick(shows, p.show), sort = pick(PRODUCT_SORT, p.sort), page = pageOf(p.page);
    const { rows, total } = await productList(db, { q, category, show, sort, page });
    const products = rows.map((r) => ({ ...r, picture: r.photo ? { src: `/photos/${r.photo}`, alt: "" } : pictureOf({ id: r.id, name: r.name, category: r.category, drawn: drawnIn(r.id) }, r.firstColour) }));
    return (
      <>
        <PageHead title="Products" note={plural(total, "product", "products")}><Link className="btn" href="/admin/products/new"><Icon name="plus" />Add a product</Link></PageHead>
        <Filters path="/admin/products" q={q} hint="Name, fabric or code" choices={[{ name: "category", label: "Category", value: category, options: KINDS }, { name: "show", label: "Show", value: show, options: shows }, { name: "sort", label: "Sort", value: sort, options: [...PRODUCT_SORT] }]} />
        {rows.length ? <ProductTable key={JSON.stringify([q, category, show, sort, page])} products={products} /> : <p className="office-none">No product matches. Check the spelling, or choose “All”.</p>}
        <Pages page={page} pages={Math.ceil(total / PAGE)} href={(n) => hrefWith("/admin/products", { q, category, show: show === "all" ? "" : show, sort: sort === "new" ? "" : sort, page: n })} />
      </>
    );
  }}</Office>;
}
