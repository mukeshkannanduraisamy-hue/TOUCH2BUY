import { and, desc, eq, gte, inArray, lt, notInArray, sql, sum } from "drizzle-orm";
import { store } from "./config.ts";
import { addDays, dayOf, eachDay, startOf, type Range } from "./dates.ts";
import * as t from "./db/schema.ts";
import { inr } from "./format.ts";
import type { Db } from "./orders.ts";

/* The store's figures. Everything is added up from real orders, returns, stock changes and expenses. Nothing is guessed:
   when something needed for a figure is missing, the figure is left out and the report says what is missing.

   An order counts as a sale on the day it was placed, once it is paid or placed with Cash on Delivery. Cancelled and unpaid
   orders never count. A refund counts on the day it was sent. */

const NOT_SOLD = ["awaiting_payment", "expired", "cancelled"] as const;
export const isSold = notInArray(t.orders.status, [...NOT_SOLD]);
const within = (column: typeof t.orders.createdAt | typeof t.returns.refundedAt | typeof t.stockMoves.at, r: Range) => and(gte(column, startOf(r.from)), lt(column, startOf(addDays(r.to, 1))));

/** The products of which the most pieces were ordered in the last days (today is one of them), most first. */
export async function mostOrdered(db: Db, days: number, limit: number): Promise<string[]> {
  const pieces = sum(t.orderItems.qty);
  const rows = await db.select({ id: t.orderItems.productId }).from(t.orderItems).innerJoin(t.orders, eq(t.orders.id, t.orderItems.orderId))
    .where(and(isSold, gte(t.orders.createdAt, startOf(addDays(dayOf(new Date()), 1 - days))))).groupBy(t.orderItems.productId).orderBy(desc(pieces), t.orderItems.productId).limit(limit);
  return rows.map((r) => r.id);
}

export const gstRate = (unitPrice: number, category: string) => store.gst.fixed[category] ?? (unitPrice <= store.gst.upTo ? store.gst.low : store.gst.high);
/** The GST inside a price that already includes it. */
export const gstIn = (amount: number, rate: number) => (amount * rate) / (100 + rate);

/** One kind of piece in one order, with its share of the coupon and of the delivery charge. */
export type SaleLine = {
  orderId: string; number: string; at: Date; state: string; productId: string; name: string; category: string; colour: string; size: string;
  qty: number; price: number; cost: number | null; hsn: string | null; discount: number; paid: number; delivery: number; rate: number; gst: number;
};

export async function saleLines(db: Db, r: Range): Promise<SaleLine[]> {
  const rows = await db.select({
    orderId: t.orders.id, number: t.orders.number, at: t.orders.createdAt, state: t.orders.state, itemsTotal: t.orders.itemsTotal, orderDiscount: t.orders.discount, fee: t.orders.deliveryFee,
    productId: t.orderItems.productId, name: t.orderItems.name, category: t.products.category, colour: t.orderItems.colour, size: t.orderItems.size, qty: t.orderItems.qty, price: t.orderItems.price,
    /* The cost and the tax code on the day of the sale. If nobody had filled them in by then, today's. */
    cost: sql<number | null>`coalesce(${t.orderItems.cost}, ${t.products.cost})`,
    hsn: sql<string | null>`coalesce(${t.orderItems.hsn}, ${t.products.hsn})`,
  }).from(t.orderItems).innerJoin(t.orders, eq(t.orders.id, t.orderItems.orderId)).innerJoin(t.products, eq(t.products.id, t.orderItems.productId)).where(and(isSold, within(t.orders.createdAt, r))).orderBy(t.orders.createdAt, t.orderItems.id);
  return rows.map(({ itemsTotal, orderDiscount, fee, ...x }) => {
    const share = (x.price * x.qty) / itemsTotal;
    const discount = orderDiscount * share, delivery = fee * share;
    const paid = x.price * x.qty - discount;
    const rate = gstRate(paid / x.qty, x.category);
    /* Delivery is taxed at the rate of what it carries. */
    return { ...x, discount, paid, delivery, rate, gst: gstIn(paid + delivery, rate) };
  });
}

/** Pieces whose money has gone back, with each piece's part of the refund. */
export async function refundLines(db: Db, r: Range) {
  const rows = await db.select({
    returnId: t.returns.id, at: t.returns.refundedAt, refund: t.returns.refund, ref: t.returns.refundRef, number: t.orders.number, itemsTotal: t.orders.itemsTotal, orderDiscount: t.orders.discount,
    productId: t.orderItems.productId, name: t.orderItems.name, category: t.products.category, colour: t.orderItems.colour, size: t.orderItems.size, price: t.orderItems.price, qty: t.returnItems.qty, cost: sql<number | null>`coalesce(${t.orderItems.cost}, ${t.products.cost})`, hsn: sql<string | null>`coalesce(${t.orderItems.hsn}, ${t.products.hsn})`,
  }).from(t.returnItems).innerJoin(t.returns, eq(t.returns.id, t.returnItems.returnId)).innerJoin(t.orderItems, eq(t.orderItems.id, t.returnItems.orderItemId)).innerJoin(t.products, eq(t.products.id, t.orderItems.productId)).innerJoin(t.orders, eq(t.orders.id, t.returns.orderId)).where(within(t.returns.refundedAt, r)).orderBy(t.returns.refundedAt, t.returnItems.id);
  const whole = new Map<number, number>();
  for (const x of rows) whole.set(x.returnId, (whole.get(x.returnId) ?? 0) + x.price * x.qty);
  return rows.map(({ refund, itemsTotal, orderDiscount, ...x }) => {
    const back = (refund * x.price * x.qty) / whole.get(x.returnId)!;
    const rate = gstRate(x.price - (orderDiscount * x.price) / itemsTotal, x.category);
    return { ...x, back, rate, gst: gstIn(back, rate) };
  });
}

export type Figures = { orders: number; sales: number; pieces: number; refunds: number };

/** The headline figures of a period. Sales are what shoppers were charged, delivery included. Refunds are kept apart. */
export async function figures(db: Db, r: Range): Promise<Figures> {
  const [[o], [p], [b]] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int`, sum: sql<number>`coalesce(sum(${t.orders.total}), 0)::int` }).from(t.orders).where(and(isSold, within(t.orders.createdAt, r))),
    db.select({ n: sql<number>`coalesce(sum(${t.orderItems.qty}), 0)::int` }).from(t.orderItems).innerJoin(t.orders, eq(t.orders.id, t.orderItems.orderId)).where(and(isSold, within(t.orders.createdAt, r))),
    db.select({ sum: sql<number>`coalesce(sum(${t.returns.refund}), 0)::int` }).from(t.returns).where(within(t.returns.refundedAt, r)),
  ]);
  return { orders: o.n, sales: o.sum, pieces: p.n, refunds: b.sum };
}

export type DaySales = { day: string; sales: number; orders: number };
export async function dailySales(db: Db, r: Range): Promise<DaySales[]> {
  const day = sql<string>`to_char(${t.orders.createdAt} at time zone 'Asia/Kolkata', 'YYYY-MM-DD')`;
  const rows = await db.select({ day, sales: sql<number>`sum(${t.orders.total})::int`, orders: sql<number>`count(*)::int` }).from(t.orders).where(and(isSold, within(t.orders.createdAt, r))).groupBy(sql`1`);
  const found = new Map(rows.map((x) => [x.day, x]));
  return eachDay(r).map((d) => found.get(d) ?? { day: d, sales: 0, orders: 0 });
}

export type ProductSales = { id: string; name: string; category: string; pieces: number; sales: number; returned: number; cost: number | null };

export function byProduct(lines: SaleLine[], refunds: Awaited<ReturnType<typeof refundLines>>): ProductSales[] {
  const all = new Map<string, ProductSales>();
  for (const l of lines) {
    const p = all.get(l.productId) ?? { id: l.productId, name: l.name, category: l.category, pieces: 0, sales: 0, returned: 0, cost: 0 };
    p.pieces += l.qty; p.sales += l.paid;
    p.cost = p.cost === null || l.cost === null ? null : p.cost + l.cost * l.qty;
    all.set(l.productId, p);
  }
  for (const x of refunds) { const p = all.get(x.productId); if (p) p.returned += x.qty; }
  return [...all.values()].sort((a, b) => b.sales - a.sales || a.name.localeCompare(b.name));
}

export type TaxCode = { hsn: string | null; rate: number; pieces: number; before: number; gst: number };
/** What was sold under each tax code and rate, after refunds. Pieces nobody has given a code are on lines of their own. */
export function byTaxCode(lines: SaleLine[], refunds: Awaited<ReturnType<typeof refundLines>>): TaxCode[] {
  const all = new Map<string, TaxCode>();
  const add = (x: { hsn: string | null; rate: number }, pieces: number, amount: number, gst: number) => {
    const key = `${x.hsn} ${x.rate}`, c = all.get(key) ?? { hsn: x.hsn, rate: x.rate, pieces: 0, before: 0, gst: 0 };
    all.set(key, { ...c, pieces: c.pieces + pieces, before: c.before + amount - gst, gst: c.gst + gst });
  };
  for (const l of lines) add(l, l.qty, l.paid + l.delivery, l.gst);
  for (const x of refunds) add(x, -x.qty, -x.back, -x.gst);
  return [...all.values()].sort((a, b) => Number(!a.hsn) - Number(!b.hsn) || (a.hsn ?? "").localeCompare(b.hsn ?? "") || a.rate - b.rate);
}

export type Report = Awaited<ReturnType<typeof report>>;

export async function report(db: Db, r: Range) {
  const [lines, refunds, lost, spent, paidBy] = await Promise.all([
    saleLines(db, r), refundLines(db, r),
    db.select({ productId: t.variants.productId, name: t.products.name, change: t.stockMoves.change, cost: t.products.cost }).from(t.stockMoves).innerJoin(t.variants, eq(t.variants.id, t.stockMoves.variantId)).innerJoin(t.products, eq(t.products.id, t.variants.productId)).where(and(inArray(t.stockMoves.reason, ["damaged", "counted"]), within(t.stockMoves.at, r))),
    db.select({ kind: t.expenses.kind, sum: sql<number>`sum(${t.expenses.amount})::int` }).from(t.expenses).where(and(gte(t.expenses.day, r.from), sql`${t.expenses.day} <= ${r.to}`)).groupBy(t.expenses.kind).orderBy(sql`2 desc`),
    db.select({ method: t.orders.paymentMethod, status: t.orders.paymentStatus, n: sql<number>`count(*)::int`, sum: sql<number>`sum(${t.orders.total})::int` }).from(t.orders).where(and(isSold, within(t.orders.createdAt, r))).groupBy(t.orders.paymentMethod, t.orders.paymentStatus),
  ]);
  const add = <T>(list: T[], f: (x: T) => number) => list.reduce((a, x) => a + f(x), 0);
  const goods = add(lines, (l) => l.price * l.qty), coupons = add(lines, (l) => l.discount), delivery = add(lines, (l) => l.delivery);
  const refunded = add(refunds, (x) => x.back);
  /* The two rates for clothing are always listed. Others only when something was sold or refunded at them. */
  const { upTo, low, high, fixed } = store.gst;
  const gst = [...new Set([low, high, ...[...lines, ...refunds].map((x) => x.rate)])].map((rate) => {
    const pieces = [...(rate === low ? [`clothing up to ${inr(upTo)}`] : []), ...(rate === high ? [`clothing over ${inr(upTo)}`] : []), ...Object.keys(fixed).filter((c) => fixed[c] === rate && [...lines, ...refunds].some((x) => x.category === c)).map((c) => c.toLowerCase())].join(", ");
    const s = lines.filter((l) => l.rate === rate), b = refunds.filter((x) => x.rate === rate);
    return { rate, on: pieces[0].toUpperCase() + pieces.slice(1), sold: add(s, (l) => l.paid + l.delivery), soldGst: add(s, (l) => l.gst), back: add(b, (x) => x.back), backGst: add(b, (x) => x.gst) };
  });
  const tax = add(gst, (g) => g.soldGst - g.backGst);

  /* Profit needs the cost of every piece it covers. One missing cost would make it look better than it is. */
  const costs = [...lines.map((l) => ({ id: l.productId, name: l.name, cost: l.cost, n: l.qty })), ...refunds.map((x) => ({ id: x.productId, name: x.name, cost: x.cost, n: -x.qty })), ...lost.map((m) => ({ id: m.productId, name: m.name, cost: m.cost, n: -m.change }))];
  const missing = [...new Map(costs.filter((c) => c.cost === null && c.n !== 0).map((c) => [c.id, c.name]))].map(([id, name]) => ({ id, name }));
  const noCode = [...new Map([...lines, ...refunds].filter((x) => !x.hsn).map((x) => [x.productId, x.name]))].map(([id, name]) => ({ id, name }));
  const piecesCost = add(lines, (l) => (l.cost ?? 0) * l.qty) - add(refunds, (x) => (x.cost ?? 0) * x.qty);
  const lostCost = add(lost, (m) => -m.change * (m.cost ?? 0));
  const expenses = add(spent, (e) => e.sum);
  const net = goods - coupons + delivery - refunded;
  return {
    orders: new Set(lines.map((l) => l.orderId)).size, pieces: add(lines, (l) => l.qty), goods, coupons, delivery, refunded, net, gst, tax,
    piecesCost: missing.length ? null : piecesCost, lostCost: missing.length ? null : lostCost, lostPieces: -add(lost, (m) => m.change), expenses, spent, missing,
    profit: missing.length ? null : net - tax - piecesCost - lostCost - expenses,
    products: byProduct(lines, refunds), paidBy, codes: byTaxCode(lines, refunds), noCode,
  };
}

/** How many of each product were sold lately. */
export async function soldSince(db: Db, since: Date): Promise<Map<string, number>> {
  const rows = await db.select({ id: t.orderItems.productId, n: sql<number>`sum(${t.orderItems.qty})::int` }).from(t.orderItems).innerJoin(t.orders, eq(t.orders.id, t.orderItems.orderId)).where(and(isSold, gte(t.orders.createdAt, since))).groupBy(t.orderItems.productId);
  return new Map(rows.map((r) => [r.id, r.n]));
}

/** One line of a spreadsheet file. A cell that starts like a formula gets a leading apostrophe, so opening the file never runs anything. */
export const csvLine = (cells: (string | number | null | undefined)[]) => cells.map((c) => {
  if (typeof c === "number") return String(Math.round(c * 100) / 100);
  const s = c ?? "";
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}).join(",");
