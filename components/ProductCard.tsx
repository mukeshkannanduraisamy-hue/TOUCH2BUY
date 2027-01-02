"use client";

import Link from "next/link";
import { useState, ViewTransition } from "react";
import { useAfterLoad } from "@/lib/after-load";
import { cardLabel, inStockIn, leadColour, productHref, reviewCount, totalStock } from "@/lib/format";
import { tilt, untilt } from "@/lib/motion";
import { pictureOf, picturesOf } from "@/lib/pictures";
import type { Product } from "@/lib/types";
import { Photo, Price } from "./bits";
import { ColourDots } from "./ColourDots";
import { Icon } from "./Icon";
import { PeekButton } from "./Peek";
import { AddButton, QuickAdd } from "./QuickAdd";
import { WishButton } from "./WishButton";

/** The colour chosen on the card changes its pictures, what "Add" adds, and the colour the product page opens in.
    The photo is the front of a box with sides in the colour of the garment. With a mouse the box turns towards the pointer, and the front turns on
    to the second picture. On a touch screen it follows the page, and a swipe turns it from picture to picture. All of that is in styles/card.css.
    `first`: the colour it opens in, when that is not the first one in stock. `eager`: it is on the screen when the page opens. */
export function ProductCard({ product: p, big, first, eager, sizes = "(min-width: 1024px) 25vw, 50vw" }: { product: Product; big?: boolean; first?: string; eager?: boolean; sizes?: string }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [at, setAt] = useState(0);
  /* The third picture is fetched once someone has swiped to the second */
  const [far, setFar] = useState(0);
  /* Only the card that was opened hands its photo to the next page. The same piece can be on one page twice. It faces the front for that, until someone points at it again. */
  const [opened, setOpened] = useState(false);
  const colour = [picked, first].find((c) => c && p.colours.includes(c)) ?? p.colours.find((c) => inStockIn(p, c) && pictureOf(p, c)) ?? leadColour(p);
  const canBuy = inStockIn(p, colour);
  const label = !canBuy && totalStock(p) > 0 ? `Sold out in ${colour.toLowerCase()}` : cardLabel(p);
  const shade = colour.toLowerCase();
  const [front, ...others] = picturesOf(p, colour);
  const more = front ? others.slice(0, 2) : [undefined];
  const rest = useAfterLoad();
  return (
    <article className={`card${big ? " card-big" : ""}${opened ? " is-opened" : ""}`} data-id={p.id} onPointerEnter={() => setOpened(false)} onPointerMove={tilt} onPointerLeave={untilt}>
      <div className="card-media">
        <div className="card-tilt">
          <i className={`card-box dot-${shade}`} aria-hidden="true" />
          {/* Its pictures are made ready to turn when a finger comes down on it, and not before: a long page has many cards.
              On a touch screen this row lies above the link of the card, so it can be swiped. A tap still opens the product. */}
          <div className={front && more.length > 0 ? "card-pics has-more" : "card-pics"} onPointerDown={(e) => e.currentTarget.classList.add("is-held")} onScroll={(e) => { const row = e.currentTarget, now = Math.round(row.scrollLeft / row.clientWidth); setAt(now); if (now > far) setFar(now); }} onClick={(e) => e.currentTarget.closest(".card")?.querySelector<HTMLElement>("h3 a")?.click()}>
            <ViewTransition name={opened ? `photo-${p.id}` : undefined} share="morph" default="none">
              <Photo key={`${colour}-front`} label="Photo: front" alt={`${p.name} in ${shade}, front view`} photo={front} sizes={sizes} eager={eager} className={picked ? "is-new" : ""} />
            </ViewTransition>
            {more.map((photo, i) => { const place = i ? "photo-alt photo-more" : "photo-alt"; return photo && (!rest || i > far) ? <div key={`${colour}-${i}`} className={`photo ${place}`} /> : <Photo key={`${colour}-${i}`} label="Photo: back" alt="" photo={photo} sizes={sizes} className={place} />; })}
          </div>
          {front && more.length > 0 && <p className="card-at" aria-hidden="true">{[front, ...more].map((_, i) => <i key={i} className={i === at ? "is-on" : undefined} />)}</p>}
          {label && <span className="flag">{label}</span>}
          <PeekButton product={p} colour={colour} />
          {canBuy && !big && <AddButton product={p} colour={colour} />}
        </div>
      </div>
      <div className="card-text">
        <h3><Link href={productHref(p, colour)} onClick={() => setOpened(true)}>{p.name}</Link></h3>
        <WishButton id={p.id} name={p.name} />
        <div className="card-price"><Price product={p} />{p.rating && <p className="card-rate"><Icon name="star" full /><span className="sr">Rated </span>{p.rating.average}<span className="sr"> out of 5, from {reviewCount(p.rating)}</span></p>}</div>
        <ColourDots product={p} colour={colour} onPick={setPicked} />
        {big && canBuy && <p className="card-sizes">In stock: {Object.keys(p.stock[colour]).filter((s) => p.stock[colour][s] > 0).join(", ")}</p>}
        {big && canBuy && <QuickAdd product={p} colour={colour} className="btn btn-line">Choose size</QuickAdd>}
      </div>
    </article>
  );
}
