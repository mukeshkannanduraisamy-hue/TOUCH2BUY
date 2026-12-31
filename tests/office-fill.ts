/* Fills a local test database with two months of made-up orders, so the office pages can be looked at and tested.
   Everything goes through the store's own order code. It refuses any database that is not on this computer.
   TEST_DATABASE_URL=postgres://... node --no-warnings tests/office-fill.ts */
import { randomUUID } from "node:crypto";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq, sql } from "drizzle-orm";
import pg from "pg";
import * as t from "../lib/db/schema.ts";
import { loadProducts, markPaid, placeOrder, type Db } from "../lib/orders.ts";
import { priceBag } from "../lib/pricing.ts";
import { askReturn, cancelOrder, claimRefund, moveOrder, moveReturn } from "../lib/returns.ts";
import { moveStock } from "../lib/stock.ts";

const url = process.env.TEST_DATABASE_URL;
if (!url || !/@(127\.0\.0\.1|localhost)[:/]/.test(url)) throw new Error("TEST_DATABASE_URL must be a database on this computer");
const pool = new pg.Pool({ connectionString: url, max: 4 });
const db: Db = drizzle(pool, { schema: t });

/* The same "random" numbers every time, so two runs can be compared. */
let seed = 7;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2 ** 31; return seed / 2 ** 31; };
const any = <T>(list: readonly T[]) => list[Math.floor(rnd() * list.length)];
const DAY = 86_400_000, HOUR = 3_600_000, now = Date.now();
const NAMES = ["Asha Test", "Meena Test", "Kavya Test", "Divya Test", "Priya Test", "Sana Test", "Ritu Test", "Leela Test", "Nisha Test", "Farah Test"];
const PLACES = [["600020", "Chennai", "Tamil Nadu"], ["560001", "Bengaluru", "Karnataka"], ["110001", "New Delhi", "Delhi"], ["400001", "Mumbai", "Maharashtra"], ["411001", "Pune", "Maharashtra"]];
const by = "owner@example.com";

const variants = await db.select().from(t.variants);
await db.transaction(async (tx) => { for (const v of variants) await moveStock(tx, v.id, 6, "received", { by, note: "Test delivery" }); });
await db.update(t.products).set({ cost: sql`round(coalesce(${t.products.mrp}, ${t.products.price}) * 0.42)::int` });
let n = 0;
for (let days = 62; days >= 0; days--) {
  const orders = days === 0 ? 3 : Math.floor(rnd() * 4) + (days < 30 ? 1 : 0);
  for (let i = 0; i < orders; i++) {
    const at = now - days * DAY - Math.floor(rnd() * 6) * HOUR - (days === 0 ? 0 : HOUR);
    const products = (await loadProducts(db)).filter((p) => Object.values(p.stock).some((s) => Object.values(s).some((k) => k > 2)));
    const lines = Array.from({ length: rnd() < 0.3 ? 2 : 1 }, () => { const p = any(products); const open = p.colours.flatMap((c) => Object.entries(p.stock[c]).filter(([, k]) => k > 2).map(([s]) => [c, s])); const [colour, size] = any(open); return { id: p.id, colour, size, qty: rnd() < 0.15 ? 2 : 1 }; }).filter((l, k, all) => all.findIndex((x) => x.id === l.id && x.colour === l.colour && x.size === l.size) === k);
    const [pincode, city, state] = any(PLACES);
    const code = rnd() < 0.2 ? "SAMPLE10" : "";
    const [coupon] = code ? await db.select().from(t.coupons).where(eq(t.coupons.code, code)) : [];
    const quote = priceBag(lines, products, { coupon, couponCode: code, pincode, now: at });
    const method = quote.total > 5000 || rnd() < 0.5 ? "online" as const : "cod" as const;
    const placed = await placeOrder(db, { attempt: randomUUID(), lines, method, couponCode: quote.coupon ? code : "", expectedTotal: quote.total, address: { name: any(NAMES), mobile: String(9000000000 + Math.floor(rnd() * 9e8)), email: null, line1: `${Math.floor(rnd() * 90) + 1} Test House`, line2: "Test Street", landmark: null, city, state, pincode } }, at);
    if (!placed.ok) { console.log("Not placed:", placed.reason, "message" in placed && placed.message); continue; }
    const id = placed.order.id; n++;
    await db.update(t.orderEvents).set({ at: new Date(at) }).where(eq(t.orderEvents.orderId, id));
    if (method === "online") {
      const razorpayOrderId = `order_fill${n}`;
      await db.update(t.orders).set({ razorpayOrderId }).where(eq(t.orders.id, id));
      if (rnd() < 0.12) continue;
      await markPaid(db, { razorpayOrderId, paymentId: `pay_fill${n}`, amount: placed.order.total * 100 }, at + 60_000);
    }
    if (rnd() < 0.05) { await cancelOrder(db, id, { note: "Cancelled by the shopper" }, at + HOUR); await db.update(t.orders).set({ paymentStatus: sql`case when payment_status = 'refund_due' then 'refunded' else payment_status end` }).where(eq(t.orders.id, id)); continue; }
    if (days < 1) continue;
    await moveOrder(db, id, "packed", { by }, at + 5 * HOUR);
    if (days < 2) continue;
    await moveOrder(db, id, "shipped", { by, courier: any(["Delhivery", "Blue Dart", "India Post"]), trackingNumber: `TEST${100000 + n}` }, at + DAY);
    if (days < 5) continue;
    if (rnd() < 0.03) continue;
    await moveOrder(db, id, "delivered", { by }, at + 4 * DAY);
    if (rnd() < 0.18) {
      const [item] = await db.select().from(t.orderItems).where(eq(t.orderItems.orderId, id));
      const asked = await askReturn(db, id, { kind: "refund", reason: any(["The size does not fit", "It looks different from the picture", "I changed my mind"]), comment: rnd() < 0.5 ? "The shoulders are too wide for me." : null, upi: "test@okbank", items: [{ id: item.id, qty: 1 }] }, at + 5 * DAY);
      if (!asked.ok || days < 7) continue;
      await moveReturn(db, asked.id, "approved", { by }, at + 6 * DAY);
      if (days < 11) continue;
      const parts = await db.select().from(t.returnItems).where(eq(t.returnItems.returnId, asked.id));
      await moveReturn(db, asked.id, "received", { by, restock: rnd() < 0.8 ? parts.map((x) => x.id) : [] }, at + 9 * DAY);
      if (days < 14) continue;
      await claimRefund(db, asked.id, `TESTREF${n}`, at + 10 * DAY);
      await moveReturn(db, asked.id, "done", { by }, at + 10 * DAY);
    }
  }
}
/* Stock moves carry today's date from the code above. Move them to the day of their order. */
await db.execute(sql`update stock_moves m set at = o.created_at from orders o where o.id = m.order_id and m.reason = 'order'`);
const day = (ago: number) => new Date(now - ago * DAY).toISOString().slice(0, 10);
await db.insert(t.expenses).values([{ day: day(3), kind: "Courier", amount: 4200, note: "Test bill", by }, { day: day(12), kind: "Packaging", amount: 1850, note: null, by }, { day: day(28), kind: "Advertising", amount: 3000, note: "Test posts", by }, { day: day(40), kind: "Courier", amount: 3900, note: null, by }]);
console.log(`Placed ${n} test orders`);
await pool.end();
