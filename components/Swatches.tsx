"use client";

import { useId } from "react";
import { pictureOf } from "@/lib/pictures";
import type { Product } from "@/lib/types";
import { Dot, Photo } from "./bits";

/** Colour choice with a small picture of each colour. */
export function Swatches({ product: p, colour, onPick }: { product: Product; colour: string; onPick: (colour: string) => void }) {
  const name = useId();
  return (
    <div className="swatches" role="radiogroup" aria-label="Colour">
      {p.colours.map((c) => {
        const photo = pictureOf(p, c);
        return (
          <label key={c} className={photo ? "swatch swatch-photo" : "swatch"}>
            <input type="radio" name={name} value={c} checked={c === colour} onChange={() => onPick(c)} />
            <span>{photo && <Photo alt="" photo={{ ...photo, alt: "" }} sizes="72px" />}<b>{!photo && <Dot colour={c} />}{c}</b></span>
          </label>
        );
      })}
    </div>
  );
}
