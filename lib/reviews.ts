import { and, asc, desc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { dayOf, longDay } from "./dates.ts";
import * as t from "./db/schema.ts";
import type { Db, Order } from "./orders.ts";
import type { Review, ReviewSummary } from "./types.ts";

/* Reviews by people who bought the piece here. They are written on the page of a delivered order, and shown once someone on the team has read them. */

export const REVIEW_LONGEST = 1000;
export type ReviewRow = typeof t.reviews.$inferSelect;
export type ReviewStatus = ReviewRow["status"];
type Answer = { ok: true } | { ok: false; message: string };

export const reviewsOfOrder = (db: Db, orderId: string) => db.select({ id: t.reviews.id, orderItemId: t.reviews.orderItemId, stars: t.reviews.stars, text: t.reviews.text, status: t.reviews.status, why: t.reviews.why }).from(t.reviews).innerJoin(t.orderItems, eq(t.orderItems.id, t.reviews.orderItemId)).where(eq(t.orderItems.orderId, orderId));
export type MyReview = Awaited<ReturnType<typeof reviewsOfOrder>>[number];

/** Saves what the shopper wrote. A changed review waits to be read again, so it leaves the shop until then. */
export async function saveReview(db: Db, order: Pick<Order, "id" | "status">, itemId: number, { stars, text }: { stars: number; text: string | null }): Promise<Answer> {
  if (order.status !== "delivered") return { ok: false, message: "You can review this once it has been delivered." };
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) return { ok: false, message: "Choose from 1 to 5 stars." };
  if (text && text.length > REVIEW_LONGEST) return { ok: false, message: "Use 1,000 characters or fewer." };
  const [item] = await db.select({ id: t.orderItems.id, productId: t.orderItems.productId }).from(t.orderItems).where(and(eq(t.orderItems.id, itemId), eq(t.orderItems.orderId, order.id)));
  if (!item) return { ok: false, message: "This piece is not in the order." };
  await db.insert(t.reviews).values({ orderItemId: item.id, productId: item.productId, stars, text })
    .onConflictDoUpdate({ target: t.reviews.orderItemId, set: { stars, text, status: "waiting", why: null, by: null, createdAt: new Date(), version: sql`${t.reviews.version} + 1` } });
  return { ok: true };
}

export async function removeReview(db: Db, orderId: string, itemId: number): Promise<Answer> {
  const mine = db.select({ id: t.orderItems.id }).from(t.orderItems).where(and(eq(t.orderItems.id, itemId), eq(t.orderItems.orderId, orderId)));
  const gone = await db.delete(t.reviews).where(inArray(t.reviews.orderItemId, mine)).returning({ id: t.reviews.id });
  return gone.length ? { ok: true } : { ok: false, message: "This review was already deleted." };
}

/* ---------- The office ---------- */

export const REVIEW_TABS = [{ key: "waiting", name: "To read" }, { key: "shown", name: "In the shop" }, { key: "hidden", name: "Not shown" }] as const;
/** Low stars or criticism are not on this list on purpose: hiding honest reviews misleads shoppers. */
export const HIDE_REASONS = ["It is about delivery or service, not about the piece", "It has a name, a number or other private details", "It is insulting", "It is advertising", "It is about something else"];

export async function reviewList(db: Db, tab: ReviewStatus, page: number, size: number) {
  const [counted, rows] = await Promise.all([
    db.select({ status: t.reviews.status, n: sql<number>`count(*)::int` }).from(t.reviews).groupBy(t.reviews.status),
    db.select({ review: t.reviews, name: t.products.name, slug: t.products.slug, colour: t.orderItems.colour, size: t.orderItems.size, number: t.orders.number, city: t.orders.city }).from(t.reviews).innerJoin(t.orderItems, eq(t.orderItems.id, t.reviews.orderItemId)).innerJoin(t.orders, eq(t.orders.id, t.orderItems.orderId)).innerJoin(t.products, eq(t.products.id, t.reviews.productId))
      .where(eq(t.reviews.status, tab)).orderBy(tab === "waiting" ? asc(t.reviews.createdAt) : desc(t.reviews.createdAt), t.reviews.id).limit(size).offset((page - 1) * size),
  ]);
  const counts = Object.fromEntries(REVIEW_TABS.map(({ key }) => [key, counted.find((c) => c.status === key)?.n ?? 0])) as Record<ReviewStatus, number>;
  return { counts, rows, total: counts[tab] };
}

/** Shows a review or keeps it out. `version` is the one that was read: if the shopper changed it since, it has to be read again. */
export async function decideReview(db: Db, id: number, version: number, to: { status: "shown" } | { status: "hidden"; why: string }, by: string): Promise<Answer> {
  const done = await db.update(t.reviews).set({ status: to.status, why: to.status === "hidden" ? to.why : null, by }).where(and(eq(t.reviews.id, id), eq(t.reviews.version, version))).returning({ id: t.reviews.id });
  return done.length ? { ok: true } : { ok: false, message: "The shopper has changed or deleted this review. Reload and read it again." };
}

/* ---------- The shop ---------- */

const shown = eq(t.reviews.status, "shown");
const average = (sum: number, n: number) => (sum / n).toFixed(1);

/** Stars for each product that has a review in the shop. */
export async function ratings(db: Db, ids?: string[]): Promise<Map<string, { average: string; total: number }>> {
  const rows = await db.select({ id: t.reviews.productId, n: sql<number>`count(*)::int`, sum: sql<number>`sum(${t.reviews.stars})::int` }).from(t.reviews).where(and(shown, ids && inArray(t.reviews.productId, ids))).groupBy(t.reviews.productId);
  return new Map(rows.map((r) => [r.id, { average: average(r.sum, r.n), total: r.n }]));
}

const facts = { stars: t.reviews.stars, text: t.reviews.text, at: t.reviews.createdAt, productId: t.reviews.productId, size: t.orderItems.size, city: t.orders.city };
const read = (db: Db) => db.select(facts).from(t.reviews).innerJoin(t.orderItems, eq(t.orderItems.id, t.reviews.orderItemId)).innerJoin(t.orders, eq(t.orders.id, t.orderItems.orderId)).$dynamic();
export const REVIEWS_ON_PAGE = 20;

/** The newest reviews of a product, and the count of each number of stars over all of them. */
export async function reviewsOf(db: Db, productId: string): Promise<ReviewSummary | null> {
  const [stars, items] = await Promise.all([
    db.select({ stars: t.reviews.stars, n: sql<number>`count(*)::int` }).from(t.reviews).where(and(shown, eq(t.reviews.productId, productId))).groupBy(t.reviews.stars),
    read(db).where(and(shown, eq(t.reviews.productId, productId))).orderBy(desc(t.reviews.createdAt), desc(t.reviews.id)).limit(REVIEWS_ON_PAGE),
  ]);
  const total = stars.reduce((a, s) => a + s.n, 0);
  if (!total) return null;
  return {
    counts: Object.fromEntries([1, 2, 3, 4, 5].map((s) => [s, stars.find((x) => x.stars === s)?.n ?? 0])), total, average: average(stars.reduce((a, s) => a + s.stars * s.n, 0), total), sample: false,
    items: items.map((r): Review => ({ stars: r.stars, size: r.size, city: r.city, date: longDay(dayOf(r.at)), hasPhoto: false, text: r.text ?? "" })),
  };
}

/** The newest reviews with words, whatever their stars, one for each product. */
export async function newestReviews(db: Db, most: number) {
  const rows = await read(db).innerJoin(t.products, eq(t.products.id, t.reviews.productId)).where(and(shown, isNotNull(t.reviews.text), eq(t.products.active, true))).orderBy(desc(t.reviews.createdAt), desc(t.reviews.id)).limit(most * 5);
  return rows.filter((r, i) => rows.findIndex((x) => x.productId === r.productId) === i).slice(0, most).map((r) => ({ productId: r.productId, stars: r.stars, size: r.size, city: r.city, text: r.text! }));
}
