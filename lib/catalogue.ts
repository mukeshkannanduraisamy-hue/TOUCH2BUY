import "server-only";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { db } from "./db/index.ts";
import { loadProducts, nextRelease, releaseExpired } from "./orders.ts";
import { about } from "./sample-about.ts";
import * as sample from "./sample-data.ts";
import type { HomeReview, Product, ReviewSummary } from "./types.ts";

/* The single source of product data for pages. Without DATABASE_URL it reads the isolated DEMO catalogue. */
const drawn = new Map(sample.products.filter((p) => !p.photos?.length).map((p) => [p.id, p.colours]));
export const isDrawn = (id: string, colour: string) => drawn.get(id)?.includes(colour) ?? false;
const withDrawings = (list: Product[]) => list.map((p) => (!p.photos?.length && p.colours.every((c) => isDrawn(p.id, c)) ? { ...p, drawn: true } : p));

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  if (!db) { cacheLife("hours"); return sample.products; }
  await releaseExpired(db);
  const next = await nextRelease(db);
  const seconds = next === null ? 3600 : Math.ceil((next - Date.now()) / 1000);
  cacheLife({ stale: 300, revalidate: Math.min(3600, Math.max(60, seconds)), expire: 86400 });
  return withDrawings(await loadProducts(db));
}

export async function getLiveProducts(ids: string[]): Promise<Product[]> {
  if (!ids.length) return [];
  if (!db) return sample.products.filter((p) => ids.includes(p.id));
  if (await releaseExpired(db)) updateTag("products");
  return withDrawings(await loadProducts(db, { ids }));
}

export async function getProduct(slug: string): Promise<Product | null> {
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}

export const getAbout = (id: string) => sample.products.find((p) => p.id === id)?.description ?? about[id] ?? null;

export async function getReviews(productId: string): Promise<ReviewSummary | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("reviews");
  const r = sample.reviews[productId];
  if (!r) return null;
  const entries = Object.entries(r.counts).map(([s, n]) => [Number(s), n]);
  const total = entries.reduce((a, [, n]) => a + n, 0);
  const average = (entries.reduce((a, [s, n]) => a + s * n, 0) / total).toFixed(1);
  return { ...r, total, average, isDemo: true };
}

export async function getHomeReviews(): Promise<HomeReview[]> {
  const products = await getProducts();
  return sample.homeReviews.flatMap(({ productId, ...r }) => {
    const product = products.find((p) => p.id === productId);
    return product ? [{ ...r, product, isDemo: true }] : [];
  });
}
