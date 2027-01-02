import { inr, productHref } from "./format.ts";
import type { Product, ProductPhoto } from "./types.ts";

/* The saree rail on the home page: one picture made with AI, and the saree each part of it leads to.
   `from` and `to` are where a saree hangs, in percent across the picture. `dot` is how far down its mark is. */
export const RAIL_PHOTO: ProductPhoto = { src: "/sample-photos/banner.webp", alt: "" };
const RAIL: [id: string, colour: string, tag: string, from: number, to: number, dot: number][] = [
  ["p05", "Maroon", "Kanchipuram silk", 40.5, 47.9, 40],
  ["p06", "Rust", "Chettinad checks", 47.9, 55.2, 60],
  ["p07", "Ivory", "Mangalagiri cotton", 55.2, 61.6, 34],
  ["p09", "Sage", "Linen, silver edge", 61.6, 67.4, 52],
  ["p05", "Teal", "Kanchipuram silk", 67.4, 73.8, 70],
  ["p05", "Mustard", "Kanchipuram silk", 73.8, 79, 46],
  ["p08", "Indigo", "Banarasi silk blend", 79, 84, 28],
];

export type Hanging = { key: string; tag: string; from: number; to: number; dot: number; href: string; label: string; price: string };

/** Only sarees that are still sold can be picked. */
export const sareeRail = (products: Product[]): Hanging[] => RAIL.flatMap(([id, colour, tag, from, to, dot]) => {
  const p = products.find((x) => x.id === id && x.sample && x.colours.includes(colour));
  const shade = colour.toLowerCase();
  return p ? [{ key: `${id}-${shade}`, tag, from, to, dot, href: productHref(p, colour), label: `${p.name}, ${shade}, ${inr(p.price)}`, price: inr(p.price) }] : [];
});
