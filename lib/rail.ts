import { inr, inStockIn, productHref } from "./format.ts";
import { pictureOf } from "./pictures.ts";
import type { Product, ProductPhoto } from "./types.ts";

/* The sarees on the festival banner: one photo after another, each a narrow strip until it is chosen. */
const MOST = 7;
export type Hanging = { key: string; name: string; href: string; label: string; price: string; photo: ProductPhoto };

/** Sarees that can be bought now and have a photo. Every saree in its first colour before any of them in its second, so that neighbours differ. */
export function sareeRail(products: Product[]): Hanging[] {
  const all = products.filter((p) => p.category === "Sarees").flatMap((p) => p.colours.map((colour, turn) => ({ p, colour, turn, photo: pictureOf(p, colour) })));
  return all.flatMap(({ p, colour, turn, photo }) => (photo && inStockIn(p, colour) ? [{ p, colour, turn, photo }] : [])).sort((a, b) => a.turn - b.turn).slice(0, MOST)
    .map(({ p, colour, photo }) => ({ key: `${p.id}-${colour.toLowerCase()}`, name: p.name, href: productHref(p, colour), label: `${p.name}, ${colour.toLowerCase()}, ${inr(p.price)}`, price: inr(p.price), photo }));
}
