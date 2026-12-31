import { and, asc, desc, eq, inArray, isNull, lt, notInArray, or } from "drizzle-orm";
import { store } from "./config.ts";
import * as t from "./db/schema.ts";
import { sizeText } from "./format.ts";
import { refundFor } from "./return-rules.ts";
export { refundFor, RETURN_REASONS } from "./return-rules.ts";
import { log, putBack, type Db, type Order, type Tx } from "./orders.ts";
import { moveStock } from "./stock.ts";

export type ReturnRow = typeof t.returns.$inferSelect;
export type ReturnStatus = ReturnRow["status"];
type Item = typeof t.orderItems.$inferSelect;
const DAY = 86_400_000;
const CLOSED: ReturnStatus[] = ["rejected", "withdrawn"];

export async function returnsOf(db: Db | Tx, orderId: string) {
  const rows = await db.select().from(t.returns).where(eq(t.returns.orderId, orderId)).orderBy(asc(t.returns.id));
  const items = rows.length ? await db.select({ id: t.returnItems.id, returnId: t.returnItems.returnId, orderItemId: t.returnItems.orderItemId, qty: t.returnItems.qty, restocked: t.returnItems.restocked, newVariantId: t.returnItems.newVariantId, newSize: t.variants.size }).from(t.returnItems).leftJoin(t.variants, eq(t.variants.id, t.returnItems.newVariantId)).where(inArray(t.returnItems.returnId, rows.map((r) => r.id))).orderBy(asc(t.returnItems.id)) : [];
  return rows.map((r) => ({ ...r, items: items.filter((i) => i.returnId === r.id) }));
}
export type ReturnOf = Awaited<ReturnType<typeof returnsOf>>[number];

/** What can still be sent back, and until when. */
export async function returnable(db: Db | Tx, order: Order, now = Date.now()) {
  /* One after the other: inside a transaction there is only one connection. */
  const items = await db.select().from(t.orderItems).where(eq(t.orderItems.orderId, order.id)).orderBy(t.orderItems.id);
  const asked = await returnsOf(db, order.id);
  const [end] = await db.select({ at: t.orderEvents.at }).from(t.orderEvents).where(and(eq(t.orderEvents.orderId, order.id), eq(t.orderEvents.status, "delivered"))).orderBy(desc(t.orderEvents.id)).limit(1);
  const sent = (id: number) => asked.filter((r) => !CLOSED.includes(r.status)).flatMap((r) => r.items).filter((i) => i.orderItemId === id).reduce((a, i) => a + i.qty, 0);
  const left = items.map((i) => ({ ...i, left: i.qty - sent(i.id) }));
  const until = order.status === "delivered" && end ? end.at.getTime() + store.returnDays * DAY : null;
  return { items: left, asked, until, late: until !== null && now > until, open: until !== null && now <= until && left.some((i) => i.left > 0) };
}

export type AskReturn = { kind: "refund" | "exchange"; reason: string; comment: string | null; upi: string | null; items: { id: number; qty: number; size?: string }[] };
type Answer = { ok: true; id: number } | { ok: false; message: string };
const no = (message: string) => ({ ok: false, message }) as const;

export async function askReturn(db: Db, orderId: string, ask: AskReturn, now = Date.now()): Promise<Answer> {
  return db.transaction(async (tx) => {
    /* One request at a time for each order, so the same piece cannot be sent back twice. */
    const [order] = await tx.select().from(t.orders).where(eq(t.orders.id, orderId)).for("update");
    if (!order) return no("We could not open this order.");
    const state = await returnable(tx, order, now);
    if (!state.open) return no("This order can no longer be returned.");
    const chosen: (Item & { back: number; size2?: string })[] = [];
    for (const { id, qty, size } of ask.items.toSorted((a, b) => a.id - b.id)) {
      const item = state.items.find((i) => i.id === id);
      if (!item || chosen.some((c) => c.id === id) || qty < 1 || qty > item.left) return no("Choose what you want to send back.");
      chosen.push({ ...item, back: qty, size2: size });
    }
    if (!chosen.length) return no("Choose what you want to send back.");
    if (ask.kind === "refund" && order.paymentMethod === "cod" && order.discount < order.itemsTotal && !ask.upi) return no("Enter the UPI ID we should send the money to.");
    /* Every new size is locked before any is kept aside, in the same order as at checkout, so two shoppers cannot block each other. */
    if (ask.kind === "exchange") await tx.select({ id: t.variants.id }).from(t.variants).where(inArray(t.variants.productId, chosen.map((c) => c.productId))).orderBy(t.variants.id).for("update");

    const [row] = await tx.insert(t.returns).values({
      orderId, kind: ask.kind, reason: ask.reason, comment: ask.comment, upi: ask.kind === "refund" && order.paymentMethod === "cod" ? ask.upi : null,
      refund: ask.kind === "refund" ? refundFor(order, state.items.reduce((a, i) => a + i.price * refundedQty(state, i.id), 0), chosen.reduce((a, i) => a + i.price * i.back, 0)) : 0,
      steps: [{ status: "requested", at: new Date(now).toISOString() }], createdAt: new Date(now),
    }).returning();
    for (const c of chosen) {
      let newVariantId: number | null = null;
      if (ask.kind === "exchange") {
        const [v] = await tx.select().from(t.variants).where(and(eq(t.variants.productId, c.productId), eq(t.variants.colour, c.colour), eq(t.variants.size, c.size2 ?? ""), eq(t.variants.active, true))).for("update");
        if (!v || v.size === c.size) throw new Stop("Choose the new size for each piece.");
        if (v.stock < c.back) throw new Stop(`${c.name} in ${sizeText(v.size)} has just sold out. Choose another size, or a refund.`);
        /* Kept aside from this moment, so the new size is still there when the old one arrives. */
        await moveStock(tx, v.id, -c.back, "exchange", { orderId, note: `Kept for exchange ${row.id}` });
        newVariantId = v.id;
      }
      await tx.insert(t.returnItems).values({ returnId: row.id, orderItemId: c.id, qty: c.back, newVariantId });
    }
    return { ok: true, id: row.id } as const;
  }).catch((e) => {
    if (e instanceof Stop) return no(e.message);
    throw e;
  });
}
/** Undoes everything in the request, with a reason to show. */
class Stop extends Error {}
const refundedQty = (state: Awaited<ReturnType<typeof returnable>>, itemId: number) => state.asked.filter((r) => r.kind === "refund" && !CLOSED.includes(r.status)).flatMap((r) => r.items).filter((i) => i.orderItemId === itemId).reduce((a, i) => a + i.qty, 0);

const NEXT: Record<ReturnStatus, ReturnStatus[]> = { requested: ["approved", "rejected", "withdrawn"], approved: ["received", "rejected"], received: ["done"], done: [], rejected: [], withdrawn: [] };

export type MoveReturn = { by?: string; answer?: string; /** Return item numbers that are fit to sell again. */ restock?: number[]; ref?: string };

/** Moves a return on by one step. The stock follows. Never sends money: see sendReturnRefund() in payments.ts. */
export async function moveReturn(db: Db, id: number, to: ReturnStatus, more: MoveReturn = {}, now = Date.now()): Promise<{ ok: boolean; message?: string }> {
  return db.transaction(async (tx) => {
    const [row] = await tx.select().from(t.returns).where(eq(t.returns.id, id)).for("update");
    if (!row || !NEXT[row.status].includes(to)) return no("Someone has already changed this return. Reload to see it.");
    if (to === "done" && row.kind === "refund" && !row.refundedAt) return no("Send the refund first.");
    const items = await tx.select({ id: t.returnItems.id, qty: t.returnItems.qty, newVariantId: t.returnItems.newVariantId, variantId: t.orderItems.variantId }).from(t.returnItems).innerJoin(t.orderItems, eq(t.orderItems.id, t.returnItems.orderItemId)).where(eq(t.returnItems.returnId, id)).orderBy(t.orderItems.variantId);
    if (to === "rejected" || to === "withdrawn") for (const i of items.toSorted((a, b) => (a.newVariantId ?? 0) - (b.newVariantId ?? 0))) if (i.newVariantId) await moveStock(tx, i.newVariantId, i.qty, "exchange", { orderId: row.orderId, by: more.by, note: `Exchange ${id} will not go ahead` });
    if (to === "received") for (const i of items) {
      const good = more.restock?.includes(i.id) ?? false;
      await tx.update(t.returnItems).set({ restocked: good }).where(eq(t.returnItems.id, i.id));
      /* A piece that cannot be sold again comes in and goes straight out as damaged, so the history and the costs both show it. */
      await moveStock(tx, i.variantId, i.qty, "return", { orderId: row.orderId, by: more.by, note: `Return ${id}` });
      if (!good) await moveStock(tx, i.variantId, -i.qty, "damaged", { orderId: row.orderId, by: more.by, note: `Return ${id}, not fit to sell` });
    }
    await tx.update(t.returns).set({ status: to, answer: more.answer ?? row.answer, steps: [...row.steps, { status: to, at: new Date(now).toISOString(), ...(more.by && { by: more.by }) }] }).where(eq(t.returns.id, id));
    return { ok: true };
  });
}

/** Marks the money as sent before it is, so two people pressing the button cannot send it twice. Undone by unclaimRefund when sending fails.
    If the server stopped halfway, there is a time but no reference. After two minutes it can be tried again: Razorpay is asked first whether it was sent. */
export async function claimRefund(db: Db, id: number, ref: string | null, now = Date.now()) {
  const [row] = await db.update(t.returns).set({ refundedAt: new Date(now), refundRef: ref }).where(and(eq(t.returns.id, id), eq(t.returns.status, "received"), eq(t.returns.kind, "refund"), or(isNull(t.returns.refundedAt), and(isNull(t.returns.refundRef), lt(t.returns.refundedAt, new Date(now - 120_000)))))).returning();
  return row ?? null;
}
export const unclaimRefund = (db: Db, id: number) => db.update(t.returns).set({ refundedAt: null, refundRef: null }).where(eq(t.returns.id, id));

/** The bank turned down a refund that had been sent, so the return is waiting for its money again. */
export async function reopenRefund(db: Db, id: number, refundRef: string, now = Date.now()) {
  await db.transaction(async (tx) => {
    const [row] = await tx.select().from(t.returns).where(and(eq(t.returns.id, id), eq(t.returns.refundRef, refundRef))).for("update");
    if (row) await tx.update(t.returns).set({ status: "received", refundedAt: null, refundRef: null, steps: [...row.steps, { status: "refund_failed", at: new Date(now).toISOString() }] }).where(eq(t.returns.id, id));
  });
}

/* ---------- Cancelling and moving an order ---------- */

const FORWARD: Partial<Record<Order["status"], Order["status"][]>> = { placed: ["packed"], packed: ["shipped", "placed"], shipped: ["out_for_delivery", "delivered", "packed"], out_for_delivery: ["delivered", "shipped"] };
export const nextSteps = (status: Order["status"]) => FORWARD[status] ?? [];

export async function moveOrder(db: Db, id: string, to: Order["status"], more: { by: string; courier?: string | null; trackingNumber?: string | null; note?: string | null }, now = Date.now()): Promise<{ ok: boolean; message?: string }> {
  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(t.orders).where(eq(t.orders.id, id)).for("update");
    if (!order || !nextSteps(order.status).includes(to)) return no("Someone has already changed this order. Reload to see it.");
    const cash = to === "delivered" && order.paymentStatus === "due";
    await tx.update(t.orders).set({
      status: to, updatedAt: new Date(now), ...(cash && { paymentStatus: "paid" as const }),
      ...(to === "shipped" && more.courier !== undefined && { courier: more.courier, trackingNumber: more.trackingNumber }),
    }).where(eq(t.orders.id, id));
    await tx.insert(t.orderEvents).values({ orderId: id, status: to, by: more.by, at: new Date(now), note: [more.note, cash && `₹${order.total.toLocaleString("en-IN")} collected in cash`].filter(Boolean).join(". ") || null });
    return { ok: true };
  });
}

/** Shoppers can cancel until the parcel is packed. The team can also cancel one that came back undelivered. */
export async function cancelOrder(db: Db, id: string, more: { by?: string; note: string }, now = Date.now()): Promise<{ ok: true; order: Order } | { ok: false; message: string }> {
  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(t.orders).where(eq(t.orders.id, id)).for("update");
    const allowed: Order["status"][] = more.by ? ["placed", "packed", "shipped", "out_for_delivery"] : ["placed"];
    if (!order || !allowed.includes(order.status)) return no(more.by ? "This order can no longer be cancelled." : "We have already packed this order, so it can no longer be cancelled here. You can return it after delivery, or contact us.");
    await putBack(tx, order, more.by);
    const [saved] = await tx.update(t.orders).set({ status: "cancelled", paymentStatus: order.paymentStatus === "paid" && order.total > 0 ? "refund_due" : order.paymentStatus, updatedAt: new Date(now) }).where(eq(t.orders.id, id)).returning();
    await log(tx, id, "cancelled", more.note, more.by);
    return { ok: true, order: saved };
  });
}

/** Returns waiting for the team, oldest first. */
export const openReturns = (db: Db) => db.$count(t.returns, notInArray(t.returns.status, ["done", ...CLOSED]));
