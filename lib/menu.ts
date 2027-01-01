import { CATEGORIES, COLLECTIONS, DEPARTMENTS, OCCASIONS, type Department } from "./config.ts";
import { departmentHref, departmentOf, departmentsIn, departmentTitle } from "./departments.ts";
import { inr, leadColour, percentOff, slugify } from "./format.ts";
import { canBuild, slots } from "./outfit.ts";
import { pictureOf } from "./pictures.ts";
import type { Product, ProductPhoto } from "./types.ts";

export type MenuItem = { name: string; href: string; count: number; from: string; photo?: ProductPhoto };
export type MenuLink = { name: string; href: string };
/** One department: its page, what is in it, and other ways through it. */
export type MenuPart = MenuItem & { title: string; categories: MenuItem[]; occasions: MenuLink[]; fabrics: MenuLink[]; outfits: boolean };
/** What the header and footer lead to. Nothing in it opens an empty page. */
export type Menu = { parts: MenuPart[]; /** What most people come for, one click away. The ones that are `wide` only where there is room. */ quick: (MenuLink & { wide?: boolean })[]; sale: boolean };
const QUICK = ["Sarees", "Kurtas", "Dresses"];

/* The piece that stands for each category, chosen so the row shows different colours. Any other product works too. */
const FACE: Record<string, [id: string, colour: string]> = {
  Kurtas: ["p28", "Mustard"], Sarees: ["p05", "Green"], Lehengas: ["p12", "Rose"], Dresses: ["p14", "Olive"],
  Tops: ["p46", "Green"], Trousers: ["p23", "Mustard"], Jeans: ["p47", "Blue"], "Co-ord sets": ["p25", "Green"], Dupattas: ["p30", "Indigo"],
  "Men’s kurtas": ["p34", "Mustard"], "Men’s shirts": ["p35", "White"], "Men’s T-shirts": ["p37", "Black"], "Men’s trousers": ["p38", "Beige"], "Men’s jackets": ["p49", "Rose"],
  "Kids’ festive wear": ["p40", "Rose"], "Kids’ everyday wear": ["p41", "Red"], "Women’s footwear": ["p50", "Orange"], "Men’s footwear": ["p52", "Brown"], Jewellery: ["p43", "Gold"], Bags: ["p44", "Maroon"],
};
/* The category whose picture stands for the whole department. */
const LEAD: Record<string, string> = { Women: "Kurtas", Men: "Men’s shirts", Kids: "Kids’ festive wear", Footwear: "Women’s footwear", Accessories: "Bags" };

/** Every fabric, the most common first. */
export const fabricsOf = (products: Product[]) => [...Map.groupBy(products, (p) => p.fabric)].map(([name, { length: count }]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

/** Every occasion that has something for it. */
export const occasionsOf = (products: Product[]) => OCCASIONS.map((name) => ({ name, count: products.filter((p) => p.occasions.includes(name)).length })).filter((o) => o.count);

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

/** Every department that has something in it. */
export function departmentMenu(products: Product[]): MenuPart[] {
  const all = departmentsIn(products);
  const alone = all.length === 1;
  return all.map((d) => {
    const list = products.filter((p) => departmentOf(p.category) === d);
    const categories = categoryMenu(list);
    /* A shop with one department has nothing to choose, so its links stay short. */
    const link = (key: string, name: string): MenuLink => ({ name, href: `/shop?${alone ? "" : `department=${slugify(d.name)}&`}${key}=${slugify(name)}` });
    return {
      name: d.name, title: departmentTitle(d), href: alone ? "/shop" : departmentHref(d), count: list.length, from: lowest(list),
      photo: (categories.find((c) => c.name === LEAD[d.name]) ?? categories[0]).photo, categories,
      occasions: occasionsOf(list).map((o) => link("occasion", o.name)), fabrics: (d.whose ? fabricsOf(list).slice(0, 5) : []).map((f) => link("fabric", f.name)), outfits: canBuild(slots(list)),
    };
  });
}

/** Only what has something in it, and only when it is more than one category: otherwise its own link says it better. */
export const collectionsIn = (products: Product[]): MenuLink[] => COLLECTIONS.flatMap(({ name, categories }) => {
  const stocked = CATEGORIES.filter((c) => categories.includes(c) && products.some((p) => p.category === c));
  return stocked.length > 1 ? [{ name, href: `/shop?${stocked.map((c) => `category=${slugify(c)}`).join("&")}` }] : [];
});

/** `trending`: the home page shows what is ordered most. */
export function menuOf(products: Product[], trending = false): Menu {
  const parts = departmentMenu(products), known = parts.flatMap((p) => p.categories);
  /* A shop with one department has its categories in the menu already. */
  const alone = parts.length < 2, quick = alone ? [] : QUICK.flatMap((name) => known.find((c) => c.name === name) ?? []).map(({ name, href }, i) => ({ name, href, wide: i > 0 }));
  return { parts, quick: [...quick, ...(alone ? [] : collectionsIn(products)), ...(trending ? [{ name: "Trending", href: "/#trending", wide: true }] : [])], sale: products.some((p) => percentOff(p) >= 10) };
}

/** Used when the products cannot be read: every department, so that error pages still lead somewhere. */
const plain = (d: Department): MenuPart => ({
  name: d.name, title: departmentTitle(d), href: departmentHref(d), count: 0, from: "", occasions: [], fabrics: [], outfits: false,
  categories: d.categories.map((name) => ({ name, href: `/shop?category=${slugify(name)}`, count: 0, from: "" })),
});
export const plainMenu: Menu = { parts: DEPARTMENTS.map(plain), quick: [], sale: true };
