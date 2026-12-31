import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FilterableList } from "@/components/FilterableList";
import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/catalogue";
import { listDescription, listTitle, parseSelection, runFilters } from "@/lib/filters";
import ShopSkeleton from "./skeleton";

export async function generateMetadata({ searchParams }: PageProps<"/shop">): Promise<Metadata> {
  return { title: listTitle(parseSelection(await searchParams)) };
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <div className="wrap page">
      <Suspense fallback={<ShopSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/shop">, "searchParams">) {
  const [params, products] = await Promise.all([searchParams, getProducts()]);
  const selection = parseSelection(params);
  const { items, groups, chips } = runFilters(products, selection);
  const title = listTitle(selection);
  const description = listDescription(selection);
  const allTitle = listTitle(parseSelection({}));

  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li><Link href="/">Home</Link></li>
          {title !== allTitle && <li><Link href="/shop">Shop</Link></li>}
          <li aria-current="page">{title}</li>
        </ol>
      </nav>
      <FilterableList title={title} description={description} total={items.length} selection={selection} groups={groups} chips={chips}>
        {items.slice(0, selection.show).map((p) => (
          <ProductCard key={p.id} product={p} sizes="(min-width: 1200px) 22vw, (min-width: 768px) 31vw, 50vw" />
        ))}
      </FilterableList>
    </>
  );
}
