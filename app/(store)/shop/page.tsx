import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FilterableList } from "@/components/FilterableList";
import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/catalogue";
import { groupsFor, listTitle, parseSelection, runFilters } from "@/lib/filters";
import { totalStock } from "@/lib/format";
import { categoryMenu } from "@/lib/menu";
import type { Product } from "@/lib/types";
import ShopSkeleton from "./skeleton";

export async function generateMetadata({ searchParams }: PageProps<"/shop">): Promise<Metadata> {
  return { title: listTitle(parseSelection(await searchParams)) };
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return <div className="wrap"><Suspense fallback={<ShopSkeleton />}><Results searchParams={searchParams} /></Suspense></div>;
}

/** What to look at when a search finds nothing. */
function Popular({ products }: { products: Product[] }) {
  const best = products.filter((p) => p.bestRank && totalStock(p) > 0).sort((a, b) => a.bestRank! - b.bestRank!).slice(0, 4);
  return (
    <section className="popular" aria-labelledby="popular-title">
      <h2 id="popular-title">{best.length ? "What others buy most" : "Look by category"}</h2>
      <ul className="popular-links">{categoryMenu(products).map((c) => <li key={c.name}><Link href={c.href}>{c.name}</Link></li>)}</ul>
      {best.length > 0 && <div className="product-grid">{best.map((p) => <ProductCard key={p.id} product={p} sizes="(min-width: 1280px) 20vw, (min-width: 768px) 30vw, 50vw" />)}</div>}
    </section>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/shop">, "searchParams">) {
  const [params, products] = await Promise.all([searchParams, getProducts()]);
  if (!products.length) return <div className="empty"><h1>Women’s clothing</h1><p>Nothing is for sale yet. The first pieces are on their way.</p></div>;
  const selection = parseSelection(params, groupsFor(products));
  const { items, groups, chips } = runFilters(products, selection);
  const title = listTitle(selection);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb"><ol><li><Link href="/">Home</Link></li>{title !== listTitle(parseSelection({})) && <li><Link href="/shop">Women</Link></li>}<li aria-current="page">{title}</li></ol></nav>
      <FilterableList title={title} total={items.length} samples={items.some((p) => p.drawn)} selection={selection} groups={groups} chips={chips} instead={<Popular products={products} />}>
        {items.slice(0, selection.show).map((p) => <ProductCard key={p.id} product={p} sizes="(min-width: 1280px) 20vw, (min-width: 768px) 30vw, 50vw" />)}
      </FilterableList>
    </>
  );
}
