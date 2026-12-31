"use client";

import { lowStockText } from "@/lib/format";
import type { SizeStock } from "@/lib/types";

/** `mine` is the shopper’s own size from the size guide, when it is known and applies to this piece. */
export function Sizes({ stock, chosen, mine, onPick }: { stock: SizeStock; chosen?: string | null; mine?: string | null; onPick: (size: string) => void }) {
  return (
    <div className="sizes">
      {Object.entries(stock).map(([size, left]) => (
        <button key={size} type="button" className={size === mine ? "size is-mine" : "size"} data-size={size} disabled={left === 0} aria-pressed={size === chosen} onClick={() => onPick(size)}>
          {size}{size === mine && <span className="sr"> your size</span>}{left === 0 && <span className="sr"> sold out</span>}
        </button>
      ))}
    </div>
  );
}

export function LowStock({ stock }: { stock: SizeStock }) {
  const text = lowStockText(stock);
  return text ? <p className="note">{text}</p> : null;
}
