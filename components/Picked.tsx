"use client";

import { useEffect, useState } from "react";
import { getPicks } from "@/app/actions/bag";
import { recentStore, useDeviceStore, wishStore } from "@/lib/device-store";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

/** Pieces like the ones this person opened or saved on this device. Someone who has done neither does not see it. */
export function Picked() {
  const opened = useDeviceStore(recentStore), saved = useDeviceStore(wishStore);
  /* The newest last. What was opened says more than what was saved long ago. */
  const ids = [...new Set([...saved.slice(-3), ...opened.slice(-5)])].join(" ");
  const [{ like, products }, setPicks] = useState<{ like: string; products: Product[] }>({ like: "", products: [] });
  useEffect(() => {
    if (!ids) return;
    let live = true;
    /* If this fails the section is simply not there. */
    getPicks(ids.split(" ")).then((p) => { if (live) setPicks(p); }, () => {});
    return () => { live = false; };
  }, [ids]);
  if (!ids || products.length < 4) return null;
  return (
    <section className="wrap section" id="picked" aria-labelledby="picked-title">
      <div className="head-row"><h2 id="picked-title">You may also like</h2><p className="sample">Because you {opened.length ? "looked at" : "saved"} “{like}”</p></div>
      <div className="best-grid">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
    </section>
  );
}
