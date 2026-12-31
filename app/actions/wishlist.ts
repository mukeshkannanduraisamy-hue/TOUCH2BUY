"use server";

import { syncWishes } from "@/lib/accounts";
import { me } from "@/lib/auth";
import { store } from "@/lib/config";
import { db } from "@/lib/db";

const ids = (raw: unknown) => (Array.isArray(raw) ? raw.slice(-store.maxWishes).filter((x): x is string => typeof x === "string" && x.length > 0 && x.length <= 60) : []);

/** Adds and removes in the wishlist of whoever is signed in, and gives it back. Null for someone who is not. */
export async function syncMyWishes(add: unknown, remove: unknown): Promise<string[] | null> {
  const customer = await me();
  return db && customer ? syncWishes(db, customer.id, ids(add), ids(remove)) : null;
}
