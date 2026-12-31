import { FREE_SIZE } from "./config.ts";
import type { Product, SizeStock } from "./types.ts";

export const inr = (rupees: number) => "₹" + rupees.toLocaleString("en-IN");
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
export const slugify = (s: string) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const sizeText = (size: string) => (size === FREE_SIZE ? "free size" : / years$/.test(size) ? `age ${size}` : `size ${size}`);

/** "12 reviews", and "38 sample reviews" for made-up ones. */
export const reviewCount = (r: { total: number; sample: boolean }) => plural(r.total, r.sample ? "sample review" : "review", r.sample ? "sample reviews" : "reviews");

export const percentOff = (p: Pick<Product, "price" | "mrp">) => (p.mrp ? Math.round((1 - p.price / p.mrp) * 100) : 0);

const sum = (s: SizeStock) => Object.values(s).reduce((a, b) => a + b, 0);
export const totalStock = (p: Pick<Product, "stock">) => Object.values(p.stock).reduce((a, s) => a + sum(s), 0);
export const isFreeSize = (p: Pick<Product, "stock">) => Object.values(p.stock).some((s) => FREE_SIZE in s);
export const inStockIn = (p: Pick<Product, "stock">, colour: string) => sum(p.stock[colour]) > 0;
/** The colour a card shows and adds: the first one that is in stock. */
export const leadColour = (p: Pick<Product, "stock" | "colours">) => p.colours.find((c) => sum(p.stock[c]) > 0) ?? p.colours[0];

/** The product page, opened in this colour. */
export const productHref = (p: Pick<Product, "slug" | "stock" | "colours">, colour = leadColour(p)) => (colour === leadColour(p) ? `/product/${p.slug}` : `/product/${p.slug}?colour=${slugify(colour)}`);

/** "Only N left" is worked out from stock, never typed in. */
export const LOW_STOCK = 2;
export const lowStockText = (stock: SizeStock) =>
  Object.entries(stock)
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

const part = (t: number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...o }).format(t);
/** For example "Sat, 9 Jan", always in Indian time. */
export const showDay = (t: number) => `${part(t, { weekday: "short" })}, ${part(t, { day: "numeric" })} ${part(t, { month: "short" })}`;
export const showTime = (t: number) => part(t, { hour: "numeric", minute: "2-digit", hour12: true });
