import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import * as sample from "./sample-data";
import type { HomeReview, Product, ReviewSummary } from "./types";

/* The only place pages get product data from. Step 2 swaps the sample data for PostgreSQL here,
   so pages and components do not change. */

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return sample.products;
}

export async function getProduct(slug: string): Promise<Product | null> {
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}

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
