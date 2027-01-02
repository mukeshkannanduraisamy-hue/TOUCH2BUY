"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useMySize } from "@/lib/device-store";
import { inr, inStockIn, isFreeSize, leadColour, plural, productHref, slugify } from "@/lib/format";
import { choiceText, type Slot, type SlotKey } from "@/lib/outfit";
import { pictureOf } from "@/lib/pictures";
import type { Product } from "@/lib/types";
import { Photo, Price } from "./bits";
import { ColourDots } from "./ColourDots";
import { Icon } from "./Icon";
import { SizeGuideButton } from "./SizeGuide";
import { useStore } from "./StoreProvider";

type Picks = Record<SlotKey, string | null>;

/* The outfit shown to someone who has not chosen anything yet. If a piece is gone, the first one in its row takes its place. */
const FIRST: Record<SlotKey, string> = { top: "straight-cotton-kurta-with-side-pockets.indigo", bottom: "wide-leg-cotton-trousers.ivory", dupatta: "embroidered-phulkari-dupatta.indigo" };

/** Three rows of pictures that swipe on their own: a top over its trousers, and a dupatta beside them. */
export function OutfitBuilder({ slots }: { slots: Slot[] }) {
  const asked = useSearchParams();
  const { addAll } = useStore();
  const mine = useMySize("Tops");
  const all = slots.flatMap((s) => s.products);

  /* The address can name each piece, for example ?top=rib-knit-top.black. Anything it gets wrong is ignored. */
  const [start] = useState(() => {
    const colours: Record<string, string> = {};
    const named = slots.some(({ key }) => asked.has(key));
    const picks = Object.fromEntries(slots.map(({ key, optional, products }) => {
      const [slug, shade] = (asked.get(key) ?? (named && optional ? "" : FIRST[key])).split(".");
      const p = products.find((x) => x.slug === slug);
      const colour = p?.colours.find((c) => slugify(c) === shade);
      if (p && colour) colours[p.id] = colour;
      return [key, p?.id ?? (optional ? null : products[0]?.id ?? null)];
    })) as Picks;
    return { picks, colours };
  });
  const [picks, setPicks] = useState<Picks>(start.picks);
  const [colours, setColours] = useState(start.colours);
  const [sizes, setSizes] = useState<Record<string, string>>({});
  const [missing, setMissing] = useState(false);
  const list = useRef<HTMLUListElement>(null);

  const colourOf = (p: Product) => colours[p.id] ?? leadColour(p);
  const sizeOf = (p: Product) => {
    const stock = p.stock[colourOf(p)];
    const size = isFreeSize(p) ? Object.keys(stock)[0] : sizes[p.id] ?? mine ?? "";
    return stock[size] ? size : "";
  };
  const chosen = slots.flatMap(({ key }) => all.find((p) => p.id === picks[key]) ?? []);
  const total = chosen.reduce((a, p) => a + p.price, 0);

  /* Keep the address up to date, so the outfit can be shared or saved. */
  const address = slots.flatMap(({ key }) => { const p = all.find((x) => x.id === picks[key]); return p ? [`${key}=${choiceText(p, colourOf(p))}`] : []; }).join("&");
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } history.replaceState(null, "", `/outfit?${address}`); }, [address]);

  const pick = (key: SlotKey, id: string | null) => { setPicks((was) => ({ ...was, [key]: id })); setMissing(false); };
  const shuffle = () => {
    const any = <T,>(from: T[]) => from[Math.floor(Math.random() * from.length)];
    const next = { ...picks }, shades = { ...colours };
    for (const { key, optional, products } of slots) {
      /* Always a different piece, so every press changes something. A row with one piece keeps it. */
      const others = [...(optional ? [null] : []), ...products].filter((x) => (x?.id ?? null) !== picks[key]);
      if (!others.length) continue;
      const p = any(others);
      next[key] = p?.id ?? null;
      if (p) shades[p.id] = any(p.colours.filter((c) => inStockIn(p, c)));
    }
    setPicks(next); setColours(shades); setMissing(false);
  };
  const add = () => {
    const without = chosen.find((p) => !sizeOf(p));
    if (without) { setMissing(true); list.current?.querySelector<HTMLElement>(`[data-piece="${without.id}"] select`)?.focus(); return; }
    addAll(chosen.map((product) => ({ product, colour: colourOf(product), size: sizeOf(product) })));
  };

  return (
    <div className="outfit">
      <div className="outfit-head"><h1>Build an outfit</h1><p>Swipe or use the arrows to change each piece.</p></div>
      <div className="board">
        {slots.map((slot) => <Reel key={slot.key} slot={slot} at={picks[slot.key]} colourOf={colourOf} onPick={(id) => pick(slot.key, id)} />)}
      </div>
      <button className="btn btn-line shuffle" type="button" onClick={shuffle}><Icon name="shuffle" />Shuffle</button>
      <div className="outfit-side">
        <ul ref={list}>
          {chosen.map((p) => (
            <li key={p.id} data-piece={p.id}>
              <div><h2><Link href={productHref(p, colourOf(p))}>{p.name}</Link></h2><Price product={p} /></div>
              <ColourDots product={p} colour={colourOf(p)} onPick={(c) => setColours((was) => ({ ...was, [p.id]: c }))} />
              {isFreeSize(p) ? <p className="note">{inStockIn(p, colourOf(p)) ? "Free size" : `Sold out in ${colourOf(p).toLowerCase()}`}</p> : (
                <label className="pick-size"><span className="sr">Size of {p.name}</span>
                  <select value={sizeOf(p)} aria-invalid={missing && !sizeOf(p)} onChange={(e) => { setSizes((was) => ({ ...was, [p.id]: e.target.value })); setMissing(false); }}>
                    <option value="" disabled>Size</option>
                    {Object.entries(p.stock[colourOf(p)]).map(([s, n]) => <option key={s} value={s} disabled={!n}>{s}{n ? "" : ", sold out"}</option>)}
                  </select></label>
              )}
            </li>
          ))}
        </ul>
        {missing && <p className="error" role="alert"><Icon name="circle-alert" />Choose a size for each piece first</p>}
        <SizeGuideButton icon departments={["Women"]} />
        <div className="outfit-total"><p aria-live="polite">{plural(chosen.length, "piece", "pieces")}, <b>{inr(total)}</b></p><p className="note">Inclusive of all taxes.{chosen.some((x) => x.sample) && " Sample prices."}</p></div>
        <button className="btn btn-full only-desktop-flex" type="button" onClick={add}>Add outfit to bag</button>
      </div>
      <div className="bottom-bar buy only-mobile"><p><b>{inr(total)}</b> <span className="note">{plural(chosen.length, "piece", "pieces")}</span></p><button className="btn" type="button" onClick={add}>Add outfit to bag</button></div>
    </div>
  );
}

function Reel({ slot, at, colourOf, onPick }: { slot: Slot; at: string | null; colourOf: (p: Product) => string; onPick: (id: string | null) => void }) {
  const row = useRef<HTMLDivElement>(null);
  const items: (Product | null)[] = slot.optional ? [null, ...slot.products] : slot.products;
  const index = Math.max(0, items.findIndex((p) => (p?.id ?? null) === at));
  const placed = useRef(false);
  const act = useRef<(i: number) => void>(undefined);
  useEffect(() => { act.current = (i) => { if (items[i] !== undefined && i !== index) onPick(items[i]?.id ?? null); }; });

  /* The chosen piece moves the row, and swiping the row chooses the piece once it has come to rest. */
  useEffect(() => {
    const el = row.current!;
    if (Math.round(el.scrollLeft / el.clientWidth) !== index) el.scrollTo({ left: index * el.clientWidth, behavior: placed.current && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant" });
    placed.current = true;
  }, [index]);
  useEffect(() => {
    const el = row.current!;
    let rest: ReturnType<typeof setTimeout>;
    const move = () => { clearTimeout(rest); rest = setTimeout(() => act.current?.(Math.round(el.scrollLeft / el.clientWidth)), 120); };
    el.addEventListener("scroll", move, { passive: true });
    return () => { clearTimeout(rest); el.removeEventListener("scroll", move); };
  }, []);

  const name = slot.label.toLowerCase();
  const go = (i: number) => onPick(items[(i + items.length) % items.length]?.id ?? null);
  return (
    <div className={`reel reel-${slot.key}`} role="group" aria-label={slot.label} data-slot={slot.key}>
      <div ref={row} className="reel-row">
        {items.map((p) => (
          <div key={p?.id ?? "none"} className="reel-item" aria-hidden={(p?.id ?? null) !== at}>
            {p ? <Photo alt={`${p.name} in ${colourOf(p).toLowerCase()}`} label={p.name} photo={pictureOf(p, colourOf(p))} sizes={slot.key === "top" ? "(min-width: 1024px) 42vw, 58vw" : "(min-width: 1024px) 21vw, 58vw"} /> : <div className="photo no-piece"><span>No {name}</span></div>}
          </div>
        ))}
      </div>
      {items.length > 1 && <>
        <button className="tap reel-move" type="button" data-reel="-1" aria-label={`Previous ${name}`} onClick={() => go(index - 1)}><b><Icon name="chevron-left" /></b></button>
        <button className="tap reel-move" type="button" data-reel="1" aria-label={`Next ${name}`} onClick={() => go(index + 1)}><b><Icon name="chevron-right" /></b></button>
      </>}
    </div>
  );
}
