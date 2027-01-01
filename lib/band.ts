import { departmentHref, departmentOf, departmentsIn } from "./departments.ts";
import { departmentIn, GROUP_MATCH, type Selection } from "./filters.ts";
import { leadColour, slugify, totalStock } from "./format.ts";
import { categoryMenu } from "./menu.ts";
import { isDrawing, picturesOf } from "./pictures.ts";
import type { Product, ProductPhoto } from "./types.ts";

export type Tone = "rani" | "marigold" | "blush" | "jamun" | "plain";
/** The head of a list: its colour, pictures from what it is about, and the pages next to it. */
export type Band = { tone: Tone; photos: ProductPhoto[]; links: { name: string; href: string; on: boolean }[] };

/* Each is set against the colours of the pieces that stand in it. What is not here is rani. */
const TONES: Record<string, Tone> = {
  sarees: "marigold", kurtas: "blush", dresses: "blush", tops: "jamun", trousers: "jamun", "co-ord-sets": "marigold", dupattas: "jamun",
  "mens-kurtas": "blush", "mens-shirts": "marigold", "mens-t-shirts": "blush", "mens-trousers": "jamun", "kids-festive-wear": "jamun", "kids-everyday-wear": "blush", bags: "marigold",
  men: "marigold", kids: "blush", accessories: "jamun", festive: "marigold", office: "jamun", casual: "blush", party: "jamun",
};

export function bandOf(products: Product[], s: Selection): Band {
  const department = departmentIn(s), { category, occasion, discount } = s.chosen;
  const inside = department ? products.filter((p) => departmentOf(p.category) === department) : products;
  /* What the page is about. The other filters narrow the list, and leave its head alone. */
  const about = ([["category", category], ["occasion", occasion], ["discount", discount]] as const).reduce((list, [key, chosen]) => (chosen.length ? list.filter((p) => chosen.some((v) => GROUP_MATCH[key](p, v))) : list), inside);
  const subject = category.length === 1 ? category[0] : category.length ? "" : occasion.length === 1 ? occasion[0] : discount.length || !department ? "" : slugify(department.name);

  /* Best sellers first, one per piece, photos before drawings, and in another colour than the list below shows */
  const shown = s.q ? [] : about.filter((p) => totalStock(p) > 0).sort((a, b) => (a.bestRank ?? 99) - (b.bestRank ?? 99)).flatMap((p) => {
    const colour = p.colours.filter((c) => c !== leadColour(p) && Object.values(p.stock[c]).some((n) => n > 0)).at(-1) ?? leadColour(p), all = picturesOf(p, colour);
    return all.length ? [all] : [];
  });
  const photos = [...shown.filter(([x]) => !isDrawing(x)), ...shown.filter(([x]) => isDrawing(x))].slice(0, 3).map((all, i) => (i === 1 && !isDrawing(all[0]) ? all[1] ?? all[0] : all[0]));

  const parts = departmentsIn(products), near = s.q ? [] : department || parts.length < 2 ? categoryMenu(inside) : parts.map((d) => ({ name: d.name, href: departmentHref(d) }));
  const links = near.length > 1 ? near.map(({ name, href }) => ({ name, href, on: category.length > 0 && category.includes(new URLSearchParams(href.slice(6)).get("category") ?? "") })) : [];
  return { tone: s.q ? "plain" : TONES[subject] ?? "rani", photos, links };
}
