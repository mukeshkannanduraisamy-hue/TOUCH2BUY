"use client";

import { useId } from "react";
import { inStockIn } from "@/lib/format";
import type { Product } from "@/lib/types";
import { Dot } from "./bits";

/** Small colour choice. Tap, click or use the arrow keys; sold-out colours are clearly marked. */
export function ColourDots({ product: p, colour, onPick }: { product: Product; colour: string; onPick: (colour: string) => void }) {
  const name = useId();
  if (p.colours.length === 1) return <p className="dots dots-one"><span className="sr">Colour: </span><Dot colour={colour} />{colour}{!inStockIn(p, colour) && " (sold out)"}</p>;
  return (
    <div className="dots" role="radiogroup" aria-label={`Colour of ${p.name}`}>
      {p.colours.map((c) => {
        const out = !inStockIn(p, c);
        return (
          <label key={c} className={out ? "is-out" : undefined} title={out ? `${c} (sold out)` : c} data-colour={c}>
            <input type="radio" name={name} value={c} checked={c === colour} onChange={() => onPick(c)} /><Dot colour={c} /><span className="sr">{c}{out ? " (sold out)" : ""}</span>
          </label>
        );
      })}
    </div>
  );
}
