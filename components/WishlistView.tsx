"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSaved } from "@/app/actions/bag";
import { useDeviceStore, useHydrated, wishStore } from "@/lib/device-store";
import { plural } from "@/lib/format";
import type { Product } from "@/lib/types";
import { accountWishes } from "@/lib/wish-sync";
import { ProductCard } from "./ProductCard";
import { WishSync } from "./WishSync";

/** `accounts`: signing in is open. `ideas`: what to show under an empty wishlist. */
export function WishlistView({ accounts, ideas }: { accounts: boolean; ideas: React.ReactNode }) {
  return <><WishSync /><Saved accounts={accounts} ideas={ideas} /></>;
}

function Saved({ accounts, ideas }: { accounts: boolean; ideas: React.ReactNode }) {
  const inAccount = useDeviceStore(accountWishes) !== null;
  const saved = useDeviceStore(wishStore);
  const hydrated = useHydrated();
  const [loaded, setLoaded] = useState<{ ids: string[]; products: Product[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);

  /* Ask the server only when something new was saved. Removing just hides the card. */
  const known = loaded !== null && saved.every((id) => loaded.ids.includes(id));
  useEffect(() => {
    if (!hydrated || known || !saved.length) return;
    let live = true;
    getSaved(saved).then((products) => { if (live) { setLoaded({ ids: saved, products }); setFailed(false); } }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [hydrated, known, saved, tries]);

  if (hydrated && !saved.length) return (<>
    <div className="empty">
      <p>Nothing saved yet</p>
      <p>Tap the heart on anything you like and it will be kept here, {inAccount ? "in your account" : "on this device"}.</p>
      {accounts && !inAccount && <p>Saved something while signed in? <Link className="link" href="/account">Sign in</Link> to see it here.</p>}
      <Link className="btn" href="/shop">See all products</Link>
    </div>
    {ideas}
  </>);
  if (failed) return (
    <div className="empty" role="alert">
      <p>Your wishlist did not load. The things you saved are safe.</p>
      <button className="btn" type="button" onClick={() => { setFailed(false); setTries(tries + 1); }}>Try again</button>
    </div>
  );
  if (!known) return (
    <div role="status" className="grid gap-2"><span className="sr">Loading your wishlist</span>
      <div className="bone h-3 w-20" aria-hidden="true" />
      <div className="product-grid saved" aria-hidden="true">{Array.from({ length: 4 }, (_, i) => <div key={i} className="mb-4"><div className="bone aspect-3/4" /><div className="bone mt-1 h-3" /></div>)}</div>
    </div>
  );
  const products = loaded.products.filter((p) => saved.includes(p.id));
  return (
    <>
      <p className="count" role="status">{plural(products.length, "item", "items")} saved {inAccount ? "in your account" : "on this device"}{products.length < saved.length && `. ${plural(saved.length - products.length, "saved item is", "saved items are")} no longer sold`}</p>
      <h2 className="sr">Saved products</h2>
      <div className="product-grid saved">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
    </>
  );
}
