import { SHOTS, VIEWS } from "./sample-photos.ts";
import type { Product, ProductPhoto } from "./types.ts";

/* Which pictures a product shows: its own photos in that colour when it has some, otherwise, for a sample product, the pictures that stand in for it,
   otherwise none, and a plain labelled box takes their place. What stands in is a stock photo, or for some products a picture made with AI. Neither is ever presented as a photo of the product. */

type Pictured = Pick<Product, "id" | "name" | "photos" | "sample">;

/** The sample products, and the colours, that have a picture made with AI in public/sample-photos. */
const MADE: Record<string, string[]> = {
  p01: ["Indigo", "Rust", "Sage"], p02: ["White", "Indigo", "Mustard", "Black"], p03: ["Ivory", "Rose"], p04: ["Sage", "White"], p05: ["Maroon", "Mustard", "Teal"], p06: ["Rust", "Black"],
  p07: ["Teal", "Ivory"], p08: ["Indigo", "Maroon"], p09: ["Beige", "Sage"], p12: ["Ivory", "Maroon"], p14: ["Olive", "Ivory"], p15: ["Rust", "Indigo"], p20: ["Sage", "Beige"],
  p23: ["Mustard", "White", "Maroon"], p25: ["Indigo", "Mustard"], p27: ["Maroon", "Teal", "Black"], p29: ["Rose", "Sage", "Ivory"], p31: ["Black"],
};
export const isMade = (photo?: ProductPhoto) => Boolean(photo?.src.startsWith("/sample-photos/"));
export const isStock = (photo?: ProductPhoto) => Boolean(photo?.src.startsWith("/images/"));
/** What to say beside one. */
export const STOCK_NOTE = "Stock photos from Pexels, standing in for the product.";

export function picturesOf(p: Pictured, colour: string): ProductPhoto[] {
  const own = p.photos?.filter((x) => !x.colour || x.colour === colour);
  if (own?.length) return own;
  if (!p.sample?.includes(colour)) return [];
  const shade = colour.toLowerCase(), [file, colours] = SHOTS[p.id] ?? [];
  if (colours) return (colours[colour] ?? []).map((view) => ({ src: `/images/products/${p.id}-${file}-${shade}${view && `-${view}`}.webp`, alt: `${p.name} in ${shade}${view && `, ${VIEWS[view]}`}. Stock photo` }));
  if (!MADE[p.id]?.includes(colour)) return [];
  return [["", "worn, front"], ["-close", "close-up"], ["-low", "lower part, close-up"]].map(([part, view]) => ({ src: `/sample-photos/${p.id}-${shade}${part}.webp`, alt: `${p.name} in ${shade}, ${view}. Sample picture made with AI` }));
}
export const pictureOf = (p: Pictured, colour: string): ProductPhoto | undefined => picturesOf(p, colour)[0];

/** A styled sample picture, its shape, and where each piece is in it, in percent across and down. */
export type Scene = { photo: ProductPhoto; ratio: number; spots: { id: string; colour: string; x: number; y: number }[] };
export const BLOCK_PRINT: Scene = {
  photo: { src: "/sample-photos/block-print.webp", alt: "A folded indigo shirt and trousers, a rust wrap dress and a long rust dupatta, laid flat beside two carved printing blocks. Sample picture made with AI" },
  ratio: 1024 / 768,
  spots: [{ id: "p25", colour: "Indigo", x: 27, y: 48 }, { id: "p15", colour: "Rust", x: 52, y: 40 }],
};
