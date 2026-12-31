import { CATEGORIES, OCCASIONS } from "./config.ts";
import { inr, leadColour, percentOff, slugify } from "./format.ts";
import { canBuild, slots } from "./outfit.ts";
import { pictureOf } from "./pictures.ts";
import type { Product, ProductPhoto } from "./types.ts";

export type MenuItem = { name: string; href: string; count: number; from: string; photo?: ProductPhoto };
/** What the header and footer lead to. Nothing in it opens an empty page. */
export type Menu = { categories: MenuItem[]; occasions: string[]; fabrics: string[]; outfits: boolean; sale: boolean };

/* The piece that stands for each category, chosen so the row shows different colours. Any other product works too. */
const FACE: Record<string, [id: string, colour: string]> = {
  Kurtas: ["p01", "Indigo"], Sarees: ["p05", "Maroon"], Lehengas: ["p12", "Ivory"], Dresses: ["p13", "Rust"],
  Tops: ["p20", "Sage"], Trousers: ["p23", "Mustard"], "Co-ord sets": ["p26", "Olive"], Dupattas: ["p30", "Indigo"],
};

/** Every fabric in the shop, the most common first. */
export const fabricsOf = (products: Product[]) => [...Map.groupBy(products, (p) => p.fabric)].map(([name, { length: count }]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

/** Every occasion that has something for it. */
export const occasionsOf = (products: Product[]) => OCCASIONS.map((name) => ({ name, count: products.filter((p) => p.occasions.includes(name)).length })).filter((o) => o.count);

export const menuOf = (products: Product[]): Menu => ({
  categories: categoryMenu(products), occasions: occasionsOf(products).map((o) => o.name), fabrics: fabricsOf(products).slice(0, 5).map((f) => f.name),
  outfits: canBuild(slots(products)), sale: products.some((p) => percentOff(p) >= 10),
});

/** Used when the products cannot be read: every category, so that error pages still lead somewhere. */
export const plainMenu: Menu = { categories: CATEGORIES.map((name) => ({ name, href: `/shop?category=${slugify(name)}`, count: 0, from: "" })), occasions: [...OCCASIONS], fabrics: [], outfits: true, sale: true };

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
