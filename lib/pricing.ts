import { store } from "./config.ts";
import { checkPincode, type DeliveryResult } from "./delivery.ts";
import { inr } from "./format.ts";
import { pictureOf } from "./pictures.ts";
import type { BagLine, Product, ProductPhoto } from "./types.ts";

/* The one place a bag is priced. The bag page, checkout and the saved order all use it, so they cannot disagree. */

export type Coupon = { code: string; kind: "percent" | "amount"; value: number; minOrder: number; maxDiscount?: number | null; startsAt?: Date | null; endsAt?: Date | null; maxUses?: number | null; used?: number; active?: boolean };

export type QuoteLine = Pick<Product, "id" | "slug" | "name" | "price" | "mrp"> & {
  colour: string;
  size: string;
  /** What can be bought now: never more than is in stock. 0 means sold out. */
  qty: number;
  asked: number;
  available: number;
  photo?: ProductPhoto;
};

export type Quote = {
  lines: QuoteLine[];
  /** Lines for products that are no longer sold. */
  gone: number;
  itemsTotal: number;
  coupon: { code: string; discount: number } | null;
  couponError: string | null;
  deliveryFee: number;
  total: number;
  delivery: DeliveryResult | null;
  /** Null when Cash on Delivery is allowed, otherwise the reason it is not. */
  codBlocked: string | null;
};

export function couponDiscount(c: Coupon | null | undefined, itemsTotal: number, now: number): { discount: number } | { error: string } {
  if (!c || c.active === false || (c.startsAt && c.startsAt.getTime() > now)) return { error: "We don’t recognise that code" };
  if (c.endsAt && c.endsAt.getTime() < now) return { error: "That code has expired" };
  if (c.maxUses != null && (c.used ?? 0) >= c.maxUses) return { error: "That code has been used up" };
  if (itemsTotal < c.minOrder) return { error: `${c.code} needs items worth ${inr(c.minOrder)} or more` };
  const full = c.kind === "percent" ? Math.floor((itemsTotal * c.value) / 100) : c.value;
  return { discount: Math.min(full, c.maxDiscount ?? full, itemsTotal) };
}

export function priceBag(bag: BagLine[], products: Product[], options: { coupon?: Coupon | null; couponCode?: string; pincode?: string; now: number }): Quote {
  const lines: QuoteLine[] = [];
  let gone = 0;
  for (const l of bag) {
    const p = products.find((x) => x.id === l.id);
    const available = p?.stock[l.colour]?.[l.size];
    if (!p || available === undefined) { gone += 1; continue; }
    lines.push({ id: p.id, slug: p.slug, name: p.name, price: p.price, mrp: p.mrp, photo: pictureOf(p, l.colour), colour: l.colour, size: l.size, available, asked: l.qty, qty: Math.min(l.qty, available, store.maxQty) });
  }
  const itemsTotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
  const tried = options.couponCode ? couponDiscount(options.coupon, itemsTotal, options.now) : null;
  const coupon = tried && "discount" in tried ? { code: options.coupon!.code, discount: tried.discount } : null;
  /* Free delivery goes by the price of the items, so using a coupon never adds a delivery charge. */
  const deliveryFee = itemsTotal === 0 || itemsTotal > store.freeDeliveryOver ? 0 : store.deliveryFee;
  const total = itemsTotal - (coupon?.discount ?? 0) + deliveryFee;
  const delivery = options.pincode ? checkPincode(options.pincode, total, options.now) : null;
  return {
    lines, gone, itemsTotal, coupon, couponError: tried && "error" in tried ? tried.error : null, deliveryFee, total, delivery,
    codBlocked: total > store.codLimit ? `For orders up to ${inr(store.codLimit)}` : delivery?.status === "ok" && !delivery.cod ? `Not offered in ${delivery.to}` : null,
  };
}
