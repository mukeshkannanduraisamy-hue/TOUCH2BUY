import type { STAGES } from "./cloth-gl.ts";
import { store } from "./config.ts";
import { inr, inStockIn, leadColour, productHref } from "./format.ts";
import { pictureOf } from "./pictures.ts";
import type { Product, ProductPhoto } from "./types.ts";

/* The first screen. It stands on one product: a sample saree cut out from its own sample pictures, one for each colour. Behind it hangs satin in a colour
   of the brand that sets the saree off. The satin is drawn by lib/cloth-gl.ts, and the stills of it in public/brand are what shows until it moves. */
export type Stage = (typeof STAGES)[number];
export const stillOf = (stage: Stage) => `/brand/satin-${stage.toLowerCase()}.webp`;
/** Runs while the page is being read, just before the first screen. lib/stage.ts takes over from it. */
export const stageScript = (stage: Stage) => `document.documentElement.dataset.stage=${JSON.stringify(stage)}`;
const STAR: { id: string; looks: [colour: string, stage: Stage][]; words: string[] } = { id: "p05", looks: [["Mustard", "Rani"], ["Teal", "Marigold"], ["Maroon", "Blush"]], words: ["Six yards", "of silk"] };

export type Look = { colour: string; stage: Stage; photo: ProductPhoto; href: string };
export type HeroData = { words: string[]; line: string; name: string; price: string; looks: Look[] };

/** Only while that saree is still sold, and only in the colours that can be bought now. Sold out in all of them, it makes room for the newest piece. */
export function heroOf(products: Product[]): HeroData | null {
  const p = products.find((x) => x.id === STAR.id);
  const looks = STAR.looks.filter(([c]) => p?.colours.includes(c) && inStockIn(p, c) && p.sample?.includes(c) && !p.photos?.length);
  if (!p || !looks.length) return null;
  return {
    words: STAR.words, name: p.name, price: inr(p.price),
    line: `Kanchipuram sarees with a temple border, for ${store.season}.`,
    looks: looks.map(([colour, stage]) => ({ colour, stage, href: productHref(p, colour), photo: { src: `/sample-photos/hero-saree-${colour.toLowerCase()}.webp`, alt: `${p.name} in ${colour.toLowerCase()}, worn. Sample picture made with AI` } })),
  };
}

/** For a shop with its own products: the newest piece that has a photo, or the first best seller. */
export function leadPiece(products: Product[]) {
  const order = [...products.filter((p) => p.newRank).sort((a, b) => a.newRank! - b.newRank!), ...products.filter((p) => p.bestRank).sort((a, b) => a.bestRank! - b.bestRank!), ...products];
  const p = order.find((x) => pictureOf(x, leadColour(x)));
  return p ? { product: p, photo: pictureOf(p, leadColour(p))!, href: productHref(p, leadColour(p)), fresh: products.some((x) => x.newRank) } : null;
}
