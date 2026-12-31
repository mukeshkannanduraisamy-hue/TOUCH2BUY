"use server";

import { refresh } from "next/cache";
import { db } from "@/lib/db";
import { myOrder } from "@/lib/my-order";
import { removeReview, saveReview } from "@/lib/reviews";
import { shopChanged } from "@/lib/shop-changed";

/* A shopper can review only what is in an order this browser placed, or one in their account. myOrder() checks that. */

const LOST = { ok: false, message: "We could not open this order." };
const mine = async (number: unknown, item: unknown) => (db && typeof number === "string" && typeof item === "number" && Number.isInteger(item) && item > 0 && item < 2 ** 31 ? myOrder(number) : null);
/** Line breaks stay. Everything else that cannot be seen goes. */
const clean = (v: unknown) => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").replace(/[^\P{C}\n]/gu, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, 1001) || null : null);

export async function sendReview(number: unknown, item: unknown, form: FormData): Promise<{ ok: boolean; message?: string }> {
  const found = await mine(number, item);
  if (!db || !found) return LOST;
  const r = await saveReview(db, found.order, item as number, { stars: Number(form.get("stars")), text: clean(form.get("text")) });
  if (!r.ok) return r;
  /* Changing a review takes the old one out of the shop. */
  shopChanged();
  refresh();
  return { ok: true };
}

export async function deleteReview(number: unknown, item: unknown): Promise<{ ok: boolean; message?: string }> {
  const found = await mine(number, item);
  if (!db || !found) return LOST;
  const r = await removeReview(db, found.order.id, item as number);
  if (!r.ok) return r;
  shopChanged();
  refresh();
  return { ok: true };
}
