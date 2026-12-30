import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { me } from "./auth.ts";
import { db } from "./db/index.ts";
import { findOrder, type FullOrder, type Order } from "./orders.ts";

const COOKIE = "order_key";
const NUMBER = /^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/;

/** Lets this browser open this order. The cookie is only sent to the order's own page and cannot be read by scripts. */
export async function rememberOrder(order: Order, key: string) {
  (await cookies()).set({ name: COOKIE, value: key, path: `/order/${order.number}`, httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 60 * 60 * 24 * 60 });
}

export async function myOrder(number: string): Promise<FullOrder | null> {
  /* Whether an order is still held depends on the time now, so never work it out ahead of the request. */
  await connection();
  if (!db || !NUMBER.test(number)) return null;
  return findOrder(db, number, { key: (await cookies()).get(COOKIE)?.value, customerId: (await me())?.id });
}
