"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { Icon } from "./Icon";

/* Fetched the first time someone points at the button or opens it */
const load = () => import("./QuickView");
const QuickView = dynamic(() => load().then((m) => m.QuickView));

/** Opens a product without leaving the page. */
export function PeekButton({ product, colour }: { product: Product; colour: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="tap glance" type="button" data-peek={product.id} aria-haspopup="dialog" aria-label={`Quick view of ${product.name}`} onPointerEnter={() => void load()} onFocus={() => void load()} onClick={() => setOpen(true)}><b><Icon name="eye" /><span>Quick view</span></b></button>
      {open && <QuickView product={product} colour={colour} onClose={() => setOpen(false)} />}
    </>
  );
}
