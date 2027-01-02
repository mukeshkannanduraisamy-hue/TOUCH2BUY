import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FilterableList } from "@/components/FilterableList";
import { ProductCard } from "@/components/ProductCard";
import { bandOf } from "@/lib/band";
import { getProducts } from "@/lib/catalogue";
import { store } from "@/lib/config";
import { departmentHref, departmentsIn, departmentTitle } from "@/lib/departments";
import { departmentIn, groupsFor, listTitle, parseSelection, runFilters } from "@/lib/filters";
import { inr, plural, totalStock } from "@/lib/format";
import { departmentMenu } from "@/lib/menu";
import type { Product } from "@/lib/types";
import ShopSkeleton from "./skeleton";

export async function generateMetadata({ searchParams }: PageProps<"/shop">): Promise<Metadata> {
  const [params, products] = await Promise.all([searchParams, getProducts()]);
  const s = parseSelection(params), title = listTitle(s, products), chosen = Object.entries(s.chosen).flatMap(([k, values]) => values.map((v) => `${k}=${v}`));
  const { items } = runFilters(products, s);
  /* One choice is a page worth finding. A search, or several choices together, is one of thousands. */
  return {
    title, ...(items.length > 0 && { description: `${items.some((p) => p.sample) ? "Sample products. " : ""}${title} at ${store.name}: ${plural(items.length, "style", "styles")} from ${inr(Math.min(...items.map((p) => p.price)))}.` }),
    ...(s.q || chosen.length > 1 ? { robots: { index: false, follow: true } } : { alternates: { canonical: chosen.length ? `/shop?${chosen[0]}` : s.sort === "new" ? "/shop?sort=new" : "/shop" } }),
  };
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return <Suspense fallback={<ShopSkeleton />}><Results searchParams={searchParams} /></Suspense>;
}

/** What to look at when a search finds nothing. */
function Popular({ products }: { products: Product[] }) {
  const best = products.filter((p) => p.bestRank && totalStock(p) > 0).sort((a, b) => a.bestRank! - b.bestRank!).slice(0, 4);
  const parts = departmentMenu(products);
  const links = parts.length === 1 ? parts[0].categories : parts;
  return (
    <section className="popular" aria-labelledby="popular-title">
      <h2 id="popular-title">{best.length ? "What others buy most" : "Look around the shop"}</h2>
      <ul className="popular-links">{links.map((c) => <li key={c.name}><Link href={c.href}>{c.name}</Link></li>)}</ul>
      {best.length > 0 && <div className="product-grid">{best.map((p) => <ProductCard key={p.id} product={p} sizes="(min-width: 1280px) 20vw, (min-width: 768px) 30vw, 50vw" />)}</div>}
    </section>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/shop">, "searchParams">) {
  const [params, products] = await Promise.all([searchParams, getProducts()]);
  if (!products.length) return <div className="wrap empty"><h1>{store.name}</h1><p>Nothing is for sale yet. The first pieces are on their way.</p></div>;
  const selection = parseSelection(params, groupsFor(products));
  const { items, groups, chips } = runFilters(products, selection);
  const title = listTitle(selection, products);
  /* Home, then the department, unless this page is the department, or the shop has only one. */
  const department = departmentIn(selection), several = departmentsIn(products).length > 1;
  const above = several && department ? { href: departmentHref(department), name: department.name, title: departmentTitle(department) } : { href: "/shop", name: several ? "All products" : "Clothing", title: listTitle(parseSelection({}), products) };
  const crumbs = <nav className="crumbs" aria-label="Breadcrumb"><ol><li><Link href="/">Home</Link></li>{title !== above.title && <li><Link href={above.href}>{above.name}</Link></li>}<li aria-current="page">{title}</li></ol></nav>;
  return (
    <FilterableList title={title} total={items.length} samples={items.some((p) => p.sample)} band={bandOf(products, selection)} crumbs={crumbs} selection={selection} groups={groups} chips={chips} instead={<Popular products={products} />}>
      {items.slice(0, selection.show).map((p, i) => <ProductCard key={p.id} product={p} eager={i < 2} sizes="(min-width: 1280px) 20vw, (min-width: 768px) 30vw, 50vw" />)}
    </FilterableList>
  );
}
