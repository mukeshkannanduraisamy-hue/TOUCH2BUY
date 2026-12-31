import "server-only";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import { eq, inArray } from "drizzle-orm";
import { db } from "./db/index.ts";
import { photos, products } from "./db/schema.ts";
import { loadProducts, nextRelease, releaseExpired } from "./orders.ts";
import { pictureOf } from "./pictures.ts";
import { about } from "./sample-about.ts";
import * as sample from "./sample-data.ts";
import { pageBuilt } from "./shop-changed.ts";
import type { HomeReview, Product, ProductPhoto, ReviewSummary } from "./types.ts";

/* The only place pages get product data from. Without a database, it is the sample data. */

const drawn = new Map(sample.products.map((p) => [p.id, p.colours]));
/** The colours scripts/draw-samples.ts drew this product in. */
export const drawnIn = (id: string) => drawn.get(id);
const complete = (list: Product[]) => list.map((p): Product => ({ ...p, drawn: drawnIn(p.id), ...(sample.reviews[p.id] && { rating: rate(p.id) }) }));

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
  return complete(await loadProducts(db));
}

/** Stock and prices as they are this second, for the bag and checkout. Only call this from a Server Action. */
export async function getLiveProducts(ids: string[]): Promise<Product[]> {
  if (!ids.length) return [];
  if (!db) return complete(sample.products.filter((p) => ids.includes(p.id)));
  if (await releaseExpired(db)) updateTag("products");
  return complete(await loadProducts(db, { ids }));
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
  return items.map((i) => pictureOf({ id: i.productId, name: i.name, category: "", drawn: drawnIn(i.productId), photos: own.filter((x) => x.productId === i.productId).map((x) => ({ src: `/photos/${x.id}`, alt: `${i.name} in ${i.colour.toLowerCase()}`, ...(x.colour && { colour: x.colour }) })) }, i.colour));
}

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
