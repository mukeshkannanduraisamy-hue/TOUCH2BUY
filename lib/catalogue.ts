import "server-only";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { db } from "./db/index.ts";
import { loadProducts, nextRelease, releaseExpired } from "./orders.ts";
import { about } from "./sample-about.ts";
import * as sample from "./sample-data.ts";
import type { HomeReview, Product, ReviewSummary } from "./types.ts";

/* The only place pages get product data from. Without a database, it is the sample data. */

const drawn = new Map(sample.products.map((p) => [p.id, p.colours]));
/** True when scripts/draw-samples.ts drew this product in this colour. */
export const isDrawn = (id: string, colour: string) => drawn.get(id)?.includes(colour) ?? false;
const complete = (list: Product[]) => list.map((p): Product => ({ ...p, ...(p.colours.every((c) => isDrawn(p.id, c)) && { drawn: true }), ...(sample.reviews[p.id] && { rating: rate(p.id) }) }));

function rate(productId: string) {
  const entries = Object.entries(sample.reviews[productId].counts).map(([s, n]) => [Number(s), n]);
  const total = entries.reduce((a, [, n]) => a + n, 0);
  return { total, average: (entries.reduce((a, [s, n]) => a + s * n, 0) / total).toFixed(1) };
}

/** Cached. Refreshed when an order changes stock, when an unpaid order runs out of time, and at least every hour. */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  if (!db) { cacheLife("hours"); return complete(sample.products); }
  await releaseExpired(db);
  const next = await nextRelease(db);
  const seconds = next === null ? 3600 : Math.ceil((next - Date.now()) / 1000);
  cacheLife({ stale: 300, revalidate: Math.min(3600, Math.max(60, seconds)), expire: 86400 });
  return complete(await loadProducts(db));
}

/** Stock and prices as they are this second, for the bag and checkout. Only call this from a Server Action. */
export async function getLiveProducts(ids: string[]): Promise<Product[]> {
  if (!ids.length) return [];
  if (!db) return complete(sample.products.filter((p) => ids.includes(p.id)));
  if (await releaseExpired(db)) updateTag("products");
  return complete(await loadProducts(db, { ids }));
}

export async function getProduct(slug: string): Promise<Product | null> {
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}

/** Sample descriptions until products have their own. */
export const getAbout = (id: string) => about[id] ?? null;

/* Reviews stay sample data until step 3, when they are tied to delivered orders. */
export async function getReviews(productId: string): Promise<ReviewSummary | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("reviews");
  const r = sample.reviews[productId];
  if (!r) return null;
  return { ...r, ...rate(productId) };
}

export async function getHomeReviews(): Promise<HomeReview[]> {
  const products = await getProducts();
  return sample.homeReviews.flatMap(({ productId, ...r }) => {
    const product = products.find((p) => p.id === productId);
    return product ? [{ ...r, product }] : [];
  });
}
