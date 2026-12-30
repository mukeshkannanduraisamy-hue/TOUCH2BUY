"use server";

import { isDrawn } from "@/lib/catalogue";
import { connectionId, scramble } from "@/lib/connection";
import { db } from "@/lib/db";
import { allowed } from "@/lib/limits";
import { trackOrder, type Tracked } from "@/lib/orders";
import { pictureOf } from "@/lib/pictures";
import type { ProductPhoto } from "@/lib/types";

export type TrackResult = { problem?: string; number: string; order?: Omit<Tracked, "items"> & { items: (Tracked["items"][number] & { photo?: ProductPhoto })[] } } | null;

/** Anyone can call this, so it is limited, and a wrong number and a wrong mobile get the same answer. */
export async function track(_: TrackResult, form: FormData): Promise<TrackResult> {
  const raw = (k: string) => { const v = form.get(k); return typeof v === "string" ? v.slice(0, 40) : ""; };
  const letters = raw("number").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const number = letters.length === 8 ? `${letters.slice(0, 4)}-${letters.slice(4)}` : raw("number");
  const mobile = raw("mobile").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  if (letters.length !== 8) return { number, problem: "Enter the 8 letters and numbers of your order number, such as QZQJ-2WSH." };
  if (!/^[6-9]\d{9}$/.test(mobile)) return { number, problem: "Enter the 10-digit mobile number you gave with the order." };
  if (!db) return { number, problem: "Tracking opens when the store starts taking orders." };
  const from = await connectionId();
  const ok = await allowed(db, [{ key: `track:order:${scramble(number)}`, most: 10, minutes: 60 }, ...(from ? [{ key: `track:from:${from}`, most: 30, minutes: 60 }] : [])]);
  if (!ok) return { number, problem: "That was tried too many times. Wait an hour, or contact us with your order number." };
  const order = await trackOrder(db, number, mobile);
  if (!order) return { number, problem: "No order matches that order number and mobile number. Check both and try again." };
  return { number, order: { ...order, items: order.items.map((i) => ({ ...i, photo: pictureOf({ id: i.productId, name: i.name, category: "", drawn: isDrawn(i.productId, i.colour) }, i.colour) })) } };
}
