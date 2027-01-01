import "server-only";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { eq, inArray } from "drizzle-orm";
import { db } from "./db/index.ts";
import { photos, products } from "./db/schema.ts";
import { loadProducts, nextRelease, releaseExpired } from "./orders.ts";
import { pictureOf } from "./pictures.ts";
import { mostOrdered } from "./reports.ts";
import { about } from "./sample-about.ts";
import { newestReviews, ratings, reviewsOf } from "./reviews.ts";
import * as sample from "./sample-data.ts";
import { pageBuilt } from "./shop-changed.ts";
import type { HomeReview, Product, ProductPhoto, ReviewSummary } from "./types.ts";

/* The only place pages get product data from. Without a database, it is the sample data. */

const samples = new Map(sample.products.map((p) => [p.id, p.colours]));
/** The colours of a sample product, which have stock photos. Undefined for a real one. */
export const sampleIn = (id: string) => samples.get(id);
/** Adds what is not in the product's own row. The made-up reviews of a sample product are gone as soon as it has a real one. */
function complete(list: Product[], real?: Awaited<ReturnType<typeof ratings>>) {
  return list.map((p): Product => {
    const own = real?.get(p.id);
    return { ...p, sample: sampleIn(p.id), ...(own ? { rating: { ...own, sample: false } } : sample.reviews[p.id] && { rating: { ...rate(p.id), sample: true } }) };
  });
}

function rate(productId: string) {
  const entries = Object.entries(sample.reviews[productId].counts).map(([s, n]) => [Number(s), n]);
  const total = entries.reduce((a, [, n]) => a + n, 0);
  return { total, average: (entries.reduce((a, [s, n]) => a + s * n, 0) / total).toFixed(1) };
}

/** Cached. Refreshed when an order changes stock, when an unpaid order runs out of time, and at least every hour. */
export function getProducts(): Promise<Product[]> {
  pageBuilt();
  return readProducts();
}

async function readProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  if (!db) { cacheLife("hours"); return complete(sample.products); }
  await releaseExpired(db);
  const next = await nextRelease(db);
  const seconds = next === null ? 3600 : Math.ceil((next - Date.now()) / 1000);
  cacheLife({ stale: 300, revalidate: Math.min(3600, Math.max(60, seconds)), expire: 86400 });
  return complete(await loadProducts(db), await ratings(db));
}

/** The pieces ordered most in the last 30 days, most first. None without a database, and none while fewer than four pieces were ordered: that is no trend. */
export async function getTrending(): Promise<string[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  const ids = db ? await mostOrdered(db, 30, 8) : [];
  return ids.length < 4 ? [] : ids;
}

/** Stock and prices as they are this second, for the bag and checkout. Only call this from a Server Action. */
export async function getLiveProducts(ids: string[]): Promise<Product[]> {
  if (!ids.length) return [];
  if (!db) return complete(sample.products.filter((p) => ids.includes(p.id)));
  if (await releaseExpired(db)) updateTag("products");
  return complete(await loadProducts(db, { ids }), await ratings(db, ids));
}

/** What is left of each size, for choosing another one. */
export const getLiveStock = async (ids: string[]) => Object.fromEntries((db && ids.length ? await loadProducts(db, { ids: [...new Set(ids)] }) : []).map((p) => [p.id, p.stock]));

export async function getProduct(slug: string): Promise<Product | null> {
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}

/** The description and care text. The sample products have sample descriptions. */
export async function getAbout(id: string): Promise<{ description: string | null; care: string | null }> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  const [own] = db ? await db.select({ description: products.description, care: products.care }).from(products).where(eq(products.id, id)) : [];
  return { description: own?.description ?? about[id] ?? null, care: own?.care ?? null };
}

/** Pictures for the lines of an order, which may be of products no longer sold. */
export async function orderPictures(items: { productId: string; name: string; colour: string }[]): Promise<(ProductPhoto | undefined)[]> {
  const ids = [...new Set(items.map((i) => i.productId))];
  const own = db && ids.length ? await db.select({ id: photos.id, productId: photos.productId, colour: photos.colour }).from(photos).where(inArray(photos.productId, ids)).orderBy(photos.place, photos.id) : [];
  return items.map((i) => pictureOf({ id: i.productId, name: i.name, sample: sampleIn(i.productId), photos: own.filter((x) => x.productId === i.productId).map((x) => ({ src: `/photos/${x.id}`, alt: `${i.name} in ${i.colour.toLowerCase()}`, ...(x.colour && { colour: x.colour }) })) }, i.colour));
}

/** Reviews by people who bought it. Without any, a sample product has its made-up ones, which say that they are samples. */
export async function getReviews(productId: string): Promise<ReviewSummary | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  const real = db && (await reviewsOf(db, productId)), r = sample.reviews[productId];
  return real || (r ? { ...r, ...rate(productId), sample: true } : null);
}

async function newest() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return db ? newestReviews(db, 3) : [];
}
/** The newest reviews from the whole shop. Real and made-up ones are never mixed. */
export async function getHomeReviews(): Promise<{ sample: boolean; items: HomeReview[] }> {
  const [products, real] = await Promise.all([getProducts(), newest()]);
  return { sample: !real.length, items: (real.length ? real : sample.homeReviews).flatMap(({ productId, ...r }) => {
    const product = products.find((p) => p.id === productId);
    return product ? [{ ...r, product }] : [];
  }) };
}
