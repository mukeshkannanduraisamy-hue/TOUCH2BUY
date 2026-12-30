"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { shopEdited } from "@/lib/shop-changed";
import { team } from "@/lib/auth";
import { isDay } from "@/lib/dates";
import { expenses, orders } from "@/lib/db/schema";
import { EXPENSE_KINDS } from "@/lib/office-words";
import { plural } from "@/lib/format";
import { refundOrder, sendReturnRefund } from "@/lib/payments";
import { addPhoto, adjustStock, changeMany, checkProduct, photoEarlier, removePhoto, rupees, saveProduct, type Bulk, type ProductErrors } from "@/lib/products-office";
import { cancelOrder, moveOrder, moveReturn } from "@/lib/returns";
import type { Status } from "@/lib/orders";

/* The store office. Every function here starts with team(), which stops anyone who is not on the team, because a Server Action
   can be called directly without opening the page it belongs to. */

export type Done = { ok: boolean; message?: string };
const no = (message: string): Done => ({ ok: false, message });
const text = (form: FormData, key: string, most: number) => { const v = form.get(key); return typeof v === "string" ? v.replace(/\p{C}/gu, " ").trim().slice(0, most) : ""; };
const isId = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/.test(v);
const isNumber = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v > 0 && v < 2 ** 31;
/** Ends every change: the page shows it, and so does the shop when products or stock changed. */
async function finish(r: Done, shop = false): Promise<Done> {
  if (!r.ok) return { ok: false, message: r.message };
  if (shop) await shopEdited();
  refresh();
  return { ok: true, message: r.message };
}

/* ---------- Orders ---------- */

const STEPS: Status[] = ["placed", "packed", "shipped", "out_for_delivery", "delivered"];

export async function stepOrder(id: unknown, to: unknown): Promise<Done> {
  const { db, by } = await team();
  if (!isId(id) || !STEPS.includes(to as Status)) return no("Reload the page and try again.");
  return finish(await moveOrder(db, id, to as Status, { by }));
}

export async function sendParcel(id: unknown, form: FormData): Promise<Done> {
  const { db, by } = await team();
  if (!isId(id)) return no("Reload the page and try again.");
  const courier = text(form, "courier", 60), trackingNumber = text(form, "tracking", 60).replace(/\s/g, "");
  if (!courier) return no("Enter who is delivering it. The shopper sees this.");
  if (trackingNumber && !/^[A-Za-z0-9/-]{3,60}$/.test(trackingNumber)) return no("The parcel number can have only letters, numbers, - and /.");
  return finish(await moveOrder(db, id, "shipped", { by, courier, trackingNumber: trackingNumber || null }));
}

export async function packMany(ids: unknown): Promise<Done> {
  const { db, by } = await team();
  const list = Array.isArray(ids) ? [...new Set(ids.filter(isId))].slice(0, 100) : [];
  if (!list.length) return no("Choose at least one order.");
  let done = 0;
  for (const id of list) if ((await moveOrder(db, id, "packed", { by })).ok) done++;
  if (!done) return no("These orders have already changed. Reload to see them.");
  return finish({ ok: true, message: `${plural(done, "order", "orders")} marked as packed${done < list.length ? `. ${list.length - done} had already changed` : ""}` });
}

export async function endOrder(id: unknown, form: FormData): Promise<Done> {
  const { db, by } = await team();
  if (!isId(id)) return no("Reload the page and try again.");
  const note = text(form, "why", 200);
  if (!note) return no("Write why, so the team knows later.");
  const r = await cancelOrder(db, id, { by, note });
  if (!r.ok) return no(r.message);
  const owed = r.order.paymentStatus === "refund_due";
  const sent = owed && (await refundOrder(db, r.order));
  return finish({ ok: true, message: !owed ? "Order cancelled" : sent ? "Order cancelled and the money sent back" : "Order cancelled, but the refund did not go through. Try it again from this page." }, true);
}

export async function retryRefund(id: unknown): Promise<Done> {
  const { db } = await team();
  if (!isId(id)) return no("Reload the page and try again.");
  const [order] = await db.select().from(orders).where(eq(orders.id, id));
  if (!order || order.paymentStatus !== "refund_due") return no("This refund has already been sent. Reload to see it.");
  return (await refundOrder(db, order)) ? finish({ ok: true }) : no("Razorpay did not accept the refund. Check your Razorpay balance, then try again.");
}

export async function noteOrder(id: unknown, form: FormData): Promise<Done> {
  const { db } = await team();
  if (!isId(id)) return no("Reload the page and try again.");
  await db.update(orders).set({ teamNote: text(form, "note", 500) || null }).where(eq(orders.id, id));
  return finish({ ok: true });
}

/* ---------- Returns ---------- */

export async function approveReturn(id: unknown): Promise<Done> {
  const { db, by } = await team();
  return isNumber(id) ? finish(await moveReturn(db, id, "approved", { by })) : no("Reload the page and try again.");
}

export async function rejectReturn(id: unknown, form: FormData): Promise<Done> {
  const { db, by } = await team();
  const answer = text(form, "answer", 400);
  if (!isNumber(id)) return no("Reload the page and try again.");
  if (answer.length < 5) return no("Write the reason. The shopper reads it on their order page.");
  return finish(await moveReturn(db, id, "rejected", { by, answer }), true);
}

export async function receiveReturn(id: unknown, form: FormData): Promise<Done> {
  const { db, by } = await team();
  if (!isNumber(id)) return no("Reload the page and try again.");
  return finish(await moveReturn(db, id, "received", { by, restock: form.getAll("good").map(Number).filter(isNumber) }), true);
}

/** Sends the money for a return, or says that the new size has been sent. */
export async function finishReturn(id: unknown, form: FormData): Promise<Done> {
  const { db, by } = await team();
  if (!isNumber(id)) return no("Reload the page and try again.");
  if (form.get("kind") === "exchange") return finish(await moveReturn(db, id, "done", { by }));
  return finish(await sendReturnRefund(db, id, by, text(form, "ref", 60).replace(/\s/g, "") || null));
}

/* ---------- Products ---------- */

export type SavedProduct = { ok: true; id: string; message: string } | { ok: false; errors?: ProductErrors; message?: string };

export async function saveOneProduct(id: unknown, raw: unknown): Promise<SavedProduct> {
  const { db } = await team();
  if ((id !== null && typeof id !== "string") || typeof raw !== "object" || raw === null) return { ok: false, message: "Reload the page and try again." };
  const { value, errors } = checkProduct(raw as Record<string, unknown>);
  if (errors) return { ok: false, errors };
  const r = await saveProduct(db, id, value);
  if (!r.ok) return r;
  await shopEdited();
  refresh();
  return { ok: true, id: r.id, message: r.parked ? `Saved. ${plural(r.parked, "piece", "pieces")} in colours or sizes you took off ${r.parked === 1 ? "is" : "are"} kept, but not for sale.` : "Product saved" };
}

export async function changeProducts(ids: unknown, what: unknown, percent?: unknown): Promise<Done> {
  const { db } = await team();
  const list = Array.isArray(ids) ? [...new Set(ids.filter((x): x is string => typeof x === "string" && x.length < 20))].slice(0, 100) : [];
  if (!list.length) return no("Choose at least one product.");
  const change: Bulk | null = what === "show" || what === "hide" || what === "end-sale" ? { do: what } : what === "sale" && typeof percent === "number" && Number.isInteger(percent) && percent >= 5 && percent <= 80 ? { do: "sale", percent } : null;
  if (!change) return no("Enter a whole number from 5 to 80.");
  const n = await changeMany(db, list, change);
  const did = { show: "put in the shop", hide: "hidden from the shop", "end-sale": "back to full price", sale: `now ${percent}% off` }[change.do];
  return finish({ ok: true, message: n ? `${plural(n, "product", "products")} ${did}` : "Nothing needed changing" }, true);
}

export async function uploadPhoto(productId: unknown, colour: unknown, form: FormData): Promise<Done> {
  const { db } = await team();
  const file = form.get("photo");
  if (typeof productId !== "string" || (colour !== null && typeof colour !== "string") || !(file instanceof Blob)) return no("Choose a photo.");
  return finish(await addPhoto(db, productId, colour, Buffer.from(await file.arrayBuffer())), true);
}
export async function movePhoto(id: unknown): Promise<Done> {
  const { db } = await team();
  if (!isNumber(id)) return no("Reload the page and try again.");
  await photoEarlier(db, id);
  return finish({ ok: true }, true);
}
export async function deletePhoto(id: unknown): Promise<Done> {
  const { db } = await team();
  if (!isNumber(id)) return no("Reload the page and try again.");
  return (await removePhoto(db, id)) ? finish({ ok: true }, true) : no("This photo was already deleted.");
}

/* ---------- Stock and expenses ---------- */

export async function changeStock(variantId: unknown, form: FormData): Promise<Done> {
  const { db, by } = await team();
  const how = form.get("how"), typed = text(form, "number", 8);
  if (!isNumber(variantId) || (how !== "received" && how !== "damaged" && how !== "counted")) return no("Choose what happened.");
  const r = await adjustStock(db, variantId, { how, number: /^\d+$/.test(typed) ? Number(typed) : NaN, note: text(form, "note", 200) || null, by });
  return r.ok ? finish({ ok: true, message: `Saved. ${r.stock} for sale` }, true) : no(r.message);
}

export async function addExpense(form: FormData): Promise<Done> {
  const { db, by } = await team();
  const day = form.get("day"), kind = text(form, "kind", 40), amount = rupees(form.get("amount"));
  if (!isDay(day)) return no("Choose the day it was paid.");
  if (!EXPENSE_KINDS.includes(kind)) return no("Choose what it was for.");
  if (!amount) return no("Enter the amount in whole rupees.");
  await db.insert(expenses).values({ day, kind, amount, note: text(form, "note", 200) || null, by });
  return finish({ ok: true });
}
export async function removeExpense(id: unknown): Promise<Done> {
  const { db } = await team();
  if (!isNumber(id)) return no("Reload the page and try again.");
  const gone = await db.delete(expenses).where(eq(expenses.id, id)).returning({ id: expenses.id });
  return gone.length ? finish({ ok: true }) : no("This was already deleted.");
}
