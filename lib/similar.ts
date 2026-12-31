import { departmentOf } from "./departments.ts";
import { percentOff, totalStock } from "./format.ts";
import type { Product } from "./types.ts";

/* Which pieces go beside which. Worked out from what they are, in the order a person would look: same kind, same occasion, same cloth, a price like it. */

const ALIKE = 4;
function alike(p: Product, x: Product) {
  if (departmentOf(p.category)?.name !== departmentOf(x.category)?.name) return 0;
  const near = Math.min(p.price, x.price) / Math.max(p.price, x.price);
  return (p.category === x.category ? ALIKE : 0) + Math.min(2, p.occasions.filter((o) => x.occasions.includes(o)).length) + (p.fabric === x.fabric ? 1 : 0) + (near > 0.6 ? 1 : 0);
}

/** Pieces like the ones given, which someone could buy now. `seen` has the newest last, and the newest counts most. */
export function similarTo(all: Product[], seen: Product[], most: number): Product[] {
  const known = new Set(seen.map((p) => p.id));
  return all.filter((p) => !known.has(p.id) && totalStock(p) > 0)
    .map((p) => ({ p, s: seen.reduce((a, x, i) => a + alike(p, x) * (1 + i / seen.length), 0) }))
    .filter((x) => x.s >= 2).sort((a, b) => b.s - a.s || (a.p.bestRank ?? 99) - (b.p.bestRank ?? 99) || a.p.id.localeCompare(b.p.id)).slice(0, most).map((x) => x.p);
}

/** Everything at least 10% below its old price and in stock, the biggest drop first. */
export const onOffer = (all: Product[]) => all.filter((p) => percentOff(p) >= 10 && totalStock(p) > 0).sort((a, b) => percentOff(b) - percentOff(a) || a.price - b.price);
/** How many, as the list of offers counts them, and the biggest drop there is to buy. */
export const offersIn = (all: Product[]) => { const [top] = onOffer(all); return { count: top ? all.filter((p) => percentOff(p) >= 10).length : 0, most: top ? percentOff(top) : 0 }; };
