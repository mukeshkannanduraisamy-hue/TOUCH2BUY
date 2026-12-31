import { CATEGORIES, COLOURS, DEPARTMENTS, OCCASIONS, SIZES } from "./config.ts";
import { percentOff, slugify, totalStock } from "./format.ts";
import { searchProducts } from "./search.ts";
import type { Product } from "./types.ts";

export const PAGE_SIZE = 24;
export const MAX_QUERY = 80;

type Option = { value: string; label: string };
type Group = { key: string; name: string; startOpen?: boolean; single?: boolean; anyLabel?: string; options: Option[]; match: (p: Product, v: string) => boolean };

const named = (items: readonly string[]) => items.map((label) => ({ value: slugify(label), label }));
const FABRICS = ["Brass alloy", "Cotton", "Cotton blend", "Georgette", "Linen", "Mulmul", "Organza", "Silk", "Silk blend", "Velvet", "Viscose"];

export const GROUPS: Group[] = [
  { key: "department", name: "Department", startOpen: true, options: named(DEPARTMENTS), match: (p, v) => slugify(p.department ?? "Women") === v },
  { key: "category", name: "Category", startOpen: true, options: named(CATEGORIES), match: (p, v) => slugify(p.category) === v },
  {
    key: "size", name: "Size", startOpen: false, options: named(SIZES),
    match: (p, v) => Object.values(p.stock).some((sizes) => Object.entries(sizes).some(([s, n]) => slugify(s) === v && n > 0)),
  },
  { key: "colour", name: "Colour", startOpen: true, options: named(COLOURS), match: (p, v) => p.colours.some((c) => slugify(c) === v) },
  {
    key: "price", name: "Price", startOpen: true,
    options: [
      { value: "0-999", label: "Under ₹1,000" },
      { value: "1000-1999", label: "₹1,000 to ₹1,999" },
      { value: "2000-3999", label: "₹2,000 to ₹3,999" },
      { value: "4000-9999", label: "₹4,000 to ₹9,999" },
      { value: "10000-", label: "₹10,000 and above" },
    ],
    match: (p, v) => { const [min, max] = v.split("-"); return p.price >= Number(min) && (!max || p.price <= Number(max)); },
  },
  { key: "fabric", name: "Fabric / Material", options: named(FABRICS), match: (p, v) => slugify(p.fabric) === v },
  { key: "occasion", name: "Occasion", options: named(OCCASIONS), match: (p, v) => p.occasions.some((o) => slugify(o) === v) },
  {
    key: "availability", name: "Availability", single: true, anyLabel: "All items",
    options: [
      { value: "in-stock", label: "In stock only" },
      { value: "low-stock", label: "Limited stock" },
    ],
    match: (p, v) => (v === "in-stock" ? totalStock(p) > 0 : totalStock(p) > 0 && totalStock(p) <= 10),
  },
  {
    key: "discount", name: "Discount", single: true, anyLabel: "Any discount",
    options: ["10", "20", "25"].map((value) => ({ value, label: `${value}% off or more` })),
    match: (p, v) => percentOff(p) >= Number(v),
  },
];

const by = (rank: (p: Product) => number) => (a: Product, b: Product) => rank(a) - rank(b) || a.id.localeCompare(b.id);
export const SORTS = [
  { value: "best", label: "Recommended", compare: by((p) => p.bestRank ?? p.trendingRank ?? Infinity) },
  { value: "trending", label: "Trending now", compare: by((p) => p.trendingRank ?? Infinity) },
  { value: "new", label: "New arrivals", compare: by((p) => p.newRank ?? Infinity) },
  { value: "low", label: "Price: low to high", compare: by((p) => p.price) },
  { value: "high", label: "Price: high to low", compare: by((p) => -p.price) },
  { value: "discount", label: "Discount", compare: by((p) => -percentOff(p)) },
];

export type Selection = { q: string; sort: string; show: number; chosen: Record<string, string[]> };
export type RawParams = Record<string, string | string[] | undefined>;

export function parseSelection(params: RawParams): Selection {
  const all = (k: string) => [params[k] ?? []].flat();
  const chosen: Record<string, string[]> = {};
  for (const g of GROUPS) {
    const valid = [...new Set(all(g.key))].filter((v) => g.options.some((o) => o.value === v));
    chosen[g.key] = g.single ? valid.slice(0, 1) : valid;
  }
  const sort = all("sort")[0];
  const show = Number(all("show")[0]);
  return {
    q: (all("q")[0] ?? "").trim().slice(0, MAX_QUERY),
    sort: SORTS.some((s) => s.value === sort) ? sort : "best",
    show: Number.isInteger(show) && show > PAGE_SIZE && show <= 200 ? show : PAGE_SIZE,
    chosen,
  };
}

export function toQuery(s: Selection) {
  const q = new URLSearchParams();
  if (s.q) q.set("q", s.q);
  for (const g of GROUPS) for (const v of s.chosen[g.key]) q.append(g.key, v);
  if (s.sort !== "best") q.set("sort", s.sort);
  if (s.show > PAGE_SIZE) q.set("show", String(s.show));
  const text = q.toString();
  return text ? `?${text}` : "";
}

export type FilterGroup = { key: string; name: string; startOpen: boolean; single: boolean; anyLabel?: string; options: { value: string; label: string; count: number }[] };
export type Chip = { key: string; value: string; label: string };

export function runFilters(products: Product[], s: Selection) {
  const searched = searchProducts(products, s.q);
  const matching = (skip?: Group) =>
    searched.filter((p) => GROUPS.every((g) => g === skip || !s.chosen[g.key].length || s.chosen[g.key].some((v) => g.match(p, v))));

  const { compare } = SORTS.find((x) => x.value === s.sort)!;
  const items = matching().sort((a, b) => Number(totalStock(a) === 0) - Number(totalStock(b) === 0) || compare(a, b));

  const groups: FilterGroup[] = GROUPS.map((g) => {
    const pool = matching(g);
    return {
      key: g.key,
      name: g.name,
      startOpen: Boolean(g.startOpen),
      single: Boolean(g.single),
      anyLabel: g.anyLabel,
      options: g.options.map((o) => ({ ...o, count: pool.filter((p) => g.match(p, o.value)).length })).filter((o) => o.count > 0 || s.chosen[g.key].includes(o.value)),
    };
  });
  const chips: Chip[] = GROUPS.flatMap((g) => s.chosen[g.key].map((value) => ({ key: g.key, value, label: g.options.find((o) => o.value === value)?.label ?? value })));
  return { items, groups, chips };
}

export function listTitle(s: Selection) {
  if (s.q) return `Results for “${s.q}”`;
  const label = (key: string) => GROUPS.find((g) => g.key === key)!.options.find((o) => o.value === s.chosen[key][0])?.label ?? "";
  const count = Object.values(s.chosen).flat().length;
  if (s.chosen.category.length === 1) return label("category");
  if (s.chosen.department.length === 1 && count === 1) return `${label("department")}’s Collection`;
  if (s.chosen.occasion.length === 1 && count === 1) return `${label("occasion")} Wear`;
  if (s.chosen.discount.length === 1 && count === 1) return "Special Offers";
  if (s.sort === "trending" && count === 0) return "Trending Now";
  if (s.sort === "new" && count === 0) return "New Arrivals";
  return "All Clothing & Accessories";
}

export function listDescription(s: Selection) {
  if (s.chosen.category.length === 1) {
    const c = s.chosen.category[0];
    if (c === "sarees") return "Handwoven Kanchipuram silk, Banarasi brocade, Chettinad cotton checks, linen and party georgette.";
    if (c === "kurtis-suits") return "Everyday cotton kurtis, Lucknowi chikankari, festive silk-velvet suits and bridal lehengas.";
    if (c === "dresses-tops") return "Breathable linen dresses, hand block-print wraps, poplin sundresses, boxy shirts and co-ords.";
    if (c === "men-s-shirts-tees") return "Relaxed handloom linen shirts, camp-collar cottons, combed crewneck tees and pique polos.";
    if (c === "men-s-ethnic") return "Festive jacquard kurtas, embroidered cotton kurtas, Pathanis and draped wedding sets.";
    if (c === "kids-clothing") return "Comfortable cotton-lined festive ethnic wear, pattu pavadais, Nehru sets and daily tees.";
    if (c === "accessories") return "Scalloped organza dupattas, antique gold jhumkas, kundan pearl drops and hand-beaded clutches.";
  }
  return "DEMO COLLECTION — 51 curated Indian fashion styles with variant-level colour, size, SKU and stock tracking.";
}
