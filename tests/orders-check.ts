/* Tests pricing, stock, orders and payments against a real PostgreSQL database.
   Needs an EMPTY test database, because it changes stock and orders:
   TEST_DATABASE_URL=postgres://... node tests/orders-check.ts */
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import pg from "pg";
import { checkAddress } from "../lib/address.ts";
import * as t from "../lib/db/schema.ts";
import { network } from "../lib/network.ts";
import { cancelUnpaid, findOrder, loadProducts, markPaid, placeOrder, releaseExpired, switchToCod, type NewOrder } from "../lib/orders.ts";
import { priceBag } from "../lib/pricing.ts";

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("Set TEST_DATABASE_URL to an empty test database");
const pool = new pg.Pool({ connectionString: url, max: 10 });
const db = drizzle(pool, { schema: t });
await migrate(db, { migrationsFolder: new URL("../lib/db/migrations", import.meta.url).pathname });
if (await db.$count(t.products)) throw new Error("This database already has products. Use an empty one.");

let pass = 0; const fails: string[] = [];
const eqv = (name: string, a: unknown, b: unknown) => { if (JSON.stringify(a) === JSON.stringify(b)) pass++; else { fails.push(name); console.log("FAIL", name, "got", JSON.stringify(a), "wanted", JSON.stringify(b)); } };

const add = async (id: string, price: number, stock: number, mrp?: number) => {
  await db.insert(t.products).values({ id, slug: id, name: `Item ${id}`, category: "Kurtas", fabric: "Cotton", occasions: ["Casual"], price, mrp });
  await db.insert(t.variants).values({ productId: id, colour: "Indigo", size: "M", colourOrder: 0, sizeOrder: 0, stock });
};
const stock = async (id: string) => (await db.select().from(t.variants).where(eq(t.variants.productId, id)))[0].stock;
await add("one", 1899, 1, 2699); await add("low", 799, 50); await add("mid", 999, 50); await add("dear", 5200, 5); await add("late", 1200, 1); await add("race2", 1500, 40);
await db.insert(t.coupons).values([
  { code: "TEN", kind: "percent", value: 10, minOrder: 1500, maxDiscount: 500 }, { code: "FLAT", kind: "amount", value: 5000 },
  { code: "OLD", kind: "percent", value: 10, endsAt: new Date(Date.now() - 1000) }, { code: "SOON", kind: "percent", value: 10, startsAt: new Date(Date.now() + 1e6) },
  { code: "ONCE", kind: "amount", value: 100, maxUses: 1 },
]);

const address = checkAddress({ name: "Test Person", mobile: "98765 43210", line1: "12 Test House", line2: "Test Street", city: "Chennai", state: "Tamil Nadu", pincode: "600001" }).value!;
let mobile = 9000000000;
const order = (id: string, qty: number, extra: Partial<NewOrder> = {}): NewOrder => ({ attempt: randomUUID(), lines: [{ id, colour: "Indigo", size: "M", qty }], address: { ...address, mobile: String(mobile++) }, method: "cod", couponCode: "", expectedTotal: 0, ...extra });
const reason = (r: Awaited<ReturnType<typeof placeOrder>>) => (r.ok ? "ok" : `${r.reason}: ${r.message}`);

/* Pricing */
const products = await loadProducts(db); const now = Date.now();
const quote = async (id: string, qty: number, couponCode = "", pincode = "600001") => priceBag([{ id, colour: "Indigo", size: "M", qty }], products, { couponCode, coupon: couponCode ? (await db.select().from(t.coupons).where(eq(t.coupons.code, couponCode)))[0] : null, pincode, now });
eqv("delivery charged below the limit", [(await quote("low", 1)).deliveryFee, (await quote("low", 1)).total], [79, 878]);
eqv("₹999 is not over ₹999", (await quote("mid", 1)).deliveryFee, 79);
eqv("free over ₹999", (await quote("low", 2)).deliveryFee, 0);
eqv("10% off", (await quote("low", 2, "TEN")).total, 1598 - 159);
eqv("discount capped", (await quote("low", 10, "TEN")).coupon?.discount, 500);
eqv("coupon minimum", (await quote("low", 1, "TEN")).couponError, "TEN needs items worth ₹1,500 or more");
eqv("coupon cannot make the total negative", [(await quote("low", 2, "FLAT")).total, (await quote("low", 1, "FLAT")).total], [0, 79]);
eqv("expired, future and unknown codes", [(await quote("low", 2, "OLD")).couponError, (await quote("low", 2, "SOON")).couponError, (await quote("low", 2, "NOPE")).couponError], ["That code has expired", "We don’t recognise that code", "We don’t recognise that code"]);
eqv("never quotes more than stock", (await quote("dear", 9)).lines[0].qty, 5);
eqv("COD limit", [(await quote("low", 5)).codBlocked, (await quote("dear", 1)).codBlocked, (await quote("low", 2, "", "781001")).codBlocked], [null, "For orders up to ₹5,000", "Not offered in Guwahati 781001"]);
eqv("missing product and colour", priceBag([{ id: "zzz", colour: "Indigo", size: "M", qty: 1 }, { id: "low", colour: "Pink", size: "M", qty: 1 }], products, { now }).gone, 2);

/* Address */
eqv("mobile forms accepted", ["+91 98765-43210", "09876543210", "919876543210", "9876543210"].map((m) => checkAddress({ ...address, mobile: m }).value?.mobile), Array(4).fill("9876543210"));
eqv("bad mobiles refused", ["12345", "1234567890", "98765432101", ""].map((m) => Boolean(checkAddress({ ...address, mobile: m }).errors?.mobile)), Array(4).fill(true));
eqv("empty form lists each problem", Object.keys(checkAddress(null).errors!), ["name", "line1", "line2", "city", "mobile", "state", "pincode"]);
eqv("odd input types refused", Boolean(checkAddress({ name: { a: 1 }, mobile: ["9"], state: "Texas" }).errors?.state), true);

/* Orders */
const a = order("low", 2, { expectedTotal: 1598 }); const r1 = await placeOrder(db, a);
eqv("COD order", r1.ok && [r1.order.status, r1.order.paymentStatus, r1.order.total, await stock("low")], ["placed", "due", 1598, 48]);
const again = await placeOrder(db, a);
eqv("pressing twice makes one order", [again.ok && r1.ok && again.order.number === r1.order.number, await stock("low")], [true, 48]);
eqv("order opens only with its key", r1.ok && again.ok && [Boolean(await findOrder(db, r1.order.number, { key: again.key })), await findOrder(db, r1.order.number, { key: "wrong" }), await findOrder(db, r1.order.number, {})], [true, null, null]);
const b = order("low", 1, { expectedTotal: 878 }); const same = await Promise.all([placeOrder(db, b), placeOrder(db, b), placeOrder(db, b)]);
eqv("three at once with one key make one order", [new Set(same.map((r) => r.ok && r.order.number)).size, await stock("low")], [1, 47]);
eqv("changed price is not charged", reason(await placeOrder(db, order("low", 2, { expectedTotal: 1 }))), "changed: The price of something in your bag has changed.");
eqv("COD over the limit refused on the server", reason(await placeOrder(db, order("dear", 1, { expectedTotal: 5200 }))), "refused: Cash on Delivery is not available for this order. For orders up to ₹5,000.");
eqv("undeliverable pincode", reason(await placeOrder(db, order("low", 2, { expectedTotal: 1598, method: "online", address: { ...address, mobile: "9111111111", pincode: "744101" } }))), "refused: We do not deliver to 744101 yet.");
eqv("empty bag", reason(await placeOrder(db, { ...order("low", 1), lines: [{ id: "zzz", colour: "x", size: "y", qty: 1 }] })), "changed: Something in your bag is no longer sold." .replace("Something in your bag is no longer sold.", "Your bag is empty."));
eqv("refused orders leave stock alone", [await stock("low"), await stock("dear")], [47, 5]);

const last = await Promise.all(Array.from({ length: 8 }, () => placeOrder(db, order("one", 1, { expectedTotal: 1899 }))));
eqv("eight people, one piece: one order", [last.filter((r) => r.ok).length, await stock("one")], [1, 0]);
eqv("the others are told", reason(last.find((r) => !r.ok)!), "changed: Item one in size M has just sold out.");
const mixed = await Promise.all(Array.from({ length: 10 }, (_, i) => { const lines = ["race2", "mid"].map((id) => ({ id, colour: "Indigo", size: "M", qty: 1 })); return placeOrder(db, { ...order("mid", 1, { expectedTotal: 2499 }), lines: i % 2 ? lines : lines.reverse() }); }));
eqv("opposite bag orders do not block each other", [mixed.filter((r) => r.ok).length, await stock("race2"), await stock("mid")], [10, 30, 40]);
const once = await Promise.all(Array.from({ length: 4 }, () => placeOrder(db, order("low", 2, { expectedTotal: 1498, couponCode: "ONCE" }))));
eqv("single-use code used once", once.filter((r) => r.ok).length, 1);
const busy = { ...address, mobile: "9222222222" }; const many = await Promise.all(Array.from({ length: 7 }, () => placeOrder(db, order("mid", 1, { expectedTotal: 1078, address: busy }))));
eqv("five orders a day from one number", many.filter((r) => r.ok).length, 5);

/* Online payment */
const online = async (id: string, total: number, rzp: string, extra: Partial<NewOrder> = {}, at = now) => { const r = await placeOrder(db, order(id, 1, { method: "online", expectedTotal: total, ...extra }), at); if (!r.ok) throw new Error(reason(r)); await db.update(t.orders).set({ razorpayOrderId: rzp }).where(eq(t.orders.id, r.order.id)); return r.order; };
const state = async (id: string) => { const [o] = await db.select().from(t.orders).where(eq(t.orders.id, id)); return [o.status, o.paymentStatus]; };
let left = await stock("race2");
const p1 = await online("race2", 1500, "order_1");
eqv("stock held while paying", [await state(p1.id), await stock("race2")], [["awaiting_payment", "pending"], left - 1]);
eqv("wrong amount is not accepted", [(await markPaid(db, { razorpayOrderId: "order_1", paymentId: "pay_x", amount: 100 })).result, await state(p1.id)], ["unknown", ["awaiting_payment", "pending"]]);
const both = await Promise.all([1, 2, 3].map(() => markPaid(db, { razorpayOrderId: "order_1", paymentId: "pay_1", amount: 150000 })));
eqv("page and webhook together count once", [both.map((r) => r.result).sort(), await state(p1.id), await stock("race2")], [["already", "already", "paid"], ["placed", "paid"], left - 1]);
eqv("payment for an unknown order", (await markPaid(db, { razorpayOrderId: "nope", paymentId: "p", amount: 1 })).result, "unknown");

const old = now - 30 * 60_000; left = await stock("race2");
const p2 = await online("race2", 1350, "order_2", { couponCode: "TEN" }, old);
const usedBefore = (await db.select().from(t.coupons).where(eq(t.coupons.code, "TEN")))[0].used;
const ended = await Promise.all([releaseExpired(db), releaseExpired(db), releaseExpired(db)]);
eqv("unpaid order expires once and gives everything back", [ended.reduce((x, y) => x + y), await state(p2.id), await stock("race2"), (await db.select().from(t.coupons).where(eq(t.coupons.code, "TEN")))[0].used], [1, ["expired", "pending"], left, usedBefore - 1]);
eqv("late payment, stock still there: order goes ahead", [(await markPaid(db, { razorpayOrderId: "order_2", paymentId: "pay_2", amount: 135000 })).result, await state(p2.id), await stock("race2")], ["paid", ["placed", "paid"], left - 1]);
const p3 = await online("late", 1200, "order_3", {}, old);
const other = await placeOrder(db, order("late", 1, { expectedTotal: 1200 }));
eqv("expired stock can be bought by someone else", [other.ok, await state(p3.id), await stock("late")], [true, ["expired", "pending"], 0]);
eqv("late payment, stock gone: refund", [(await markPaid(db, { razorpayOrderId: "order_3", paymentId: "pay_3", amount: 120000 })).result, await state(p3.id), await stock("late")], ["refund_due", ["cancelled", "refund_due"], 0]);

left = await stock("race2"); const p4 = await online("race2", 1500, "order_4");
eqv("change to COD", [await switchToCod(db, p4.id), await state(p4.id), await stock("race2")], [{ ok: true }, ["placed", "due"], left - 1]);
eqv("cannot change twice", (await switchToCod(db, p4.id)).ok, false);
eqv("paid online after changing to COD", [(await markPaid(db, { razorpayOrderId: "order_4", paymentId: "pay_4", amount: 150000 })).result, await state(p4.id), await stock("race2")], ["paid", ["placed", "paid"], left - 1]);
const p5 = await online("dear", 5200, "order_5"); eqv("no COD switch above the limit", (await switchToCod(db, p5.id)).ok, false);
left = await stock("dear"); await cancelUnpaid(db, p5.id, "test"); await cancelUnpaid(db, p5.id, "test");
eqv("cancel gives stock back once", [await state(p5.id), await stock("dear")], [["cancelled", "pending"], left + 1]);

/* Limits on unpaid orders */
await add("bulk", 1000, 2000);
const over = { ...order("bulk", 10, { expectedTotal: 50000 }), lines: ["bulk", "bulk", "low", "mid", "race2"].map((id) => ({ id, colour: "Indigo", size: "M", qty: 10 })) };
eqv("more than 40 pieces refused", reason(await placeOrder(db, over)).includes("40 pieces is the most"), true);
const slow = { ...address, mobile: "9333333333" };
for (let i = 0; i < 5; i++) { await placeOrder(db, order("bulk", 1, { method: "online", expectedTotal: 1000, address: slow }), old); }
eqv("five unpaid online orders: COD only for that number", [reason(await placeOrder(db, order("bulk", 1, { method: "online", expectedTotal: 1000, address: slow }))).includes("not paid for today"), (await placeOrder(db, order("bulk", 1, { expectedTotal: 1000, address: slow }))).ok], [true, true]);
left = await stock("bulk");
const hoard = await Promise.all(Array.from({ length: 7 }, () => placeOrder(db, order("bulk", 10, { method: "online", expectedTotal: 10000, connection: "same-place" }))));
eqv("one connection can hold 40 unpaid pieces, whatever the numbers", [hoard.filter((r) => r.ok).length, await stock("bulk")], [4, left - 40]);
eqv("another connection is not affected", (await placeOrder(db, order("bulk", 10, { method: "online", expectedTotal: 10000, connection: "elsewhere" }))).ok, true);
const flood = await Promise.all(Array.from({ length: 34 }, () => placeOrder(db, order("bulk", 1, { expectedTotal: 1000, connection: "flood" }))));
eqv("30 orders a day from one connection", flood.filter((r) => r.ok).length, 30);
eqv("lapsed orders still count for a connection", await (async () => { for (let i = 0; i < 30; i++) await placeOrder(db, order("bulk", 1, { method: "online", expectedTotal: 1000, connection: "lapse" }), old); await releaseExpired(db); return reason(await placeOrder(db, order("bulk", 1, { method: "online", expectedTotal: 1000, connection: "lapse" }))).includes("this internet connection today"); })(), true);
eqv("addresses are grouped by household", [network("203.0.113.9"), network("2001:db8:1:2:3:4:5:6"), network("2001:db8:1:2::9"), network("2001:db8::1"), network("::ffff:203.0.113.9"), network("nonsense"), network("")], ["203.0.113.9", "2001:db8:1:2", "2001:db8:1:2", "2001:db8:0:0", "203.0.113.9", null, null]);

/* A lapsed order cannot be used to keep an old price or coupon */
const paid = (n: string, amount: number, at = now) => markPaid(db, { razorpayOrderId: n, paymentId: `pay_${n}`, amount }, at).then((r) => r.result);
const l1 = await online("bulk", 1000, "late_1", {}, old); await releaseExpired(db); left = await stock("bulk");
eqv("paid two hours late: refund though in stock", [await paid("late_1", 100000, now + 2 * 3600_000), await state(l1.id), await stock("bulk")], ["refund_due", ["cancelled", "refund_due"], left]);
left = await stock("bulk"); const l2 = await online("bulk", 1000, "late_2");
eqv("the same when nobody had released it yet: stock comes back", [await paid("late_2", 100000, now + 2 * 3600_000), await state(l2.id), await stock("bulk")], ["refund_due", ["cancelled", "refund_due"], left]);
const l3 = await online("bulk", 1000, "late_3", {}, old); await releaseExpired(db); await db.update(t.products).set({ price: 1200 }).where(eq(t.products.id, "bulk"));
eqv("late, and the price went up: refund", [await paid("late_3", 100000), await state(l3.id)], ["refund_due", ["cancelled", "refund_due"]]);
await db.update(t.products).set({ price: 1000 }).where(eq(t.products.id, "bulk"));
await db.insert(t.coupons).values({ code: "ONE2", kind: "amount", value: 100, maxUses: 1 });
const l4 = await online("bulk", 900, "late_4", { couponCode: "ONE2" }, old); await releaseExpired(db);
eqv("the coupon goes to someone else", (await placeOrder(db, order("bulk", 1, { expectedTotal: 900, couponCode: "ONE2" }))).ok, true);
eqv("late, and the coupon is used up: refund", [await paid("late_4", 90000), await state(l4.id), (await db.select().from(t.coupons).where(eq(t.coupons.code, "ONE2")))[0].used], ["refund_due", ["cancelled", "refund_due"], 1]);

/* The database itself refuses bad data */
const refused = async (f: () => Promise<unknown>) => { try { await f(); return false; } catch { return true; } };
eqv("stock below zero refused", await refused(() => db.update(t.variants).set({ stock: -1 }).where(eq(t.variants.productId, "low"))), true);
eqv("wrong total refused", await refused(() => db.update(t.orders).set({ total: 1 }).where(eq(t.orders.id, p1.id))), true);

console.log(`orders: ${pass} passed, ${fails.length} failed`);
await pool.end();
process.exit(fails.length ? 1 : 0);
