import { departmentHref, departmentOf, departmentsIn } from "./departments.ts";
import { departmentIn, type Selection } from "./filters.ts";
import { slugify } from "./format.ts";
import { categoryMenu, departmentMenu } from "./menu.ts";
import { BAND_PHOTO, type Scene } from "./scenes.ts";
import type { Product } from "./types.ts";

export type Tone = "rani" | "marigold" | "blush" | "jamun" | "plain";
/** The head of a list: its colour, one photo, and the pages next to it. `tall` when that is the photo of a piece, which is narrower. */
export type Band = { tone: Tone; photo?: Scene; tall?: boolean; links: { name: string; href: string; on: boolean }[] };

/* Each is set against the colours of its photo. What is not here is rani. */
const TONES: Record<string, Tone> = {
  sarees: "marigold", kurtas: "blush", dresses: "blush", tops: "jamun", trousers: "jamun", "co-ord-sets": "marigold", dupattas: "jamun",
  "mens-kurtas": "blush", "mens-shirts": "marigold", "mens-t-shirts": "blush", "mens-trousers": "jamun", "kids-festive-wear": "jamun", "kids-everyday-wear": "blush", bags: "marigold",
  men: "marigold", kids: "blush", accessories: "jamun", festive: "marigold", office: "jamun", casual: "blush", party: "jamun", new: "blush", "womens-footwear": "blush", "mens-footwear": "marigold", "mens-jackets": "blush", jeans: "marigold", jewellery: "jamun", footwear: "blush",
};

export function bandOf(products: Product[], s: Selection): Band {
  const department = departmentIn(s), { category, occasion, discount } = s.chosen;
  const inside = department ? products.filter((p) => departmentOf(p.category) === department) : products;
  /* What the page is about. The other filters narrow the list, and leave its head alone. */
  const subject = category.length === 1 ? category[0] : category.length ? "festive" : occasion.length === 1 ? occasion[0] : discount.length ? "sale" : department ? slugify(department.name) : s.sort === "new" ? "new" : "all";
  /* A category without a photo of its own shows the piece that stands for it */
  const piece = category.length === 1 && !(subject in BAND_PHOTO) ? categoryMenu(products).find((c) => slugify(c.name) === subject)?.photo : department && !(subject in BAND_PHOTO) ? departmentMenu(products).find((d) => d.name === department.name)?.photo : undefined;
  const photo = s.q ? undefined : BAND_PHOTO[subject] ?? (piece && { ...piece, at: "50% 20%" });

  const parts = departmentsIn(products), near = s.q ? [] : department || parts.length < 2 ? categoryMenu(inside) : parts.map((d) => ({ name: d.name, href: departmentHref(d) }));
  const links = near.length > 1 ? near.map(({ name, href }) => ({ name, href, on: category.length > 0 && category.includes(new URLSearchParams(href.slice(6)).get("category") ?? "") })) : [];
  return { tone: s.q ? "plain" : TONES[subject] ?? "rani", ...(photo && { photo }), ...(piece && { tall: true }), links };
}
