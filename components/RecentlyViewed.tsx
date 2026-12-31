"use client";

import { useEffect, useState } from "react";
import { getSaved } from "@/app/actions/bag";
import { recentlyViewedStore, useDeviceStore, useHydrated } from "@/lib/device-store";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

/** Renders products recently viewed on this device (excluding the current PDP). */
export function RecentlyViewed({ currentId }: { currentId?: string }) {
  const hydrated = useHydrated();
  const ids = useDeviceStore(recentlyViewedStore);
  const filtered = ids.filter((id) => id !== currentId).slice(0, 4);
  const key = filtered.join(",");
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (!hydrated || !key) return;
    let live = true;
    getSaved(key.split(",")).then((list) => {
      if (live) setProducts(list.slice(0, 4));
    }, () => {});
    return () => { live = false; };
  }, [hydrated, key]);

  if (!hydrated || !filtered.length || !products.length) return null;
  return (
    <section className="wrap section look" aria-label="Recently viewed products">
      <div className="head-row"><h2>Recently viewed</h2></div>
      <div className="look-row">
        {products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}
