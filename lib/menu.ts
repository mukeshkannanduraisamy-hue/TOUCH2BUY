import { CATEGORIES, DEPARTMENTS } from "./config.ts";
import { inr, leadColour, slugify } from "./format.ts";
import { pictureOf } from "./pictures.ts";
import type { Product, ProductPhoto } from "./types.ts";

export type MenuItem = { name: string; href: string; count: number; from: string; photo?: ProductPhoto };

const FACE: Record<string, string> = {
  Sarees: "p05",
  "Kurtis & Suits": "p01",
  "Dresses & Tops": "p14",
  "Men's Shirts & Tees": "m01",
  "Men's Ethnic": "me01",
  "Kids' Clothing": "kd01",
  Accessories: "ac02",
};

export const lowest = (list: Product[]) => (list.length ? inr(Math.min(...list.map((p) => p.price))) : "");

export function categoryMenu(products: Product[]): MenuItem[] {
  return CATEGORIES.flatMap((name) => {
    const list = products.filter((p) => p.category === name);
    if (!list.length) return [];
    const pick = list.find((p) => p.id === FACE[name]) ?? list[0];
    return [{
      name,
      href: `/shop?category=${slugify(name)}`,
      count: list.length,
      from: lowest(list),
      photo: pictureOf(pick, leadColour(pick)),
    }];
  });
}

export function departmentMenu(products: Product[]): MenuItem[] {
  return DEPARTMENTS.flatMap((dept) => {
    const list = products.filter((p) => p.department === dept);
    if (!list.length) return [];
    const pick = list[0];
    return [{
      name: dept,
      href: `/shop?department=${slugify(dept)}`,
      count: list.length,
      from: lowest(list),
      photo: pictureOf(pick, leadColour(pick)),
    }];
  });
}

/** Dynamically extracts all active fabrics so the mega-menu never drifts out of sync. */
export function fabricMenu(products: Product[]) {
  const counts = new Map<string, number>();
  for (const p of products) counts.set(p.fabric, (counts.get(p.fabric) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([name, count]) => ({
    name,
    count,
    href: `/shop?fabric=${slugify(name)}`,
  }));
}
