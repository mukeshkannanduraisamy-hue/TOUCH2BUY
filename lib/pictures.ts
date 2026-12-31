import type { Product, ProductPhoto } from "./types.ts";

/* Which pictures a product shows: its real photos in that colour when it has some, otherwise its sample pictures, otherwise
   none, and a plain labelled box takes their place. Sample pictures are drawings (made by scripts/draw-samples.ts), or for
   some products pictures made with AI. Neither is ever presented as a photo of the product. */

type Pictured = Pick<Product, "id" | "name" | "category" | "photos" | "drawn">;

/** The sample products, and the colours, that have a picture made with AI in public/sample-photos. */
const MADE: Record<string, string[]> = {
  p01: ["Indigo", "Rust", "Sage"], p02: ["White", "Indigo", "Mustard", "Black"], p03: ["Ivory", "Rose"], p04: ["Sage", "White"], p05: ["Maroon", "Mustard", "Teal"], p06: ["Rust", "Black"],
  p07: ["Teal", "Ivory"], p08: ["Indigo", "Maroon"], p09: ["Beige", "Sage"], p12: ["Ivory", "Maroon"], p14: ["Olive", "Ivory"], p15: ["Rust", "Indigo"], p20: ["Sage", "Beige"],
  p23: ["Mustard", "White", "Maroon"], p25: ["Indigo", "Mustard"], p27: ["Maroon", "Teal", "Black"], p29: ["Rose", "Sage", "Ivory"], p31: ["Black"],
};
export const isMade = (photo?: ProductPhoto) => Boolean(photo?.src.startsWith("/sample-photos/"));
export const isDrawing = (photo?: ProductPhoto) => Boolean(photo?.src.startsWith("/samples/"));

const NECK: Record<string, string> = { Sarees: "blouse and drape", Lehengas: "blouse", Trousers: "waistband", "Men’s trousers": "waistband", "Co-ord sets": "neckline", Dupattas: "top edge", Jewellery: "top", Bags: "handles" };
const EDGE: Record<string, string> = { Sarees: "border at the hem", Lehengas: "border at the hem", Dupattas: "end border", Tops: "side and sleeve", "Men’s shirts": "side and sleeve", "Men’s T-shirts": "side and sleeve", "Co-ord sets": "trousers", Jewellery: "beads", Bags: "lower edge" };

/** The drawings of a sample product. Empty for a real one. */
function drawingsOf(p: Pictured, colour: string): ProductPhoto[] {
  if (!p.drawn?.includes(colour)) return [];
  const shade = colour.toLowerCase();
  /* Earrings have no back worth drawing, and no cloth. */
  const views = p.category === "Jewellery" ? [["front", "front"], ["neck", NECK.Jewellery], ["edge", EDGE.Jewellery]]
    : [["front", "front"], ["back", "back"], ["neck", NECK[p.category] ?? "neckline"], ["edge", EDGE[p.category] ?? "hem"], ["fabric", "fabric close-up"]];
  return views.map(([file, view]) => ({ src: `/samples/${p.id}-${shade}-${file}.svg`, alt: `${p.name} in ${shade}, ${view}. Sample drawing` }));
}

export function picturesOf(p: Pictured, colour: string): ProductPhoto[] {
  const own = p.photos?.filter((x) => !x.colour || x.colour === colour);
  if (own?.length) return own;
  if (!p.drawn?.includes(colour) || !MADE[p.id]?.includes(colour)) return drawingsOf(p, colour);
  const shade = colour.toLowerCase();
  return [["", "worn, front"], ["-close", "close-up"], ["-low", "lower part, close-up"]].map(([file, view]) => ({ src: `/sample-photos/${p.id}-${shade}${file}.webp`, alt: `${p.name} in ${shade}, ${view}. Sample picture made with AI` }));
}
export const pictureOf = (p: Pictured, colour: string): ProductPhoto | undefined => picturesOf(p, colour)[0];

/** The piece on its own, for the outfit builder, where pieces are laid together. A sample is always its drawing there: its other picture shows a whole outfit. */
export const flatPictureOf = (p: Pictured, colour: string): ProductPhoto | undefined => { const photo = pictureOf(p, colour); return isMade(photo) ? drawingsOf(p, colour)[0] : photo; };

/** A styled sample picture, its shape, and where each piece is in it, in percent across and down. */
export type Scene = { photo: ProductPhoto; ratio: number; spots: { id: string; colour: string; x: number; y: number }[] };
export const BLOCK_PRINT: Scene = {
  photo: { src: "/sample-photos/block-print.webp", alt: "A folded indigo shirt and trousers, a rust wrap dress and a long rust dupatta, laid flat beside two carved printing blocks. Sample picture made with AI" },
  ratio: 1024 / 768,
  spots: [{ id: "p25", colour: "Indigo", x: 27, y: 48 }, { id: "p15", colour: "Rust", x: 52, y: 40 }, { id: "p30", colour: "Rust", x: 70, y: 66 }],
};
