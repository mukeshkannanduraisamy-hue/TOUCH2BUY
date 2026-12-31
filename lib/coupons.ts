import { desc, eq } from "drizzle-orm";
import { addDays, dayOf, isDay, longDay, startOf } from "./dates.ts";
import * as t from "./db/schema.ts";
import { inr } from "./format.ts";
import type { Db } from "./orders.ts";
import { rupees } from "./products-office.ts";

/* Coupons, as the office makes and changes them. What a coupon takes off a bag is worked out in pricing.ts. */

export type CouponRow = typeof t.coupons.$inferSelect;
export type CouponInput = Omit<CouponRow, "code" | "used" | "active">;

export const couponList = (db: Db) => db.select().from(t.coupons).orderBy(desc(t.coupons.active), t.coupons.code);
export const CODE = /^[A-Z0-9]{3,20}$/;

/** Checks what the form sent. The code itself is checked only for a new coupon, because orders point to it. */
export function checkCoupon(raw: Record<string, unknown>): { value: CouponInput; problem?: undefined } | { value?: undefined; problem: string } {
  const { kind } = raw, value = rupees(raw.value), minOrder = rupees(raw.minOrder), maxDiscount = rupees(raw.maxDiscount), maxUses = rupees(raw.maxUses);
  const from = raw.from || null, until = raw.until || null;
  if (kind !== "percent" && kind !== "amount") return { problem: "Choose percent or rupees." };
  if (!value || (kind === "percent" && value > 100)) return { problem: kind === "percent" ? "Enter a whole number from 1 to 100." : "Enter how many rupees it takes off." };
  if (Number.isNaN(minOrder)) return { problem: "Enter the smallest order in whole rupees, or leave it empty." };
  if (maxDiscount === 0 || Number.isNaN(maxDiscount)) return { problem: "Enter the most it takes off in whole rupees, or leave it empty." };
  if (maxUses === 0 || Number.isNaN(maxUses)) return { problem: "Enter how many orders can use it, or leave it empty." };
  if ((from && !isDay(from)) || (until && !isDay(until))) return { problem: "Choose the days again." };
  if (from && until && from > until) return { problem: "The last day is before the first one." };
  return { value: { kind, value, minOrder: minOrder ?? 0, maxDiscount: kind === "percent" ? maxDiscount : null, maxUses, startsAt: from ? startOf(from as string) : null, /* To the end of the last day. */ endsAt: until ? new Date(+startOf(addDays(until as string, 1)) - 1000) : null } };
}

export async function addCoupon(db: Db, code: string, value: CouponInput): Promise<{ ok: boolean; message?: string }> {
  if (!CODE.test(code)) return { ok: false, message: "Use 3 to 20 letters and numbers for the code, without spaces." };
  const [made] = await db.insert(t.coupons).values({ ...value, code }).onConflictDoNothing().returning({ code: t.coupons.code });
  return made ? { ok: true } : { ok: false, message: `There is already a coupon ${code}. Change that one, or choose another code.` };
}
export const changeCoupon = async (db: Db, code: string, value: Partial<CouponInput> & { active?: boolean }) => (await db.update(t.coupons).set(value).where(eq(t.coupons.code, code)).returning({ code: t.coupons.code })).length > 0;

/** Whether shoppers can use it now, in a few words. */
export function couponState(c: CouponRow, now: number): { works: boolean; words: string } {
  if (!c.active) return { works: false, words: "Switched off" };
  if (c.endsAt && +c.endsAt < now) return { works: false, words: `Ended ${longDay(dayOf(c.endsAt))}` };
  if (c.maxUses !== null && c.used >= c.maxUses) return { works: false, words: "Used up" };
  if (c.startsAt && +c.startsAt > now) return { works: false, words: `Starts ${longDay(dayOf(c.startsAt))}` };
  return { works: true, words: c.endsAt ? `Works until ${longDay(dayOf(c.endsAt))}` : "Works now" };
}
/** 10% off, ₹500 at most, on ₹1,500 or more */
export const couponSays = (c: Pick<CouponRow, "kind" | "value" | "maxDiscount" | "minOrder">) => [`${c.kind === "percent" ? `${c.value}%` : inr(c.value)} off`, c.maxDiscount !== null && `${inr(c.maxDiscount)} at most`, c.minOrder > 0 && `on ${inr(c.minOrder)} or more`].filter(Boolean).join(", ");
