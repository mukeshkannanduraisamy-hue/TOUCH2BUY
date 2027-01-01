"use client";

import { useId } from "react";
import { inStockIn } from "@/lib/format";
import { pictureOf } from "@/lib/pictures";
import type { Product } from "@/lib/types";
import { Dot, Photo } from "./bits";

/** Colour choice with a small picture of each colour. Sold-out colours remain selectable so shoppers can check stock. */
export function Swatches({ product: p, colour, onPick }: { product: Product; colour: string; onPick: (colour: string) => void }) {
  const name = useId();
  return (
    <div className="swatches" role="radiogroup" aria-label="Colour">
      {p.colours.map((c) => {
        const photo = pictureOf(p, c);
        const out = !inStockIn(p, c);
        return (
          <label key={c} className={`${photo ? "swatch swatch-photo" : "swatch"}${out ? " is-out" : ""}`} title={out ? `${c} (sold out)` : c}>
            <input type="radio" name={name} value={c} checked={c === colour} onChange={() => onPick(c)} />
            <span>{photo && <Photo alt="" photo={photo} sizes="72px" />}{!photo && <Dot colour={c} />}<b>{c}{out && <span className="sr"> (sold out)</span>}</b></span>
          </label>
        );
      })}
    </div>
  );
}
