import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { network } from "./network.ts";

/* "||", not "??": a setting left blank must not become an empty secret, which anyone could sign with. */
const secret = process.env.RAZORPAY_KEY_SECRET || process.env.DATABASE_URL || "";

/** A code that stands for something private. It cannot be turned back, and it differs from store to store. */
export function scramble(text: string) {
  if (!secret) throw new Error("There is no secret to make codes with. Set DATABASE_URL.");
  return createHmac("sha256", secret).update(text).digest("base64url").slice(0, 24);
}

/** A code for the visitor's internet connection, or null. The address itself is never stored, and the code cannot be turned back into it.
    On Vercel this header is written by Vercel, so a visitor cannot choose it. On another host, make sure its proxy does the same. */
export async function connectionId(): Promise<string | null> {
  const from = network((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "");
  return from && secret ? scramble(from) : null;
}
