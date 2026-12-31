"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { formatSku, isFreeSize, leadColour, totalStock } from "@/lib/format";
import { pictureOf } from "@/lib/pictures";
import type { Product } from "@/lib/types";
import { Dot, Photo, Price } from "./bits";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";
import { LowStock, Sizes } from "./Sizes";
import { useStore } from "./StoreProvider";

/** Opens an interactive Quick View dialog with colour, size, SKU, stock, and Add to Bag. */
export function QuickViewButton({ product: p }: { product: Product }) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  return (
    <>
      <button
        type="button"
        className="card-view"
        aria-label={`Quick view ${p.name}`}
        onClick={() => setOpen(true)}
      >
        <Icon name="eye" />
      </button>
      {open && <QuickViewModal product={p} titleId={titleId} onClose={() => setOpen(false)} />}
    </>
  );
}

function QuickViewModal({ product: p, titleId, onClose }: { product: Product; titleId: string; onClose: () => void }) {
  const { addToBag } = useStore();
  const free = isFreeSize(p);
  const inStock = totalStock(p) > 0;
  const [colour, setColour] = useState(() => leadColour(p));
  const stock = p.stock[colour] ?? {};
  const [size, setSize] = useState<string | null>(() => {
    const entries = Object.entries(stock).filter(([, qty]) => qty > 0);
    return free && entries.length ? entries[0][0] : null;
  });
  const [missing, setMissing] = useState(false);
  const photo = pictureOf(p, colour);
  const sku = size ? formatSku(p, colour, size) : formatSku(p, colour, Object.keys(stock)[0] ?? "OS");
  const avail = size ? stock[size] ?? 0 : 0;

  const pickColour = (c: string) => {
    setColour(c);
    const nextStock = p.stock[c] ?? {};
    if (free) {
      const first = Object.entries(nextStock).find(([, q]) => q > 0)?.[0] ?? null;
      setSize(first);
    } else if (size && !(nextStock[size] > 0)) {
      setSize(null);
    }
    setMissing(false);
  };

  const add = () => {
    if (!size) { setMissing(true); return; }
    if (addToBag(p, colour, size, 1)) onClose();
  };

  return (
    <Sheet title="Quick view" titleId={titleId} onClose={onClose}>
      <div className="qv-grid">
        <Photo photo={photo} alt={`${p.name} in ${colour.toLowerCase()}`} sizes="260px" />
        <div className="grid content-start gap-3">
          <div>
            {p.brand && <p className="card-brand">{p.brand}</p>}
            <h3 style={{ fontSize: 22, marginTop: 4 }}>{p.name}</h3>
            {p.rating && (
              <p className="card-rate" style={{ marginTop: 4 }}>
                <b>{p.rating.toFixed(1)} ★</b> · {p.reviewCount ?? 0} DEMO reviews
              </p>
            )}
          </div>
          <Price product={p} />
          {p.description && <p className="note">{p.description}</p>}
          <fieldset className="pick" style={{ paddingBlock: 12 }}>
            <legend>Colour: <b>{colour}</b></legend>
            <div className="swatches">
              {p.colours.map((c) => (
                <label key={c} className="swatch">
                  <input type="radio" name={`${titleId}-colour`} value={c} checked={c === colour} onChange={() => pickColour(c)} />
                  <span><Dot colour={c} />{c}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="pick" style={{ paddingBlock: 12 }}>
            <div className="pick-row"><span>Size{size ? `: ${size}` : ""}</span><span className="note">SKU: {sku}</span></div>
            <Sizes stock={stock} chosen={size} onPick={(s) => { setSize(s); setMissing(false); }} />
            <div className="stock note">
              {size ? (avail > 0 ? `${avail} in stock` : "Sold out") : <LowStock stock={stock} />}
            </div>
            {missing && <p className="error" role="alert"><Icon name="circle-alert" />Choose a size first</p>}
          </div>
          <div className="cta-row" style={{ marginTop: 4 }}>
            <button type="button" className="btn btn-add" disabled={!inStock || (size !== null && avail <= 0)} onClick={add}>
              {inStock ? "Add to Bag" : "Sold out"}
            </button>
            <Link className="btn btn-line" href={`/product/${p.slug}`} onClick={onClose}>
              Full details
            </Link>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
