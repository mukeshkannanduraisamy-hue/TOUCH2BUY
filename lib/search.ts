import { departmentOf } from "./departments.ts";
import type { Product } from "./types.ts";

/* Spellings people really type, mapped to the words used in the catalogue. */
const SAME: Record<string, string> = {
  sari: "saree", saris: "saree", shari: "saree", kurti: "kurta", kurtis: "kurta", kurthi: "kurta", lehnga: "lehenga", ghagra: "lehenga", lengha: "lehenga",
  chunni: "dupatta", chunri: "dupatta", stole: "dupatta", pant: "trouser", pants: "trouser", palazo: "palazzo", plazo: "palazzo", coord: "co-ord", chikan: "chikankari", lucknowi: "chikankari",
  kanjeevaram: "kanchipuram", kanjivaram: "kanchipuram", pattu: "silk", blockprint: "block-print", formal: "office", marriage: "wedding", bridal: "wedding", shaadi: "wedding",
  yellow: "mustard", pink: "rose", cream: "ivory", purple: "lilac", gray: "grey", navy: "indigo", golden: "gold", gown: "dress", frock: "dress",
  tshirt: "t-shirt", tshirts: "t-shirt", tee: "t-shirt", tees: "t-shirt", pajama: "pyjama", payjama: "pyjama", pyjamas: "pyjama", jhumki: "jhumka", jhumkas: "jhumka", earing: "earring", purse: "bag", handbag: "bag", shoe: "footwear", shoes: "footwear", sandal: "footwear", sandals: "footwear", heel: "footwear", heels: "footwear", chappal: "footwear", chappals: "footwear", mojari: "jutti", mojaris: "jutti", jeans: "jeans", denims: "denim", blazer: "jacket", coat: "jacket", salwar: "kurta", dungaree: "dungarees", jewelry: "jewellery", jewelery: "jewellery",
  ladies: "women", lady: "women", woman: "women", womens: "women", female: "women", mens: "men", man: "men", gents: "men", male: "men", children: "kid", childrens: "kid", child: "kid",
};
const SKIP = new Set(["for", "in", "with", "and", "the", "a", "of"]);

const split = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[’']/g, "").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
/** "Dresses" and "dress", "sarees" and "saree" count as the same word. */
const stem = (w: string) => (w.length > 4 && /(ss|sh|ch|x)es$/.test(w) ? w.slice(0, -2) : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);

/** One letter wrong, missing, extra or swapped. Only for words of five letters or more. */
function near(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const rest = (x: number, y: number) => a.slice(i + x) === b.slice(i + y);
  return rest(1, 1) || rest(1, 0) || rest(0, 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(2, 2));
}

export const wordsOf = (q: string) => split(q).filter((w) => !SKIP.has(w)).flatMap((w) => split(SAME[w] ?? w)).map(stem);

/* What shoppers call each department. A piece for children that is not named for boys or girls suits both. */
const CALLED: Record<string, string[]> = { Women: ["women"], Men: ["men"], Kids: ["kid"], Footwear: ["footwear"], Accessories: ["accessory", "accessorie"] };
/* Shades that go by a plainer name too. Someone who types "red" wants to see maroon as well. */
const ALSO: Record<string, string> = { Maroon: "red", Indigo: "blue", Olive: "green", Sage: "green" };
const departmentWords = (p: Product) => { const d = departmentOf(p.category)?.name ?? ""; return [...(CALLED[d] ?? []), ...(d === "Kids" && !/girl|boy/i.test(p.name) ? ["boy", "girl"] : [])]; };

/** How well a product fits the words, or 0 when any word is missing. A match in the name counts most. */
function score(p: Product, words: string[], typos: boolean) {
  const name = split(p.name).map(stem);
  const other = [p.category, p.fabric, p.brand ?? "", ...p.colours, ...p.colours.flatMap((c) => ALSO[c] ?? []), ...p.occasions].flatMap(split).map(stem).concat(departmentWords(p));
  let total = 0;
  for (const w of words) {
    const fits = (list: string[]) => (list.includes(w) ? 3 : w.length > 1 && list.some((x) => x.startsWith(w)) ? 2 : typos && w.length >= 5 && list.some((x) => near(w, x)) ? 1 : 0);
    const best = Math.max(fits(name) * 2, fits(other));
    if (!best) return 0;
    total += best;
  }
  return total;
}

export function searchProducts(products: Product[], q: string) {
  const words = wordsOf(q);
  if (!words.length) return q.trim() ? [] : products;
  const find = (typos: boolean) => products.map((p) => ({ p, s: score(p, words, typos) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.p);
  /* Guess at typing mistakes only when nothing matches as typed: "linen" is not a misspelt "lining". */
  const exact = find(false);
  return exact.length ? exact : find(true);
}
