import "server-only";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { db } from "./db/index.ts";
import { loadProducts, nextRelease, releaseExpired } from "./orders.ts";
import * as sample from "./sample-data.ts";
import type { HomeReview, Product, ReviewSummary } from "./types.ts";

/* The only place pages get product data from. Without a database, it is the sample data. */

/** Cached. Refreshed when an order changes stock, when an unpaid order runs out of time, and at least every hour. */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  if (!db) { cacheLife("hours"); return sample.products; }
  await releaseExpired(db);
  const next = await nextRelease(db);
  const seconds = next === null ? 3600 : Math.ceil((next - Date.now()) / 1000);
  cacheLife({ stale: 300, revalidate: Math.min(3600, Math.max(60, seconds)), expire: 86400 });
  return loadProducts(db);
}

/** Stock and prices as they are this second, for the bag and checkout. Only call this from a Server Action. */
export async function getLiveProducts(ids: string[]): Promise<Product[]> {
  if (!ids.length) return [];
  if (!db) return sample.products.filter((p) => ids.includes(p.id));
  if (await releaseExpired(db)) updateTag("products");
  return loadProducts(db, { ids });
}

export async function getProduct(slug: string): Promise<Product | null> {
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}

/* Reviews stay sample data until step 3, when they are tied to delivered orders. */
export async function getReviews(productId: string): Promise<ReviewSummary | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("reviews");
  const r = sample.reviews[productId];
  if (!r) return null;
  const entries = Object.entries(r.counts).map(([s, n]) => [Number(s), n]);
  const total = entries.reduce((a, [, n]) => a + n, 0);
  const average = (entries.reduce((a, [s, n]) => a + s * n, 0) / total).toFixed(1);
  return { ...r, total, average };
}

export async function getHomeReviews(): Promise<HomeReview[]> {
  const products = await getProducts();
  return sample.homeReviews.flatMap(({ productId, ...r }) => {
    const product = products.find((p) => p.id === productId);
    return product ? [{ ...r, product }] : [];
  });
}
