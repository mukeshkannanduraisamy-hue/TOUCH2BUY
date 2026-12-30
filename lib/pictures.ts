import type { Product, ProductPhoto } from "./types.ts";

/* Which pictures a product shows: its real photos when it has some, otherwise its sample drawings
   (made by scripts/draw-samples.ts), otherwise none, and a plain labelled box takes their place. */

type Pictured = Pick<Product, "id" | "name" | "category" | "photos" | "drawn">;

const NECK: Record<string, string> = { Sarees: "blouse and drape", Lehengas: "blouse", Trousers: "waistband", "Co-ord sets": "neckline", Dupattas: "top edge" };
const EDGE: Record<string, string> = { Sarees: "border at the hem", Lehengas: "border at the hem", Dupattas: "end border", Tops: "side and sleeve", "Co-ord sets": "trousers" };

export function picturesOf(p: Pictured, colour: string): ProductPhoto[] {
  if (p.photos?.length) return p.photos;
  if (!p.drawn) return [];
  const shade = colour.toLowerCase();
  const views = [["front", "front"], ["back", "back"], ["neck", NECK[p.category] ?? "neckline"], ["edge", EDGE[p.category] ?? "hem"], ["fabric", "fabric close-up"]];
  return views.map(([file, view]) => ({ src: `/samples/${p.id}-${shade}-${file}.svg`, alt: `${p.name} in ${shade}, ${view}. Sample drawing` }));
}
export const pictureOf = (p: Pictured, colour: string): ProductPhoto | undefined => picturesOf(p, colour)[0];

/** Pictures that are not of one product. */
export const BANNER: ProductPhoto = { src: "/samples/banner.svg", alt: "Nine silk and cotton sarees hanging from a rail at different lengths, their woven end pieces showing. Sample drawing" };
export const BLOCK_PRINT: ProductPhoto = { src: "/samples/block-print.svg", alt: "An indigo shirt and trousers, a rust wrap dress and a folded rust dupatta, laid flat beside two wooden printing blocks. Sample drawing" };
