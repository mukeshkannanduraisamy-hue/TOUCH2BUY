"use client";

import Link from "next/link";
import { useState } from "react";
import { cardLabel, inStockIn, leadColour, productHref, totalStock } from "@/lib/format";
import { picturesOf } from "@/lib/pictures";
import type { Product } from "@/lib/types";
import { Photo, Price } from "./bits";
import { ColourDots } from "./ColourDots";
import { Icon } from "./Icon";
import { AddButton, QuickAdd } from "./QuickAdd";
import { WishButton } from "./WishButton";

/** The colour chosen on the card changes its pictures, what "Add" adds, and the colour the product page opens in. */
export function ProductCard({ product: p, big, sizes = "(min-width: 1024px) 25vw, 50vw" }: { product: Product; big?: boolean; sizes?: string }) {
  const [picked, setPicked] = useState<string | null>(null);
  const colour = picked && p.colours.includes(picked) ? picked : leadColour(p);
  const canBuy = inStockIn(p, colour);
  const label = !canBuy && totalStock(p) > 0 ? `Sold out in ${colour.toLowerCase()}` : cardLabel(p);
  const shade = colour.toLowerCase();
  const [front, back] = picturesOf(p, colour);
  const fresh = picked ? "is-new" : "";
  return (
    <article className={big ? "card card-big" : "card"} data-id={p.id}>
      <div className="card-media">
        <Photo key={`${colour}-front`} label="Photo: front" alt={`${p.name} in ${shade}, front view`} photo={front} sizes={sizes} className={fresh} />
        {(back || !front) && <Photo key={`${colour}-back`} label="Photo: back" alt={`${p.name} in ${shade}, back view`} photo={back} sizes={sizes} className="photo-alt" />}
        {label && <span className="flag">{label}</span>}
        <WishButton id={p.id} name={p.name} />
        {canBuy && !big && <AddButton product={p} colour={colour} />}
      </div>
      <div className="card-text">
        <h3><Link href={productHref(p, colour)}>{p.name}</Link></h3>
        <div className="card-price"><Price product={p} />{p.rating && <p className="card-rate"><Icon name="star" full /><span className="sr">Rated </span>{p.rating.average}<span className="sr"> out of 5, from {p.rating.total} sample reviews</span></p>}</div>
        <ColourDots product={p} colour={colour} onPick={setPicked} />
        {big && canBuy && <p className="card-sizes">In stock: {Object.keys(p.stock[colour]).filter((s) => p.stock[colour][s] > 0).join(", ")}</p>}
        {big && canBuy && <QuickAdd product={p} colour={colour} className="btn btn-line">Choose size</QuickAdd>}
      </div>
    </article>
  );
}
