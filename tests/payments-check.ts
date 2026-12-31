/* Tests payments and refunds against a real PostgreSQL database and tests/fake-razorpay.js. Needs an EMPTY test database.
   node tests/fake-razorpay.js 4191 &
   TEST_DATABASE_URL=postgres://... node tests/payments-check.ts */
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { eq } from "drizzle-orm";
import { createHmac, randomUUID } from "node:crypto";
import { registerHooks } from "node:module";
import pg from "pg";
import * as t from "../lib/db/schema.ts";
import { cancelUnpaid, placeOrder, switchToCod, type NewOrder } from "../lib/orders.ts";
import { askReturn, claimRefund, moveOrder, moveReturn } from "../lib/returns.ts";

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("Set TEST_DATABASE_URL to an empty test database");
const FAKE = process.env.RAZORPAY_FAKE_URL ?? "http://localhost:4191";
Object.assign(process.env, { RAZORPAY_KEY_ID: "rzp_test_fake", RAZORPAY_KEY_SECRET: "fake_secret", RAZORPAY_WEBHOOK_SECRET: "hook_secret", RAZORPAY_FAKE_URL: FAKE });
/* "server-only" exists only inside Next.js, where it keeps these files out of the browser. */
registerHooks({ resolve: (name, context, next) => (name === "server-only" ? { url: "data:text/javascript,", format: "module", shortCircuit: true } : next(name, context)) });
const { checkPayment, payDetails, refundFailed, refundOrder, sendReturnRefund, settle } = await import("../lib/payments.ts");
const { paymentSigned } = await import("../lib/razorpay.ts");

const pool = new pg.Pool({ connectionString: url, max: 10 });
const db = drizzle(pool, { schema: t });
await migrate(db, { migrationsFolder: new URL("../lib/db/migrations", import.meta.url).pathname });
if (await db.$count(t.products)) throw new Error("This database already has products. Use an empty one.");
await db.insert(t.products).values({ id: "a", slug: "a", name: "Kurta", category: "Kurtas", fabric: "Cotton", occasions: ["Casual"], price: 1500 });
await db.insert(t.variants).values({ productId: "a", colour: "Indigo", size: "M", colourOrder: 0, sizeOrder: 0, stock: 500 });

let pass = 0; const fails: string[] = [];
const eqv = (name: string, a: unknown, b: unknown) => { if (JSON.stringify(a) === JSON.stringify(b)) pass++; else { fails.push(name); console.log("FAIL", name, "got", JSON.stringify(a), "wanted", JSON.stringify(b)); } };
const fake = (path: string, data?: object) => fetch(FAKE + path, data ? { method: "POST", body: JSON.stringify(data) } : undefined).then((r) => r.json());
type Money = { id: string; payment_id: string; status: string; amount: number };
const status = async (id: string) => ((await fake("/_state")).payments as Money[]).find((p) => p.id === id)?.status;
const sentBack = async (id: string) => ((await fake("/_state")).refunds as Money[]).filter((r) => r.payment_id === id && r.status !== "failed").reduce((a, r) => a + r.amount, 0);
const quiet = async <T>(f: () => Promise<T>) => { const was = console.error; console.error = () => {}; try { return await f(); } finally { console.error = was; } };

let mobile = 9500000000; const now = Date.now(), MIN = 60_000;
const start = async (more: Partial<NewOrder> = {}, at = now) => {
  const r = await placeOrder(db, { attempt: randomUUID(), lines: [{ id: "a", colour: "Indigo", size: "M", qty: 1 }], address: { name: "Test Person", mobile: String(mobile++), email: null, line1: "12 Test House", line2: "Test Street", landmark: null, city: "Chennai", state: "Tamil Nadu", pincode: "600001" }, method: "online", couponCode: "", expectedTotal: 1500, ...more }, at);
  if (!r.ok) throw new Error(r.reason);
  return { id: r.order.id, rzp: (await payDetails(db, r.order)).orderId };
};
const get = async (id: string) => (await db.select().from(t.orders).where(eq(t.orders.id, id)))[0];
const state = async (id: string) => { const o = await get(id); return [o.status, o.paymentStatus]; };
const notes = async (id: string) => (await db.select().from(t.orderEvents).where(eq(t.orderEvents.orderId, id))).filter((e) => !e.status).length;

/* Taking money */
const a = await start(); const wrong = await fake("/_pay", { order_id: a.rzp, status: "authorized", amount: 100 }), dollars = await fake("/_pay", { order_id: a.rzp, status: "authorized", currency: "USD" });
eqv("money of the wrong amount or currency is not taken", [await checkPayment(db, a.rzp), await status(wrong.id), await status(dollars.id), await state(a.id)], ["none", "authorized", "authorized", ["awaiting_payment", "pending"]]);
const right = await fake("/_pay", { order_id: a.rzp, status: "authorized" });
eqv("the page and the webhook take it together: once", [(await Promise.all([1, 2, 3, 4].map(() => checkPayment(db, a.rzp)))).sort(), await status(right.id), await state(a.id), await sentBack(right.id)], [["already", "already", "already", "paid"], "captured", ["placed", "paid"], 0]);
const b = await start({}, now - 3 * 60 * MIN); const late = await fake("/_pay", { order_id: b.rzp, status: "authorized" });
eqv("money that comes too late is left with the bank", [await checkPayment(db, b.rzp), await status(late.id)], ["none", "authorized"]);
const c = await start(); await cancelUnpaid(db, c.id, "x"); const after = await fake("/_pay", { order_id: c.rzp, status: "authorized" });
eqv("so is money for a cancelled order", [await checkPayment(db, c.rzp), await status(after.id), await state(c.id)], ["none", "authorized", ["cancelled", "pending"]]);

/* Sending money back */
const d = await start(); const one = await fake("/_pay", { order_id: d.rzp, ago: 5 }), two = await fake("/_pay", { order_id: d.rzp });
eqv("paid twice: the first counts, the second goes back in full", [await checkPayment(db, d.rzp), await sentBack(one.id), await sentBack(two.id), await state(d.id)], ["paid", 0, 150000, ["placed", "paid"]]);
await checkPayment(db, d.rzp); await settle(db, { razorpayOrderId: d.rzp, paymentId: two.id, amount: 150000 });
eqv("hearing of it again sends and notes nothing new", [await sentBack(two.id), await notes(d.id)], [150000, 1]);
const e = await start(); await switchToCod(db, e.id); for (const to of ["packed", "shipped"] as const) await moveOrder(db, e.id, to, { by: "t" });
const door = await fake("/_pay", { order_id: e.rzp }); await fake("/_fail", { payment_id: door.id, fail: true });
eqv("if it cannot go back now, Razorpay is told, so that it reports again", await checkPayment(db, e.rzp).then(() => "fine", () => "failed"), "failed");
await fake("/_fail", { payment_id: door.id, fail: false });
eqv("the next try sends it, and the cash is still due", [await checkPayment(db, e.rzp), await sentBack(door.id), await state(e.id)], ["extra", 150000, ["shipped", "due"]]);

/* The bank turns a refund down days later */
const f = await start(); await cancelUnpaid(db, f.id, "x"); const pf = await fake("/_pay", { order_id: f.rzp });
eqv("paid after cancelling: refunded", [await checkPayment(db, f.rzp), await sentBack(pf.id), await state(f.id)], ["refund_due", 150000, ["cancelled", "refunded"]]);
const bounce = async (payment: string) => { const r = ((await fake("/_state")).refunds as (Money & { notes: { ref: string } })[]).findLast((x) => x.payment_id === payment)!; await fake("/_bounce", { refund_id: r.id }); await refundFailed(db, { id: r.id, paymentId: payment, ref: r.notes.ref }); };
await bounce(pf.id);
eqv("the bank turned it down: back on the office's list, with a note", [await state(f.id), await sentBack(pf.id), await notes(f.id)], [["cancelled", "refund_due"], 0, 2]);
eqv("and it can be sent again", [await refundOrder(db, await get(f.id)), await sentBack(pf.id), await state(f.id)], [true, 150000, ["cancelled", "refunded"]]);

/* Returns */
const returned = async () => {
  const o = await start(); const p = await fake("/_pay", { order_id: o.rzp }); await checkPayment(db, o.rzp);
  for (const to of ["packed", "shipped", "delivered"] as const) await moveOrder(db, o.id, to, { by: "t" });
  const [item] = await db.select().from(t.orderItems).where(eq(t.orderItems.orderId, o.id));
  const r = await askReturn(db, o.id, { kind: "refund", reason: "x", comment: null, upi: null, items: [{ id: item.id, qty: 1 }] }); if (!r.ok) throw new Error(r.message);
  await moveReturn(db, r.id, "approved", { by: "t" }); await moveReturn(db, r.id, "received", { by: "t" });
  return { id: r.id, pay: p.id as string };
};
const back = async (id: number) => { const [r] = await db.select().from(t.returns).where(eq(t.returns.id, id)); return [r.status, Boolean(r.refundedAt), Boolean(r.refundRef)]; };
const g = await returned();
eqv("two people press refund: one refund", [(await Promise.all([1, 2, 3].map(() => sendReturnRefund(db, g.id, "t", null)))).filter((r) => r.ok).length, await sentBack(g.pay), await back(g.id)], [1, 150000, ["done", true, true]]);
await bounce(g.pay); eqv("the bank turned it down: the return waits for its money again", await back(g.id), ["received", false, false]);
eqv("and it can be sent again", [(await sendReturnRefund(db, g.id, "t", null)).ok, await sentBack(g.pay), await back(g.id)], [true, 150000, ["done", true, true]]);
const h = await returned(); await claimRefund(db, h.id, null);
eqv("while one person is sending, another cannot", (await sendReturnRefund(db, h.id, "t", null)).ok, false);
await db.update(t.returns).set({ refundedAt: new Date(now - 5 * MIN) }).where(eq(t.returns.id, h.id));
eqv("the server stopped before sending: it can be tried again", [(await sendReturnRefund(db, h.id, "t", null)).ok, await sentBack(h.pay), await back(h.id)], [true, 150000, ["done", true, true]]);
const i = await returned(); await quiet(async () => { await fake("/_fail", { payment_id: i.pay, fail: true }); const r = await sendReturnRefund(db, i.id, "t", null); eqv("Razorpay refuses: said so, and nothing is marked as sent", [r.ok, await back(i.id)], [false, ["received", false, false]]); await fake("/_fail", { payment_id: i.pay, fail: false }); });
await claimRefund(db, i.id, "rfnd_sent_before");
eqv("the server stopped after sending: only the last step is done", [(await sendReturnRefund(db, i.id, "t", null)).ok, await sentBack(i.pay), await back(i.id)], [true, 0, ["done", true, true]]);

/* Signatures */
const good = createHmac("sha256", "fake_secret").update("o|p").digest("hex");
eqv("only an exact signature counts", [good, good.toUpperCase(), good + "zz", good + "00", good.slice(0, 62), "", "zz"].map((s) => paymentSigned("o", "p", s)), [true, true, false, false, false, false, false]);

console.log(`payments: ${pass} passed, ${fails.length} failed`);
await pool.end();
process.exit(fails.length ? 1 : 0);
