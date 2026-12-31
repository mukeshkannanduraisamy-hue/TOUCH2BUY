import { and, asc, desc, eq, gt, ilike, inArray, isNotNull, isNull, lt, lte, notInArray, or, sql, type SQL } from "drizzle-orm";
import { store } from "./config.ts";
import { addDays, dayOf, startOf } from "./dates.ts";
import * as t from "./db/schema.ts";
import type { Db, Status, Tx } from "./orders.ts";
import { returnsOf } from "./returns.ts";

/* What the store office reads. Changes are in products-office.ts, stock.ts, returns.ts and payments.ts. */

export const PAGE = 25;
/* Inside a query of its own, a column needs its table's name in front. Drizzle leaves it out when it reads from one table only. */
const ORDER = sql.raw('"orders"."id"'), PRODUCT = sql.raw('"products"."id"');
/** Text typed into a search box, safe to put inside a LIKE pattern. */
const like = (q: string) => `%${q.replace(/[\\%_]/g, "\\$&")}%`;

/* ---------- Orders ---------- */

const ON_WAY: Status[] = ["shipped", "out_for_delivery"];
const OPEN: Status[] = ["placed", "packed", ...ON_WAY];
/** Promised for a day that has passed, and not there yet. */
const isLate = () => and(inArray(t.orders.status, OPEN), lt(t.orders.deliverBy, startOf(dayOf(Date.now()))));

export const ORDER_TABS = [
  { key: "all", name: "All" }, { key: "pack", name: "To pack" }, { key: "send", name: "To send" }, { key: "way", name: "On the way" }, { key: "late", name: "Late" },
  { key: "delivered", name: "Delivered" }, { key: "cancelled", name: "Cancelled" }, { key: "refund", name: "Refund to send" }, { key: "unpaid", name: "Not paid" },
] as const;
export type OrderTab = (typeof ORDER_TABS)[number]["key"];
const inTab = (tab: OrderTab): SQL | undefined => ({
  all: () => undefined, pack: () => eq(t.orders.status, "placed"), send: () => eq(t.orders.status, "packed"), way: () => inArray(t.orders.status, ON_WAY), late: isLate,
  delivered: () => eq(t.orders.status, "delivered"), cancelled: () => eq(t.orders.status, "cancelled"), refund: () => eq(t.orders.paymentStatus, "refund_due"), unpaid: () => inArray(t.orders.status, ["awaiting_payment", "expired"]),
})[tab]();

export async function orderList(db: Db, { tab, q, pay, page }: { tab: OrderTab; q: string; pay: "" | "cod" | "online"; page: number }) {
  const digits = q.replace(/\D/g, "");
  const match = and(q ? or(ilike(t.orders.number, like(q)), ilike(t.orders.name, like(q)), ilike(t.orders.email, like(q)), ilike(t.orders.city, like(q)), digits.length >= 4 ? ilike(t.orders.mobile, like(digits.slice(-10))) : undefined) : undefined, pay ? eq(t.orders.paymentMethod, pay) : undefined);
  const count = (w: SQL | undefined) => sql<number>`count(*) filter (where ${w ?? sql`true`})::int`;
  const [[counts], rows] = await Promise.all([
    db.select(Object.fromEntries(ORDER_TABS.map(({ key }) => [key, count(inTab(key))])) as Record<OrderTab, SQL<number>>).from(t.orders).where(match),
    db.select({ id: t.orders.id, number: t.orders.number, status: t.orders.status, paymentMethod: t.orders.paymentMethod, paymentStatus: t.orders.paymentStatus, name: t.orders.name, city: t.orders.city, total: t.orders.total, deliverBy: t.orders.deliverBy, createdAt: t.orders.createdAt, note: t.orders.teamNote,
      pieces: sql<number>`(select coalesce(sum(i.qty), 0)::int from ${t.orderItems} i where i.order_id = ${ORDER})`, late: sql<boolean>`${isLate()}` })
      /* Work waiting to be done: oldest first. Everything else: newest first. */
      .from(t.orders).where(and(match, inTab(tab))).orderBy(tab === "pack" || tab === "send" || tab === "late" ? asc(t.orders.createdAt) : desc(t.orders.createdAt)).limit(PAGE).offset((page - 1) * PAGE),
  ]);
  return { counts, rows, total: counts[tab] };
}
export type OrderLine = Awaited<ReturnType<typeof orderList>>["rows"][number];

export async function orderDetail(db: Db, number: string) {
  const [order] = await db.select().from(t.orders).where(eq(t.orders.number, number));
  if (!order) return null;
  const [items, events, returns, [past]] = await Promise.all([
    db.select().from(t.orderItems).where(eq(t.orderItems.orderId, order.id)).orderBy(t.orderItems.id),
    db.select().from(t.orderEvents).where(eq(t.orderEvents.orderId, order.id)).orderBy(t.orderEvents.id),
    returnsOf(db, order.id),
    db.select({ all: sql<number>`count(*) filter (where ${t.orders.status} not in ('awaiting_payment', 'expired'))::int`, cancelled: sql<number>`count(*) filter (where ${t.orders.status} = 'cancelled')::int` }).from(t.orders).where(eq(t.orders.mobile, order.mobile)),
  ]);
  return { order, items, events, returns, past };
}

/* ---------- Customers ---------- */

export const CUSTOMER_TABS = [{ key: "all", name: "Everyone" }, { key: "back", name: "Ordered more than once" }] as const;
export type CustomerTab = (typeof CUSTOMER_TABS)[number]["key"];

/** Everyone who ordered, one line for each mobile number, because most people order without an account. Orders nobody paid for do not count. */
export async function customerList(db: Db, { tab, q, page }: { tab: CustomerTab; q: string; page: number }) {
  const digits = q.replace(/\D/g, ""), o = t.orders;
  const real = notInArray(o.status, ["awaiting_payment", "expired"]);
  /* Found by anything they ever gave, then shown whole */
  const match = q ? inArray(o.mobile, db.select({ mobile: o.mobile }).from(o).where(and(real, or(ilike(o.name, like(q)), ilike(o.email, like(q)), ilike(o.city, like(q)), digits.length >= 4 ? ilike(o.mobile, like(digits.slice(-10))) : undefined)))) : undefined;
  const newest = <T>(column: typeof o.name | typeof o.city) => sql<T>`(array_agg(${column} order by ${o.createdAt} desc))[1]`;
  const people = db.select({
    mobile: o.mobile, name: newest<string>(o.name).as("name"), city: newest<string>(o.city).as("city"),
    email: sql<string | null>`(array_agg(${o.email} order by ${o.createdAt} desc) filter (where ${o.email} is not null))[1]`.as("email"),
    orders: sql<number>`count(*)::int`.as("orders"), cancelled: sql<number>`(count(*) filter (where ${o.status} = 'cancelled'))::int`.as("cancelled"),
    bought: sql<number>`coalesce(sum(${o.total}) filter (where ${o.status} = 'delivered'), 0)::int`.as("bought"),
    account: sql<boolean>`bool_or(${o.customerId} is not null)`.as("account"), last: sql<Date>`max(${o.createdAt})`.mapWith(o.createdAt).as("last"),
  }).from(o).where(and(real, match)).groupBy(o.mobile).as("people");
  const inTab = tab === "back" ? gt(people.orders, 1) : undefined;
  const [[counts], rows, accounts] = await Promise.all([
    db.select({ all: sql<number>`count(*)::int`, back: sql<number>`(count(*) filter (where ${people.orders} > 1))::int` }).from(people),
    db.select().from(people).where(inTab).orderBy(desc(people.last), asc(people.mobile)).limit(PAGE).offset((page - 1) * PAGE),
    db.$count(t.customers),
  ]);
  return { counts, rows, accounts, total: counts[tab] };
}

/* ---------- Returns ---------- */

export const RETURN_TABS = [{ key: "ask", name: "To answer" }, { key: "coming", name: "Coming back" }, { key: "finish", name: "To finish" }, { key: "closed", name: "Closed" }] as const;
export type ReturnTab = (typeof RETURN_TABS)[number]["key"];
const inReturnTab = (tab: ReturnTab) => ({ ask: eq(t.returns.status, "requested"), coming: eq(t.returns.status, "approved"), finish: eq(t.returns.status, "received"), closed: inArray(t.returns.status, ["done", "rejected", "withdrawn"]) })[tab];

export async function returnList(db: Db, tab: ReturnTab, page: number) {
  const [[counts], rows] = await Promise.all([
    db.select(Object.fromEntries(RETURN_TABS.map(({ key }) => [key, sql<number>`count(*) filter (where ${inReturnTab(key)})::int`])) as Record<ReturnTab, SQL<number>>).from(t.returns),
    db.select({ id: t.returns.id, kind: t.returns.kind, status: t.returns.status, reason: t.returns.reason, refund: t.returns.refund, createdAt: t.returns.createdAt, number: t.orders.number, name: t.orders.name,
      what: sql<string>`(select string_agg(o.name || ' (' || o.colour || ', ' || o.size || ')' || case when r.qty > 1 then ' x ' || r.qty else '' end, ', ') from ${t.returnItems} r join ${t.orderItems} o on o.id = r.order_item_id where r.return_id = ${t.returns.id})` })
      .from(t.returns).innerJoin(t.orders, eq(t.orders.id, t.returns.orderId)).where(inReturnTab(tab)).orderBy(tab === "closed" ? desc(t.returns.id) : asc(t.returns.id)).limit(PAGE).offset((page - 1) * PAGE),
  ]);
  return { counts, rows, total: counts[tab] };
}

export async function returnDetail(db: Db, id: number) {
  const [row] = await db.select({ orderId: t.returns.orderId }).from(t.returns).where(eq(t.returns.id, id));
  if (!row) return null;
  const [order] = await db.select().from(t.orders).where(eq(t.orders.id, row.orderId));
  const [items, all] = await Promise.all([db.select().from(t.orderItems).where(eq(t.orderItems.orderId, row.orderId)).orderBy(t.orderItems.id), returnsOf(db, row.orderId)]);
  return { order, items, back: all.find((r) => r.id === id)! };
}

/* ---------- Stock ---------- */

/** Pieces still on the shelf but already promised: orders not sent yet, and new sizes kept for an exchange. */
export async function promised(db: Db | Tx, variantIds?: number[]): Promise<Map<number, number>> {
  if (variantIds && !variantIds.length) return new Map();
  const a = await db.select({ id: t.orderItems.variantId, n: sql<number>`sum(${t.orderItems.qty})::int` }).from(t.orderItems).innerJoin(t.orders, eq(t.orders.id, t.orderItems.orderId)).where(and(inArray(t.orders.status, ["awaiting_payment", "placed", "packed"]), variantIds && inArray(t.orderItems.variantId, variantIds))).groupBy(t.orderItems.variantId);
  const b = await db.select({ id: t.returnItems.newVariantId, n: sql<number>`sum(${t.returnItems.qty})::int` }).from(t.returnItems).innerJoin(t.returns, eq(t.returns.id, t.returnItems.returnId)).where(and(isNotNull(t.returnItems.newVariantId), inArray(t.returns.status, ["requested", "approved", "received"]), variantIds && inArray(t.returnItems.newVariantId, variantIds))).groupBy(t.returnItems.newVariantId);
  const all = new Map(a.map((x) => [x.id, x.n]));
  for (const x of b) all.set(x.id!, (all.get(x.id!) ?? 0) + x.n);
  return all;
}

export const STOCK_SHOW = [{ key: "all", name: "All products" }, { key: "low", name: "Running low" }, { key: "out", name: "Sold out in a size" }] as const;
export type StockShow = (typeof STOCK_SHOW)[number]["key"];
const STOCK_PAGE = 10;

export async function stockList(db: Db, { q, category, show, page }: { q: string; category: string; show: StockShow; page: number }) {
  const some = (w: SQL) => sql`exists (select 1 from ${t.variants} where ${t.variants.productId} = ${t.products.id} and ${t.variants.active} and ${w})`;
  const where = and(eq(t.products.active, true), q ? or(ilike(t.products.name, like(q)), ilike(t.products.id, like(q.split("-")[0]))) : undefined, category ? eq(t.products.category, category) : undefined,
    show === "low" ? some(sql`${t.variants.stock} between 1 and ${store.lowStock}`) : show === "out" ? some(sql`${t.variants.stock} = 0`) : undefined);
  const [total, rows] = await Promise.all([db.$count(t.products, where), db.select({ id: t.products.id, name: t.products.name, category: t.products.category }).from(t.products).where(where).orderBy(t.products.name).limit(STOCK_PAGE).offset((page - 1) * STOCK_PAGE)]);
  const variants = rows.length ? await db.select().from(t.variants).where(and(inArray(t.variants.productId, rows.map((r) => r.id)), eq(t.variants.active, true))).orderBy(t.variants.colourOrder, t.variants.sizeOrder) : [];
  const kept = await promised(db, variants.map((v) => v.id));
  return { total, pages: Math.ceil(total / STOCK_PAGE), products: rows.map((p) => ({ ...p, variants: variants.filter((v) => v.productId === p.id).map((v) => ({ id: v.id, productId: v.productId, colour: v.colour, size: v.size, stock: v.stock, kept: kept.get(v.id) ?? 0 })) })) };
}
export type StockProduct = Awaited<ReturnType<typeof stockList>>["products"][number];

export async function moveList(db: Db, { variantId, productId, reason, page }: { variantId?: number; productId?: string; reason?: string; page: number }) {
  const where = and(variantId ? eq(t.stockMoves.variantId, variantId) : undefined, productId ? eq(t.variants.productId, productId) : undefined, reason && (t.MOVE_REASON as readonly string[]).includes(reason) ? eq(t.stockMoves.reason, reason as (typeof t.MOVE_REASON)[number]) : undefined);
  const from = () => db.select({ n: sql<number>`count(*)::int` }).from(t.stockMoves).innerJoin(t.variants, eq(t.variants.id, t.stockMoves.variantId)).where(where);
  const [[{ n }], rows] = await Promise.all([from(), db.select({ id: t.stockMoves.id, change: t.stockMoves.change, left: t.stockMoves.left, reason: t.stockMoves.reason, note: t.stockMoves.note, by: t.stockMoves.by, at: t.stockMoves.at, productId: t.variants.productId, colour: t.variants.colour, size: t.variants.size, name: t.products.name, order: t.orders.number })
    .from(t.stockMoves).innerJoin(t.variants, eq(t.variants.id, t.stockMoves.variantId)).innerJoin(t.products, eq(t.products.id, t.variants.productId)).leftJoin(t.orders, eq(t.orders.id, t.stockMoves.orderId)).where(where).orderBy(desc(t.stockMoves.id)).limit(PAGE).offset((page - 1) * PAGE)]);
  return { rows, total: n };
}

/* ---------- Products ---------- */

export const PRODUCT_SORT = [{ key: "new", name: "Newest first" }, { key: "name", name: "Name" }, { key: "low", name: "Least stock first" }, { key: "sold", name: "Most sold in 30 days" }, { key: "price", name: "Highest price" }] as const;
export const PRODUCT_SHOW = [{ key: "all", name: "All" }, { key: "on", name: "In the shop" }, { key: "off", name: "Hidden" }, { key: "sale", name: "On sale" }, { key: "nophoto", name: "No photo yet" }, { key: "nohsn", name: "No HSN code" }, { key: "nocost", name: "No cost filled in" }] as const;
export type ProductSort = (typeof PRODUCT_SORT)[number]["key"];
export type ProductShow = (typeof PRODUCT_SHOW)[number]["key"];

export async function productList(db: Db, { q, category, show, sort, page }: { q: string; category: string; show: ProductShow; sort: ProductSort; page: number }) {
  const stock = sql<number>`(select coalesce(sum(v.stock), 0)::int from ${t.variants} v where v.product_id = ${PRODUCT} and v.active)`;
  const photo = sql<number | null>`(select f.id from ${t.photos} f where f.product_id = ${PRODUCT} order by f.place, f.id limit 1)`;
  const sold = sql<number>`(select coalesce(sum(i.qty), 0)::int from ${t.orderItems} i join ${t.orders} o on o.id = i.order_id where i.product_id = ${PRODUCT} and o.status not in ('awaiting_payment', 'expired', 'cancelled') and o.created_at >= ${startOf(addDays(dayOf(Date.now()), -29)).toISOString()}::timestamptz)`;
  const where = and(q ? or(ilike(t.products.name, like(q)), ilike(t.products.fabric, like(q)), ilike(t.products.brand, like(q)), ilike(t.products.id, like(q.split("-")[0]))) : undefined, category ? eq(t.products.category, category) : undefined,
    { all: undefined, on: eq(t.products.active, true), off: eq(t.products.active, false), sale: isNotNull(t.products.mrp), nophoto: sql`${photo} is null`, nohsn: isNull(t.products.hsn), nocost: isNull(t.products.cost) }[show]);
  const order = { new: [desc(t.products.createdAt), desc(t.products.id)], name: [asc(t.products.name)], low: [asc(stock), asc(t.products.name)], sold: [desc(sold), asc(t.products.name)], price: [desc(t.products.price), asc(t.products.name)] }[sort];
  const [total, rows] = await Promise.all([db.$count(t.products, where), db.select({ id: t.products.id, name: t.products.name, category: t.products.category, price: t.products.price, mrp: t.products.mrp, active: t.products.active, stock, photo, sold,
    firstColour: sql<string>`(select v.colour from ${t.variants} v where v.product_id = ${PRODUCT} order by v.active desc, v.colour_order limit 1)`, colours: sql<number>`(select count(distinct v.colour)::int from ${t.variants} v where v.product_id = ${PRODUCT} and v.active)` }).from(t.products).where(where).orderBy(...order).limit(PAGE).offset((page - 1) * PAGE)]);
  return { rows, total };
}
export type ProductRow = Awaited<ReturnType<typeof productList>>["rows"][number];

export async function productDetail(db: Db, id: string) {
  const [product] = await db.select().from(t.products).where(eq(t.products.id, id));
  if (!product) return null;
  const [variants, photos] = await Promise.all([
    db.select().from(t.variants).where(eq(t.variants.productId, id)).orderBy(t.variants.colourOrder, t.variants.sizeOrder),
    db.select({ id: t.photos.id, colour: t.photos.colour }).from(t.photos).where(eq(t.photos.productId, id)).orderBy(t.photos.place, t.photos.id),
  ]);
  return { product, variants, photos };
}

/* ---------- What needs doing ---------- */

export async function toDo(db: Db) {
  const on = and(eq(t.products.active, true), eq(t.variants.active, true));
  const [[o], [r], low, out, noPhoto, read] = await Promise.all([
    db.select({ pack: sql<number>`count(*) filter (where ${eq(t.orders.status, "placed")})::int`, send: sql<number>`count(*) filter (where ${eq(t.orders.status, "packed")})::int`, late: sql<number>`count(*) filter (where ${isLate()})::int`, refund: sql<number>`count(*) filter (where ${eq(t.orders.paymentStatus, "refund_due")})::int` }).from(t.orders).where(or(inArray(t.orders.status, OPEN), eq(t.orders.paymentStatus, "refund_due"))),
    db.select({ ask: sql<number>`count(*) filter (where ${inReturnTab("ask")})::int`, finish: sql<number>`count(*) filter (where ${inReturnTab("finish")})::int` }).from(t.returns).where(notInArray(t.returns.status, ["done", "rejected", "withdrawn"])),
    db.select({ n: sql<number>`count(*)::int` }).from(t.variants).innerJoin(t.products, eq(t.products.id, t.variants.productId)).where(and(on, gt(t.variants.stock, 0), lte(t.variants.stock, store.lowStock))),
    db.select({ n: sql<number>`count(*)::int` }).from(t.variants).innerJoin(t.products, eq(t.products.id, t.variants.productId)).where(and(on, eq(t.variants.stock, 0))),
    db.select({ n: sql<number>`count(*)::int` }).from(t.products).where(and(eq(t.products.active, true), sql`not exists (select 1 from ${t.photos} f where f.product_id = ${t.products.id})`)),
    db.$count(t.reviews, eq(t.reviews.status, "waiting")),
  ]);
  return { ...o, ...r, low: low[0].n, out: out[0].n, noPhoto: noPhoto[0].n, read };
}

export const lowStock = (db: Db, most: number) => db.select({ id: t.variants.id, productId: t.variants.productId, name: t.products.name, colour: t.variants.colour, size: t.variants.size, stock: t.variants.stock }).from(t.variants).innerJoin(t.products, eq(t.products.id, t.variants.productId))
  .where(and(eq(t.products.active, true), eq(t.variants.active, true), lte(t.variants.stock, store.lowStock))).orderBy(t.variants.stock, t.products.name, t.variants.colourOrder, t.variants.sizeOrder).limit(most);

export const expenseList = (db: Db, from: string, to: string) => db.select().from(t.expenses).where(and(sql`${t.expenses.day} between ${from} and ${to}`)).orderBy(desc(t.expenses.day), desc(t.expenses.id));
