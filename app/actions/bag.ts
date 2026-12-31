"use server";

import { readBag, readCode } from "@/lib/bag-input";
import { getLiveProducts, getProducts } from "@/lib/catalogue";
import { db } from "@/lib/db";
import { findCoupon } from "@/lib/orders";
import { priceBag, type Quote } from "@/lib/pricing";
import { onlineReady } from "@/lib/razorpay";
import { coupons as sampleCoupons } from "@/lib/sample-data";
import { similarTo } from "@/lib/similar";
import type { Product } from "@/lib/types";

export type BagQuote = Quote & { /** False while there is no database to save orders in. */ open: boolean; /** False while Razorpay keys are missing. */ online: boolean };

/** Prices the bag. The browser sends what is in it, never what it costs. */
export async function quoteBag(rawLines: unknown, rawCode?: unknown, rawPincode?: unknown): Promise<BagQuote> {
  const lines = readBag(rawLines);
  const couponCode = readCode(rawCode);
  const pincode = typeof rawPincode === "string" ? rawPincode.slice(0, 6) : "";
  const [products, coupon] = await Promise.all([
    getLiveProducts([...new Set(lines.map((l) => l.id))]),
    couponCode ? (db ? findCoupon(db, couponCode) : sampleCoupons.find((c) => c.code === couponCode) ?? null) : null,
  ]);
  return { ...priceBag(lines, products, { coupon, couponCode, pincode, now: Date.now() }), open: db !== null, online: onlineReady };
}

/** Wishlist products, newest saved first. Products no longer sold are left out. */
export async function getSaved(rawIds: unknown): Promise<Product[]> {
  const ids = Array.isArray(rawIds) ? [...new Set(rawIds.slice(-200).filter((x): x is string => typeof x === "string" && x.length <= 60))] : [];
  const products = await getLiveProducts(ids);
  return ids.reverse().flatMap((id) => products.find((p) => p.id === id) ?? []);
}

/** Pieces like the ones someone looked at, newest look last. Nothing about it is kept. */
export async function getPicks(rawIds: unknown): Promise<{ like: string; products: Product[] }> {
  const ids = Array.isArray(rawIds) ? rawIds.slice(-10).filter((x): x is string => typeof x === "string" && x.length <= 60) : [];
  const all = await getProducts(), seen = ids.flatMap((id) => all.find((p) => p.id === id) ?? []);
  return { like: seen.at(-1)?.name ?? "", products: seen.length ? similarTo(all, seen, 4) : [] };
}
