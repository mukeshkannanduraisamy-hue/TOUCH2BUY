"use client";

import { lowStockText } from "@/lib/format";
import type { Product } from "@/lib/types";

export function Sizes({ product, chosen, onPick }: { product: Pick<Product, "sizes">; chosen?: string | null; onPick: (size: string) => void }) {
  return (
    <div className="sizes">
      {Object.entries(product.sizes).map(([size, stock]) => (
        <button key={size} type="button" className="size" data-size={size} disabled={stock === 0} aria-pressed={size === chosen} onClick={() => onPick(size)}>
          {size}{stock === 0 && <span className="sr"> sold out</span>}
        </button>
      ))}
    </div>
  );
}

export function LowStock({ product }: { product: Pick<Product, "sizes"> }) {
  const text = lowStockText(product);
  return text ? <p className="note">{text}</p> : null;
}
