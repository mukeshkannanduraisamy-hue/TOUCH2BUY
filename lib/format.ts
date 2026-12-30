import { FREE_SIZE } from "./config";
import type { Product } from "./types";

export const inr = (rupees: number) => "₹" + rupees.toLocaleString("en-IN");
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const sizeText = (size: string) => (size === FREE_SIZE ? "free size" : `size ${size}`);

export const percentOff = (p: Pick<Product, "price" | "mrp">) => (p.mrp ? Math.round((1 - p.price / p.mrp) * 100) : 0);
export const totalStock = (p: Pick<Product, "sizes">) => Object.values(p.sizes).reduce((a, b) => a + b, 0);
export const isFreeSize = (p: Pick<Product, "sizes">) => FREE_SIZE in p.sizes;

/** "Only N left" is worked out from stock, never typed in. */
export const LOW_STOCK = 2;
export const lowStockText = (p: Pick<Product, "sizes">) =>
  Object.entries(p.sizes)
    .filter(([, n]) => n > 0 && n <= LOW_STOCK)
    .map(([s, n]) => (s === FREE_SIZE ? `Only ${n} left` : `${s}: only ${n} left`))
    .join(", ");

/** At most one small label per card. */
export function cardLabel(p: Product) {
  const n = totalStock(p);
  if (n === 0) return "Sold out";
  if (n <= LOW_STOCK) return `Only ${n} left`;
  return p.newRank ? "New" : null;
}
