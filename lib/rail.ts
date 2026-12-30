import { inr } from "./format.ts";
import type { Product } from "./types.ts";

/* The saree rail on the home page. Every saree on it is a product. scripts/draw-samples.ts draws them.
   Lengths are out of 640. On a desktop the first four are short, which leaves room for the heading under them. */
const RAIL: [id: string, colour: string, tag: string, desktop: number, phone: number][] = [
  ["p31", "Rose", "Sequinned georgette", 200, 430],
  ["p05", "Mustard", "Kanchipuram silk", 248, 560],
  ["p07", "Teal", "Mangalagiri cotton", 184, 470],
  ["p06", "Rust", "Chettinad checks", 230, 540],
  ["p08", "Indigo", "Banarasi silk blend", 330, 590],
  ["p07", "Ivory", "Mangalagiri cotton", 446, 450],
  ["p05", "Maroon", "Kanchipuram silk", 566, 570],
  ["p06", "Black", "Chettinad checks", 404, 500],
  ["p09", "Sage", "Linen, silver edge", 510, 540],
];

export type Hanging = { key: string; src: string; tag: string; long: number; longPhone: number; product?: { href: string; label: string; price: string } };

/** A saree that is no longer sold stays on the rail, but cannot be opened. */
export const sareeRail = (products: Product[]): Hanging[] => RAIL.map(([id, colour, tag, long, longPhone]) => {
  const p = products.find((x) => x.id === id && x.colours.includes(colour));
  const shade = colour.toLowerCase();
  return { key: `${id}-${shade}`, src: `/samples/hang-${id}-${shade}.svg`, tag, long, longPhone, product: p && { href: `/product/${p.slug}?colour=${shade}`, label: `${p.name}, ${shade}, ${inr(p.price)}`, price: inr(p.price) } };
});
