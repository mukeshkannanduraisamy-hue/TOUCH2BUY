"use client";

import { useId } from "react";
import { pictureOf } from "@/lib/pictures";
import type { Product } from "@/lib/types";
import { Dot } from "./bits";

/** Small colour choice. Pointing at a colour is enough with a mouse; a tap or the arrow keys work too. */
export function ColourDots({ product: p, colour, onPick }: { product: Product; colour: string; onPick: (colour: string) => void }) {
  const name = useId();
  if (p.colours.length === 1) return <p className="dots dots-one"><span className="sr">Colour: </span><Dot colour={colour} />{colour}</p>;
  /* Fetch the other colours just before they are needed, so the change is instant. */
  const ready = () => p.colours.forEach((c) => { const photo = pictureOf(p, c); if (photo) new Image().src = photo.src; });
  return (
    <div className="dots" role="radiogroup" aria-label={`Colour of ${p.name}`} onPointerEnter={ready} onFocus={ready}>
      {p.colours.map((c) => (
        <label key={c} title={c} data-colour={c} onPointerEnter={(e) => { if (e.pointerType === "mouse" && c !== colour) onPick(c); }}>
          <input type="radio" name={name} value={c} checked={c === colour} onChange={() => onPick(c)} /><Dot colour={c} /><span className="sr">{c}</span>
        </label>
      ))}
    </div>
  );
}
