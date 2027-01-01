import type { Product, ProductPhoto } from "./types.ts";

/* Which pictures a product shows: its real photos in that colour when it has some, otherwise its verified stock photos (Pexels),
   otherwise its AI sample pictures, otherwise none (a plain labelled box takes their place — never a cartoon drawing on cards or PDPs).
   Flat garment drawings remain only inside /outfit via flatPictureOf. */

type Pictured = Pick<Product, "id" | "name" | "category" | "photos" | "drawn">;

/** The sample products, and the colours, that have a picture made with AI in public/sample-photos. */
const MADE: Record<string, string[]> = {
  p01: ["Indigo", "Rust", "Sage"], p02: ["White", "Indigo", "Mustard", "Black"], p03: ["Ivory", "Rose"], p04: ["Sage", "White"], p05: ["Maroon", "Mustard", "Teal"], p06: ["Rust", "Black"],
  p07: ["Teal", "Ivory"], p08: ["Indigo", "Maroon"], p09: ["Beige", "Sage"], p12: ["Ivory", "Maroon"], p14: ["Olive", "Ivory"], p15: ["Rust", "Indigo"], p20: ["Sage", "Beige"],
  p23: ["Mustard", "White", "Maroon"], p25: ["Indigo", "Mustard"], p27: ["Maroon", "Teal", "Black"], p29: ["Rose", "Sage", "Ivory"], p31: ["Black"],
};

/** Verified, commercially licensed Pexels stock photographs stored locally in public/sample-photos/ (representative sample imagery). */
const STOCK: Record<string, Record<string, string[]>> = {
  p10: { "Teal": ["stock-p10-teal.webp", "stock-p10-teal-2.webp"], "Rose": ["stock-p10-rose.webp", "stock-p10-rose-2.webp"] },
  p11: { "Indigo": ["stock-p11-indigo.webp", "stock-p11-indigo-2.webp"], "Maroon": ["stock-p11-maroon.webp"] },
  p13: { "Black": ["stock-p13-black.webp"], "White": ["stock-p13-white.webp", "stock-p13-white-2.webp"] },
  p16: { "Black": ["stock-p16-black.webp", "stock-p16-black-2.webp"], "Maroon": ["stock-p16-maroon.webp", "stock-p16-maroon-2.webp"] },
  p17: { "White": ["stock-p17-white.webp", "stock-p17-white-2.webp", "stock-p17-white-3.webp"], "Black": ["stock-p17-black.webp"] },
  p18: { "Black": ["stock-p18-black.webp", "stock-p18-black-2.webp"], "Ivory": ["stock-p18-ivory.webp"], "Olive": ["stock-p18-olive.webp"], "Rose": ["stock-p18-rose.webp"] },
  p19: { "White": ["stock-p19-white.webp", "stock-p19-white-2.webp"] },
  p21: { "Ivory": ["stock-p21-ivory.webp"], "Black": ["stock-p21-black.webp", "stock-p21-black-2.webp"], "Olive": ["stock-p21-olive.webp"] },
  p22: { "Black": ["stock-p22-black.webp"], "Beige": ["stock-p22-beige.webp", "stock-p22-beige-2.webp"] },
  p24: { "Beige": ["stock-p24-beige.webp"], "White": ["stock-p24-white.webp"] },
  p26: { "Ivory": ["stock-p26-ivory.webp"] },
  p28: { "Mustard": ["stock-p28-mustard.webp"], "Rose": ["stock-p28-rose.webp", "stock-p28-rose-2.webp", "stock-p28-rose-3.webp"] },
  p30: { "Rust": ["stock-p30-rust.webp", "stock-p30-rust-2.webp"], "Indigo": ["stock-p30-indigo.webp"] },
  p32: { "Maroon": ["stock-p32-maroon.webp", "stock-p32-maroon-2.webp", "stock-p32-maroon-3.webp"] },
  p33: { "White": ["stock-p33-white.webp", "stock-p33-white-2.webp", "stock-p33-white-3.webp"], "Indigo": ["stock-p33-indigo.webp"] },
  p34: { "Maroon": ["stock-p34-maroon.webp", "stock-p34-maroon-2.webp", "stock-p34-maroon-3.webp"], "Mustard": ["stock-p34-mustard.webp", "stock-p34-mustard-2.webp"] },
  p35: { "Indigo": ["stock-p35-indigo.webp", "stock-p35-indigo-2.webp"], "Rust": ["stock-p35-rust.webp"] },
  p36: { "Sage": ["stock-p36-sage.webp"], "White": ["stock-p36-white.webp", "stock-p36-white-2.webp"], "Beige": ["stock-p36-beige.webp", "stock-p36-beige-2.webp"] },
  p37: { "Black": ["stock-p37-black.webp", "stock-p37-black-2.webp"] },
  p38: { "Beige": ["stock-p38-beige.webp", "stock-p38-beige-2.webp"], "Black": ["stock-p38-black.webp"] },
  p39: { "Mustard": ["stock-p39-mustard.webp"], "Teal": ["stock-p39-teal.webp"] },
  p40: { "Rose": ["stock-p40-rose.webp", "stock-p40-rose-2.webp"] },
  p41: { "Rust": ["stock-p41-rust.webp"], "Sage": ["stock-p41-sage.webp"] },
  p42: { "Mustard": ["stock-p42-mustard.webp"], "White": ["stock-p42-white.webp"] },
  p43: { "Teal": ["stock-p43-teal.webp", "stock-p43-teal-2.webp"], "Maroon": ["stock-p43-maroon.webp"], "Ivory": ["stock-p43-ivory.webp"] },
  p44: { "Indigo": ["stock-p44-indigo.webp"], "Rust": ["stock-p44-rust.webp"] },
  p45: { "Maroon": ["stock-p45-maroon.webp", "stock-p45-maroon-2.webp"], "Mustard": ["stock-p45-mustard.webp"] },
};

export const isStock = (photo?: ProductPhoto) => Boolean(photo?.src.startsWith("/sample-photos/stock-"));
export const isMade = (photo?: ProductPhoto) => Boolean(photo?.src.startsWith("/sample-photos/") && !isStock(photo));
export const isDrawing = (photo?: ProductPhoto) => Boolean(photo?.src.startsWith("/samples/"));

const NECK: Record<string, string> = { Sarees: "blouse and drape", Lehengas: "blouse", Trousers: "waistband", "Men’s trousers": "waistband", "Co-ord sets": "neckline", Dupattas: "top edge", Jewellery: "top", Bags: "handles" };
const EDGE: Record<string, string> = { Sarees: "border at the hem", Lehengas: "border at the hem", Dupattas: "end border", Tops: "side and sleeve", "Men’s shirts": "side and sleeve", "Men’s T-shirts": "side and sleeve", "Co-ord sets": "trousers", Jewellery: "beads", Bags: "lower edge" };

/** The flat technical drawings of a sample product, kept for /outfit layering only. Empty for real products. */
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
  if (!p.drawn?.includes(colour)) return [];
  const shade = colour.toLowerCase();
  const stock = STOCK[p.id]?.[colour];
  if (stock?.length) {
    return stock.map((file, i) => ({
      src: `/sample-photos/${file}`,
      alt: `${p.name} in ${shade}, view ${i + 1}. Sample stock photo (representative only)`,
    }));
  }
  if (MADE[p.id]?.includes(colour)) {
    return [["", "worn, front"], ["-close", "close-up"], ["-low", "lower part, close-up"]].map(([file, view]) => ({
      src: `/sample-photos/${p.id}-${shade}${file}.webp`,
      alt: `${p.name} in ${shade}, ${view}. Sample picture made with AI`,
    }));
  }
  /* Missing secondary colours honestly show a clean neutral placeholder instead of cartoon drawings. */
  return [];
}
export const pictureOf = (p: Pictured, colour: string): ProductPhoto | undefined => picturesOf(p, colour)[0];

/** The piece on its own, for the outfit builder, where pieces are laid together. Sample photos show full outfits, so flat diagrams remain here. */
export const flatPictureOf = (p: Pictured, colour: string): ProductPhoto | undefined => { const photo = pictureOf(p, colour); return isMade(photo) || isStock(photo) ? drawingsOf(p, colour)[0] : photo; };

/** A styled sample picture, its shape, and where each piece is in it, in percent across and down. */
export type Scene = { photo: ProductPhoto; ratio: number; spots: { id: string; colour: string; x: number; y: number }[] };
export const BLOCK_PRINT: Scene = {
  photo: { src: "/sample-photos/block-print.webp", alt: "A folded indigo shirt and trousers, a rust wrap dress and a long rust dupatta, laid flat beside two carved printing blocks. Sample picture made with AI" },
  ratio: 1024 / 768,
  spots: [{ id: "p25", colour: "Indigo", x: 27, y: 48 }, { id: "p15", colour: "Rust", x: 52, y: 40 }, { id: "p30", colour: "Rust", x: 70, y: 66 }],
};
