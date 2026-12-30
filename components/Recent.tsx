"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSaved } from "@/app/actions/bag";
import { recentStore, useDeviceStore } from "@/lib/device-store";
import { leadColour } from "@/lib/format";
import { pictureOf } from "@/lib/pictures";
import type { Product } from "@/lib/types";
import { Photo, Price } from "./bits";

const KEEP = 12, SHOW = 6;

/** Products opened before on this device, newest first. `now` is the one on screen: it is added to the list and left out of the row. */
export function Recent({ now, without = [] }: { now?: string; without?: string[] }) {
  const ids = useDeviceStore(recentStore).filter((id) => id !== now && !without.includes(id)).slice(-SHOW).join(" ");
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => { if (now) recentStore.set([...recentStore.get().filter((id) => id !== now), now].slice(-KEEP)); }, [now]);
  useEffect(() => {
    if (!ids) return;
    let live = true;
    /* If this fails the row is simply not there. Nothing on the page depends on it. */
    getSaved(ids.split(" ")).then((found) => { if (live) setProducts(found); }, () => {});
    return () => { live = false; };
  }, [ids]);
  if (!ids || !products.length) return null;
  return (
    <section className="wrap section recent" aria-labelledby="recent-title">
      <h2 id="recent-title">Recently viewed</h2>
      <ul>{products.map((p) => <li key={p.id}><Link href={`/product/${p.slug}`}><Photo label="Photo" alt="" photo={pictureOf(p, leadColour(p)) && { ...pictureOf(p, leadColour(p))!, alt: "" }} sizes="(min-width: 1024px) 17vw, (min-width: 768px) 22vw, 38vw" /><b>{p.name}</b><Price product={p} /></Link></li>)}</ul>
    </section>
  );
}
