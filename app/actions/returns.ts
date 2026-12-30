"use server";

import { refresh } from "next/cache";
import { shopChanged } from "@/lib/shop-changed";
import { redirect } from "next/navigation";
import { myOrder } from "@/lib/my-order";
import { db } from "@/lib/db";
import { refundOrder } from "@/lib/payments";
import { askReturn, cancelOrder, moveReturn, returnsOf, RETURN_REASONS, type AskReturn } from "@/lib/returns";

/* A shopper can use these only on an order this browser placed, or one in their account. myOrder() checks that. */

const find = async (number: unknown) => (typeof number === "string" ? myOrder(number) : null);

export async function cancelMyOrder(number: unknown): Promise<{ ok: boolean; message?: string }> {
  const mine = await find(number);
  if (!db || !mine) return { ok: false, message: "We could not open this order." };
  const r = await cancelOrder(db, mine.order.id, { note: "Cancelled by the shopper" });
  if (!r.ok) return r;
  await refundOrder(db, r.order);
  shopChanged();
  refresh();
  return { ok: true };
}

export async function requestReturn(number: unknown, raw: { kind?: unknown; reason?: unknown; comment?: unknown; upi?: unknown; items?: unknown }): Promise<{ message: string }> {
  const mine = await find(number);
  if (!db || !mine) return { message: "We could not open this order." };
  const kind = raw?.kind === "exchange" ? "exchange" : raw?.kind === "refund" ? "refund" : null;
  if (!kind) return { message: "Choose a refund or another size." };
  if (typeof raw.reason !== "string" || !RETURN_REASONS.includes(raw.reason)) return { message: "Choose the reason." };
  const upi = typeof raw.upi === "string" ? raw.upi.trim().slice(0, 100) : "";
  if (kind === "refund" && mine.order.paymentMethod === "cod" && !/^[\w.-]{2,64}@[a-zA-Z][a-zA-Z0-9.-]{1,30}$/.test(upi)) return { message: "Enter a UPI ID like name@bank." };
  const items = (Array.isArray(raw.items) ? raw.items.slice(0, 40) : []).flatMap((i): AskReturn["items"] => (i && Number.isInteger(i.id) && Number.isInteger(i.qty) ? [{ id: i.id, qty: i.qty, ...(typeof i.size === "string" && { size: i.size.slice(0, 20) }) }] : []));
  const comment = typeof raw.comment === "string" ? raw.comment.replace(/\p{C}/gu, " ").trim().slice(0, 500) || null : null;
  const r = await askReturn(db, mine.order.id, { kind, reason: raw.reason, comment, upi: upi || null, items });
  if (!r.ok) return { message: r.message };
  if (kind === "exchange") shopChanged();
  redirect(`/order/${mine.order.number}#returns`);
}

export async function withdrawReturn(number: unknown, id: unknown): Promise<{ ok: boolean; message?: string }> {
  const mine = await find(number);
  if (!db || !mine || typeof id !== "number" || !(await returnsOf(db, mine.order.id)).some((r) => r.id === id)) return { ok: false, message: "We could not open this return." };
  const r = await moveReturn(db, id, "withdrawn");
  if (!r.ok) return { ok: false, message: "We are already working on this return. Contact us to stop it." };
  shopChanged();
  refresh();
  return { ok: true };
}
