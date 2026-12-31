import { store } from "./config.ts";
import { inr, inStockIn, leadColour, productHref } from "./format.ts";
import { pictureOf } from "./pictures.ts";
import type { Product, ProductPhoto } from "./types.ts";

/* The first screen. It stands on one product: a sample saree cut out from its own sample pictures, one for each colour,
   in front of a wall made from the plaster wall of the rail picture. */
export const WALL: ProductPhoto = { src: "/sample-photos/hero-wall.webp", alt: "" };
const STAR = { id: "p05", colours: ["Maroon", "Mustard", "Teal"], words: ["Kanchipuram", "silk"] };

export type Look = { colour: string; photo: ProductPhoto; href: string };
export type HeroData = { words: string[]; line: string; name: string; price: string; looks: Look[] };

/** Only while that saree is still sold, and only in the colours that can be bought now. Sold out in all of them, it makes room for the newest piece. */
export function heroOf(products: Product[]): HeroData | null {
  const p = products.find((x) => x.id === STAR.id);
  const colours = STAR.colours.filter((c) => p?.colours.includes(c) && inStockIn(p, c) && p.drawn?.includes(c) && !p.photos?.length);
  if (!p || !colours.length) return null;
  return {
    words: STAR.words, name: p.name, price: inr(p.price),
    line: `Temple-border sarees for ${store.season}${colours.length > 1 ? `, in ${colours.slice(0, -1).join(", ").toLowerCase()} and ${colours.at(-1)!.toLowerCase()}` : ""}.`,
    looks: colours.map((colour) => ({ colour, href: productHref(p, colour), photo: { src: `/sample-photos/hero-saree-${colour.toLowerCase()}.webp`, alt: `${p.name} in ${colour.toLowerCase()}, worn. Sample picture made with AI` } })),
  };
}

/** For a shop with its own products: the newest piece that has a photo, or the first best seller. */
export function leadPiece(products: Product[]) {
  const order = [...products.filter((p) => p.newRank).sort((a, b) => a.newRank! - b.newRank!), ...products.filter((p) => p.bestRank).sort((a, b) => a.bestRank! - b.bestRank!), ...products];
  const p = order.find((x) => pictureOf(x, leadColour(x)));
  return p ? { product: p, photo: pictureOf(p, leadColour(p))!, href: productHref(p, leadColour(p)), fresh: products.some((x) => x.newRank) } : null;
}
