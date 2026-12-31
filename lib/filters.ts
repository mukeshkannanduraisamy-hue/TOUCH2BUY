import { CATEGORIES, COLOURS, OCCASIONS, SIZES } from "./config";
import { percentOff, slugify, totalStock } from "./format";
import { searchProducts } from "./search";
import type { Product } from "./types";

export const PAGE_SIZE = 16;
export const MAX_QUERY = 60;

type Group = { key: string; name: string; startOpen?: boolean; single?: boolean; options: { value: string; label: string }[]; match: (p: Product, value: string) => boolean };
const named = (labels: string[]) => labels.map((label) => ({ value: slugify(label), label }));

const GROUPS: Group[] = [
  { key: "category", name: "Category", startOpen: true, options: named(CATEGORIES), match: (p, v) => slugify(p.category) === v },
  { key: "size", name: "Size", startOpen: true, options: named(SIZES), match: (p, v) => Object.values(p.stock).some((stock) => Object.entries(stock).some(([s, n]) => slugify(s) === v && n > 0)) },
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
  /* Filled in by groupsFor(), because the office can enter any fabric. */
  { key: "fabric", name: "Fabric", options: [], match: (p, v) => slugify(p.fabric) === v },
  { key: "occasion", name: "Occasion", options: named(OCCASIONS), match: (p, v) => p.occasions.some((o) => slugify(o) === v) },
  {
    key: "discount", name: "Discount", single: true,
    options: ["10", "20", "30"].map((value) => ({ value, label: `${value}% off or more` })),
    match: (p, v) => percentOff(p) >= Number(v),
  },
  { key: "stock", name: "Availability", options: [{ value: "in", label: "In stock only" }], match: (p) => totalStock(p) > 0 },
];

export const groupsFor = (products: Product[]): Group[] => GROUPS.map((g) => (g.key === "fabric" ? { ...g, options: named([...new Set(products.map((p) => p.fabric))].sort()) } : g));

const LAST = 1e6;
const by = (rank: (p: Product) => number) => (a: Product, b: Product) => rank(a) - rank(b);
export const SORTS = [
  { value: "best", label: "Best sellers", compare: by((p) => p.bestRank ?? LAST) },
  { value: "new", label: "New in", compare: by((p) => p.newRank ?? LAST) },
  { value: "low", label: "Price: low to high", compare: by((p) => p.price) },
  { value: "high", label: "Price: high to low", compare: by((p) => -p.price) },
  { value: "discount", label: "Discount", compare: by((p) => -percentOff(p)) },
];

export type Selection = { q: string; sort: string; show: number; chosen: Record<string, string[]> };
export type RawParams = Record<string, string | string[] | undefined>;

/** Reads the address. Unknown or repeated values are dropped, so a bad link still gives a working page. */
export function parseSelection(params: RawParams, groups = GROUPS): Selection {
  const all = (k: string) => [params[k] ?? []].flat();
  const chosen: Record<string, string[]> = {};
  for (const g of groups) {
    const valid = [...new Set(all(g.key))].filter((v) => g.options.some((o) => o.value === v));
    chosen[g.key] = g.single ? valid.slice(0, 1) : valid;
  }
  const sort = all("sort")[0];
  const show = Number(all("show")[0]);
  return {
    q: (all("q")[0] ?? "").trim().slice(0, MAX_QUERY),
    sort: SORTS.some((s) => s.value === sort) ? sort : "best",
    show: Number.isInteger(show) && show > PAGE_SIZE && show <= 1000 ? show : PAGE_SIZE,
    chosen,
  };
}

/** Writes the address for a selection. Defaults are left out to keep links short. */
export function toQuery(s: Selection) {
  const q = new URLSearchParams();
  if (s.q) q.set("q", s.q);
  for (const g of GROUPS) for (const v of s.chosen[g.key]) q.append(g.key, v);
  if (s.sort !== "best") q.set("sort", s.sort);
  if (s.show > PAGE_SIZE) q.set("show", String(s.show));
  const text = q.toString();
  return text ? `?${text}` : "";
}

export type FilterGroup = { key: string; name: string; startOpen: boolean; single: boolean; options: { value: string; label: string; count: number }[] };
export type Chip = { key: string; value: string; label: string };

export function runFilters(products: Product[], s: Selection, all = groupsFor(products)) {
  const searched = searchProducts(products, s.q);
  /* Within a group any choice may match; across groups all must. */
  const matching = (skip?: Group) =>
    searched.filter((p) => all.every((g) => g === skip || !s.chosen[g.key].length || s.chosen[g.key].some((v) => g.match(p, v))));

  const { compare } = SORTS.find((x) => x.value === s.sort)!;
  const items = matching().sort((a, b) => Number(totalStock(a) === 0) - Number(totalStock(b) === 0) || compare(a, b));

  const groups: FilterGroup[] = all.map((g) => {
    const pool = matching(g);
    return { key: g.key, name: g.name, startOpen: Boolean(g.startOpen), single: Boolean(g.single), options: g.options.map((o) => ({ ...o, count: pool.filter((p) => g.match(p, o.value)).length })) };
  });
  const chips: Chip[] = all.flatMap((g) => s.chosen[g.key].map((value) => ({ key: g.key, value, label: g.options.find((o) => o.value === value)!.label })));
  return { items, groups, chips };
}

export function listTitle(s: Selection) {
  if (s.q) return `Results for “${s.q}”`;
  const label = (key: string) => GROUPS.find((g) => g.key === key)!.options.find((o) => o.value === s.chosen[key][0])!.label;
  const count = Object.values(s.chosen).flat().length;
  if (s.chosen.category.length === 1) return label("category");
  if (s.chosen.occasion.length === 1 && count === 1) return `${label("occasion")} wear`;
  if (s.chosen.discount.length === 1 && count === 1) return "On sale";
  return "Women’s clothing";
}
