import { CATEGORIES } from "./config.ts";
import { inr, leadColour, slugify } from "./format.ts";
import { pictureOf } from "./pictures.ts";
import type { Product, ProductPhoto } from "./types.ts";

export type MenuItem = { name: string; href: string; count: number; from: string; photo?: ProductPhoto };

/* The piece that stands for each category, chosen so the row shows different colours. Any other product works too. */
const FACE: Record<string, [id: string, colour: string]> = {
  Kurtas: ["p01", "Indigo"], Sarees: ["p05", "Maroon"], Lehengas: ["p12", "Ivory"], Dresses: ["p13", "Rust"],
  Tops: ["p20", "Sage"], Trousers: ["p23", "Mustard"], "Co-ord sets": ["p26", "Olive"], Dupattas: ["p30", "Indigo"],
};

export const lowest = (list: Product[]) => inr(Math.min(...list.map((p) => p.price)));

/** Every category that has something in it. */
export function categoryMenu(products: Product[]): MenuItem[] {
  return CATEGORIES.flatMap((name) => {
    const list = products.filter((p) => p.category === name);
    if (!list.length) return [];
    const [id, colour] = FACE[name] ?? [];
    const face = list.find((p) => p.id === id && p.colours.includes(colour));
    const pick = face ?? list[0];
    return [{ name, href: `/shop?category=${slugify(name)}`, count: list.length, from: lowest(list), photo: pictureOf(pick, face ? colour : leadColour(pick)) }];
  });
}
