"use client";

import { lowStockText } from "@/lib/format";
import type { SizeStock } from "@/lib/types";

export function Sizes({ stock, chosen, onPick }: { stock: SizeStock; chosen?: string | null; onPick: (size: string) => void }) {
  return (
    <div className="sizes">
      {Object.entries(stock).map(([size, left]) => (
        <button key={size} type="button" className="size" data-size={size} disabled={left === 0} aria-pressed={size === chosen} onClick={() => onPick(size)}>
          {size}{left === 0 && <span className="sr"> sold out</span>}
        </button>
      ))}
    </div>
  );
}

export function LowStock({ stock }: { stock: SizeStock }) {
  const text = lowStockText(stock);
  return text ? <p className="note">{text}</p> : null;
}
