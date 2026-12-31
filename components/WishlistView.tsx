"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSaved } from "@/app/actions/bag";
import { useDeviceStore, useHydrated, wishStore } from "@/lib/device-store";
import { plural } from "@/lib/format";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function WishlistView() {
  const saved = useDeviceStore(wishStore);
  const hydrated = useHydrated();
  const [loaded, setLoaded] = useState<{ ids: string[]; products: Product[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);

  const known = loaded !== null && saved.every((id) => loaded.ids.includes(id));
  useEffect(() => {
    if (!hydrated || known || !saved.length) return;
    let live = true;
    getSaved(saved).then(
      (products) => { if (live) { setLoaded({ ids: saved, products }); setFailed(false); } },
      () => { if (live) setFailed(true); },
    );
    return () => { live = false; };
  }, [hydrated, known, saved, tries]);

  if (hydrated && !saved.length) {
    return (
      <div className="empty">
        <h2>Nothing saved yet</h2>
        <p>Tap the heart icon on any piece to keep it here on this device.</p>
        <Link className="btn" href="/shop">Explore collection</Link>
      </div>
    );
  }
  if (failed) {
    return (
      <div className="empty" role="alert">
        <p>Your wishlist did not load. The items you saved are safe.</p>
        <button className="btn" type="button" onClick={() => { setFailed(false); setTries(tries + 1); }}>Try again</button>
      </div>
    );
  }
  if (!known) {
    return (
      <div role="status" className="grid gap-3">
        <span className="sr">Loading your wishlist</span>
        <div className="product-grid" aria-hidden="true">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i}><div className="bone aspect-3/4" /><div className="bone mt-2 h-4" /></div>
          ))}
        </div>
      </div>
    );
  }
  const products = loaded.products.filter((p) => saved.includes(p.id));
  return (
    <>
      <h2 className="sr">Saved items</h2>
      <p className="note" role="status" style={{ marginBottom: 20 }}>
        {plural(products.length, "item", "items")} saved on this device
        {products.length < saved.length && `. ${plural(saved.length - products.length, "saved item is", "saved items are")} no longer available.`}
      </p>
      {products.length > 0 ? (
        <div className="product-grid">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <div className="empty">
          <p>The items previously saved on this device are no longer in the active catalogue.</p>
          <Link className="btn" href="/shop">Browse available styles</Link>
        </div>
      )}
    </>
  );
}
