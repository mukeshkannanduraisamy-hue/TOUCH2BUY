import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FilterableList } from "@/components/FilterableList";
import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/catalogue";
import { listTitle, parseSelection, runFilters } from "@/lib/filters";
import ShopSkeleton from "./skeleton";

export async function generateMetadata({ searchParams }: PageProps<"/shop">): Promise<Metadata> {
  return { title: listTitle(parseSelection(await searchParams)) };
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return <div className="wrap"><Suspense fallback={<ShopSkeleton />}><Results searchParams={searchParams} /></Suspense></div>;
}

async function Results({ searchParams }: Pick<PageProps<"/shop">, "searchParams">) {
  const [params, products] = await Promise.all([searchParams, getProducts()]);
  const selection = parseSelection(params);
  const { items, groups, chips } = runFilters(products, selection);
  const title = listTitle(selection);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb"><ol><li><Link href="/">Home</Link></li>{title !== listTitle(parseSelection({})) && <li><Link href="/shop">Women</Link></li>}<li aria-current="page">{title}</li></ol></nav>
      <FilterableList title={title} total={items.length} selection={selection} groups={groups} chips={chips}>
        {items.slice(0, selection.show).map((p) => <ProductCard key={p.id} product={p} sizes="(min-width: 1280px) 20vw, (min-width: 768px) 30vw, 50vw" />)}
      </FilterableList>
    </>
  );
}
