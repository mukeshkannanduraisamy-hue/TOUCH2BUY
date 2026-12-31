/* Tests the rules behind the office's newer parts against a real PostgreSQL database: who may do what, coupons, reviews, tax codes in reports, customers, and the wishlist of an account.
   Needs an EMPTY test database: TEST_DATABASE_URL=postgres://... node tests/team-check.ts */
import { randomUUID } from "node:crypto";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { eq, sql } from "drizzle-orm";
import pg from "pg";
import { syncWishes } from "../lib/accounts.ts";
import { store } from "../lib/config.ts";
import { addCoupon, changeCoupon, checkCoupon, couponList, couponSays, couponState } from "../lib/coupons.ts";
import { addDays, dayOf } from "../lib/dates.ts";
import * as t from "../lib/db/schema.ts";
import { customerList, PAGE } from "../lib/office.ts";
import { loadProducts, placeOrder, releaseExpired, type Order } from "../lib/orders.ts";
import { couponDiscount } from "../lib/pricing.ts";
import { checkProduct, saveProduct } from "../lib/products-office.ts";
import { byTaxCode, refundLines, report, saleLines } from "../lib/reports.ts";
import { askReturn, cancelOrder, claimRefund, moveOrder, moveReturn } from "../lib/returns.ts";
import { decideReview, newestReviews, ratings, removeReview, reviewList, reviewsOf, reviewsOfOrder, saveReview } from "../lib/reviews.ts";
import { removeStaff, rightsIn, saveStaff, staffList } from "../lib/staff.ts";

const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error("Set TEST_DATABASE_URL to an empty test database");
const pool = new pg.Pool({ connectionString: url, max: 10 });
const db = drizzle(pool, { schema: t });
await migrate(db, { migrationsFolder: new URL("../lib/db/migrations", import.meta.url).pathname });
if (await db.$count(t.products)) throw new Error("This database already has products. Use an empty one.");
let pass = 0; const fails: string[] = [];
const eqv = (name: string, a: unknown, b: unknown) => { if (JSON.stringify(a) === JSON.stringify(b)) pass++; else { fails.push(name); console.log("FAIL", name, "got", JSON.stringify(a), "wanted", JSON.stringify(b)); } };
const has = (name: string, a: { ok: boolean; message?: string }, words: string) => eqv(name, [a.ok, a.message?.includes(words)], [false, true]);
/** Whether the database itself refuses. */
const refused = (q: Promise<unknown>) => q.then(() => false, () => true);

/* ---------- Products: brand, tax code, and who may see the cost ---------- */
const good = { name: "Test kurta", category: "Kurtas", fabric: "Cotton", price: "1,000", occasions: ["Casual"], colours: ["Indigo"], sizes: ["M", "L"], active: true };
eqv("brand and code are tidied", (({ brand, hsn }) => [brand, hsn])(checkProduct({ ...good, brand: "  Test   Loom ", hsn: "6204 42" }).value!), ["Test Loom", "620442"]);
eqv("both can be left empty", (({ brand, hsn }) => [brand, hsn])(checkProduct({ ...good, brand: "", hsn: "" }).value!), [null, null]);
for (const hsn of ["620", "62044", "6204421", "ABCD", "620442001"]) eqv(`HSN ${hsn} is refused`, Object.keys(checkProduct({ ...good, hsn }).errors ?? {}), ["hsn"]);
const a = await saveProduct(db, null, checkProduct({ ...good, hsn: "6204", brand: "Test Loom", cost: "400" }).value!), b = await saveProduct(db, null, checkProduct({ ...good, name: "Test earrings", category: "Jewellery", sizes: ["Free size"], price: "300" }).value!);
if (!a.ok || !b.ok) throw new Error("products");
await saveProduct(db, a.id, checkProduct({ ...good, hsn: "6204", brand: "Test Loom" }).value!);
eqv("saved without a cost, the cost stays", (await db.select({ cost: t.products.cost }).from(t.products).where(eq(t.products.id, a.id)))[0].cost, 400);
await db.update(t.variants).set({ stock: 100 });
eqv("the shop gets the brand but never the cost or the tax code", (await loadProducts(db, { ids: [a.id] })).map((p) => [p.brand, "cost" in p, "hsn" in p]), [["Test Loom", false, false]]);
eqv("the database refuses a wrong code", await refused(db.update(t.products).set({ hsn: "12" }).where(eq(t.products.id, a.id))), true);

/* ---------- The team ---------- */
const OWNERS = ["owner@example.com"], person = { email: " Packer@Example.com ", name: "Packer Test", rights: ["orders", "orders", "nonsense"] };
eqv("someone is added, in small letters, with only real rights", [await saveStaff(db, person, OWNERS[0], OWNERS, true), await rightsIn(db, "packer@example.com")], [{ ok: true }, ["orders"]]);
has("nobody is added twice", await saveStaff(db, person, OWNERS[0], OWNERS, true), "already on the team");
eqv("two people adding the same person at once make one", [(await Promise.all([1, 2, 3].map(() => saveStaff(db, { ...person, email: "twice@example.com" }, OWNERS[0], OWNERS, true)))).filter((r) => r.ok).length, (await staffList(db)).length], [1, 2]);
has("an owner is not added", await saveStaff(db, { ...person, email: "OWNER@example.com" }, OWNERS[0], OWNERS, true), "owner");
has("nothing chosen", await saveStaff(db, { ...person, email: "x@example.com", rights: [] }, OWNERS[0], OWNERS, true), "at least one");
has("the owner right cannot be given", await saveStaff(db, { ...person, email: "x@example.com", rights: ["owner"] }, OWNERS[0], OWNERS, true), "at least one");
has("not an email address", await saveStaff(db, { ...person, email: "nobody" }, OWNERS[0], OWNERS, true), "email address");
has("no name", await saveStaff(db, { ...person, name: "" }, OWNERS[0], OWNERS, true), "name");
eqv("rights are changed", [await saveStaff(db, { ...person, rights: ["products", "money"] }, OWNERS[0], OWNERS, false), await rightsIn(db, "packer@example.com")], [{ ok: true }, ["products", "money"]]);
eqv("the database refuses a right that does not exist", await refused(db.execute(sql`update staff set rights = array['owner']`)), true);
eqv("someone is taken off, once", [await removeStaff(db, "packer@example.com"), await removeStaff(db, "packer@example.com"), await rightsIn(db, "packer@example.com")], [true, false, null]);
has("someone who was taken off cannot be changed back in", await saveStaff(db, person, OWNERS[0], OWNERS, false), "no longer");

/* ---------- Coupons ---------- */
const today = dayOf(new Date()), form = { kind: "percent", value: "10", minOrder: "1,500", maxDiscount: "500", maxUses: "2", from: "", until: "" };
const wrong = (name: string, change: Record<string, string>, words: string) => { const r = checkCoupon({ ...form, ...change }); eqv(name, r.problem?.includes(words), true); };
wrong("101 percent", { value: "101" }, "1 to 100"); wrong("0 percent", { value: "0" }, "1 to 100"); wrong("no amount", { kind: "amount", value: "" }, "how many rupees"); wrong("a made-up kind", { kind: "free" }, "percent or rupees");
wrong("a word as the smallest order", { minOrder: "lots" }, "smallest order"); wrong("0 uses", { maxUses: "0" }, "how many orders"); wrong("ends before it starts", { from: today, until: addDays(today, -1) }, "before the first"); wrong("a day that does not exist", { until: "2027-02-30" }, "days again");
const value = checkCoupon(form).value!;
has("a code with signs", await addCoupon(db, "TEN%", value), "letters and numbers"); has("a code that is too short", await addCoupon(db, "AB", value), "3 to 20");
eqv("added", await addCoupon(db, "DIWALI10", value), { ok: true }); has("the same code twice", await addCoupon(db, "DIWALI10", value), "already a coupon");
const coupon = async (code = "DIWALI10") => (await couponList(db)).find((c) => c.code === code)!, now = Date.now();
eqv("in words", [couponSays(await coupon()), couponState(await coupon(), now)], ["10% off, ₹500 at most, on ₹1,500 or more", { works: true, words: "Works now" }]);
eqv("rupees off has no most", checkCoupon({ ...form, kind: "amount", value: "100" }).value!.maxDiscount, null);
const lastDay = checkCoupon({ ...form, until: today }).value!;
eqv("a last day of today works all day and not tomorrow", [couponDiscount({ ...lastDay, code: "X" }, 2000, +new Date(`${today}T23:59:00+05:30`)), couponDiscount({ ...lastDay, code: "X" }, 2000, +new Date(`${addDays(today, 1)}T00:00:01+05:30`))], [{ discount: 200 }, { error: "That code has expired" }]);
await addCoupon(db, "LATER", checkCoupon({ ...form, from: addDays(today, 3) }).value!);
eqv("one that has not started does not work and says so in the office", [couponState(await coupon("LATER"), now).works, couponState(await coupon("LATER"), now).words.startsWith("Starts"), couponDiscount(await coupon("LATER"), 2000, now)], [false, true, { error: "We don’t recognise that code" }]);

/* ---------- Orders with them ---------- */
const PLACE = { name: "Review Test", email: null, line1: "1 Test House", line2: "Test Street", landmark: null, city: "Chennai", state: "Tamil Nadu", pincode: "600020" };
let phone = 9000000000;
async function buy(lines: { id: string; size: string; qty: number }[], total: number, couponCode = "", method: "cod" | "online" = "cod", city = "Chennai") {
  const r = await placeOrder(db, { attempt: randomUUID(), lines: lines.map((l) => ({ ...l, colour: "Indigo" })), method, couponCode, expectedTotal: total, address: { ...PLACE, city, mobile: String(++phone) } });
  if (!r.ok) throw new Error(`order: ${JSON.stringify(r)}`);
  return r.order;
}
const row = async (o: Order) => (await db.select().from(t.orders).where(eq(t.orders.id, o.id)))[0];
const items = (o: Order) => db.select().from(t.orderItems).where(eq(t.orderItems.orderId, o.id)).orderBy(t.orderItems.id);
const deliver = async (o: Order) => { for (const to of ["packed", "shipped", "delivered"] as const) await moveOrder(db, o.id, to, { by: OWNERS[0], ...(to === "shipped" && { courier: "Test" }) }); return row(o); };

const c1 = await buy([{ id: a.id, size: "M", qty: 2 }], 1800, "DIWALI10"), c2 = await buy([{ id: a.id, size: "M", qty: 2 }], 1800, "DIWALI10", "online");
eqv("used up after two orders", [couponState(await coupon(), now), couponDiscount(await coupon(), 2000, now)], [{ works: false, words: "Used up" }, { error: "That code has been used up" }]);
await releaseExpired(db, Date.now() + 86_400_000);
eqv("an unpaid order that ends gives it back", couponState(await coupon(), now).words, "Works now");
await changeCoupon(db, "DIWALI10", { active: false });
eqv("switched off: no use for shoppers, and the order keeps its discount", [couponDiscount(await coupon(), 2000, now), (await row(c1)).discount], [{ error: "We don’t recognise that code" }, 200]);
await changeCoupon(db, "DIWALI10", checkCoupon({ ...form, value: "20" }).value!);
eqv("changing it leaves it off and keeps its count", (({ active, used, value }) => [active, used, value])(await coupon()), [false, 1, 20]);
eqv("a code that does not exist is not made by changing it", [await changeCoupon(db, "NOPE", { active: true }), (await couponList(db)).length], [false, 2]);

/* ---------- Reviews ---------- */
let o = await buy([{ id: a.id, size: "L", qty: 1 }, { id: b.id, size: "Free size", qty: 1 }], 1300);
const [i1, i2] = await items(o), say = (stars: number, text: string | null = null) => ({ stars, text });
has("not before it is delivered", await saveReview(db, o, i1.id, say(5)), "delivered");
o = await deliver(o);
const other = await deliver(await buy([{ id: a.id, size: "M", qty: 1 }], 1000, "", "cod", "Pune"));
has("not for a piece in someone else’s order", await saveReview(db, o, (await items(other))[0].id, say(5)), "not in the order");
for (const s of [0, 6, 2.5, NaN]) has(`${s} stars`, await saveReview(db, o, i1.id, say(s)), "1 to 5");
has("too long", await saveReview(db, o, i1.id, say(5, "x".repeat(1001))), "1,000");
eqv("saved", await saveReview(db, o, i1.id, say(2, "The seams came undone.")), { ok: true });
eqv("nothing is in the shop until it is read", [[...(await ratings(db))], await reviewsOf(db, a.id), await newestReviews(db, 3), (await reviewList(db, "waiting", 1, 25)).counts], [[], null, [], { waiting: 1, shown: 0, hidden: 0 }]);
let [r] = (await reviewList(db, "waiting", 1, 25)).rows;
eqv("the shopper changes it while the team reads it", [await saveReview(db, o, i1.id, say(3, "Changed words.")), (await reviewList(db, "waiting", 1, 25)).total], [{ ok: true }, 1]);
has("words nobody has read are not shown", await decideReview(db, r.review.id, r.review.version, { status: "shown" }, OWNERS[0]), "read it again");
[r] = (await reviewList(db, "waiting", 1, 25)).rows;
eqv("read again and shown", [r.review.text, await decideReview(db, r.review.id, r.review.version, { status: "shown" }, OWNERS[0])], ["Changed words.", { ok: true }]);
await saveReview(db, other, (await items(other))[0].id, say(4)); [r] = (await reviewList(db, "waiting", 1, 25)).rows; await decideReview(db, r.review.id, r.review.version, { status: "shown" }, OWNERS[0]);
const page = (await reviewsOf(db, a.id))!;
eqv("average, count, and one bar for each star", [page.average, page.total, page.counts, page.sample], ["3.5", 2, { 1: 0, 2: 0, 3: 1, 4: 1, 5: 0 }, false]);
eqv("newest first, with city and size but no name", page.items.map((x) => [x.stars, x.city, x.size, Object.keys(x).includes("name")]), [[4, "Pune", "M", false], [3, "Chennai", "L", false]]);
eqv("the home page shows only those with words", (await newestReviews(db, 3)).map((x) => x.text), ["Changed words."]);
eqv("stars for the lists", [...(await ratings(db, [a.id, b.id]))], [[a.id, { average: "3.5", total: 2 }]]);
await saveReview(db, o, i1.id, say(1, "Changed again."));
eqv("a changed review leaves the shop until it is read", [(await reviewsOf(db, a.id))!.total, (await reviewsOfOrder(db, o.id)).map((x) => x.status)], [1, ["waiting"]]);
[r] = (await reviewList(db, "waiting", 1, 25)).rows; await decideReview(db, r.review.id, r.review.version, { status: "hidden", why: "It is insulting" }, OWNERS[0]);
eqv("not shown, with the reason for the shopper", [(await reviewsOf(db, a.id))!.total, (await reviewsOfOrder(db, o.id)).map((x) => [x.status, x.why])], [1, [["hidden", "It is insulting"]]]);
eqv("the database refuses to hide one without a reason", await refused(db.execute(sql`update reviews set why = null where status = 'hidden'`)), true);
eqv("only the shopper’s own order can delete it", [(await removeReview(db, other.id, i1.id)).ok, (await removeReview(db, o.id, i1.id)).ok, (await removeReview(db, o.id, i1.id)).ok, (await reviewsOfOrder(db, o.id)).length], [false, true, false, 0]);
eqv("many presses at once make one review", [(await Promise.all([5, 5, 5, 5].map((s) => saveReview(db, o, i2.id, say(s))))).every((x) => x.ok), await db.$count(t.reviews, eq(t.reviews.orderItemId, i2.id))], [true, 1]);
await db.update(t.products).set({ active: false }).where(eq(t.products.id, a.id));
eqv("a hidden product’s review is not on the home page", (await newestReviews(db, 3)).length, 0);
await db.update(t.products).set({ active: true }).where(eq(t.products.id, a.id));

/* ---------- Tax codes in reports ---------- */
const range = { from: addDays(today, -1), to: today }, codes = async () => byTaxCode(...(await Promise.all([saleLines(db, range), refundLines(db, range)])));
/* Sold: 2 for 1,800 after a coupon, 1 + 300, and 1 for 1,000. Clothing at 5%, jewellery at 3%. */
const near = (n: number) => Math.round(n * 100) / 100;
let all = await codes();
eqv("one line for each code and rate; no code comes last", all.map((c) => [c.hsn, c.rate, c.pieces]), [["6204", 5, 4], [null, 3, 1]]);
eqv("tax and price before tax add up to what was charged", all.map((c) => near(c.before + c.gst)), [near(1800 + 1000 + 1000), 300]);
let full = await report(db, range);
eqv("the same total as the GST table", [near(all.reduce((x, c) => x + c.gst, 0)), full.noCode.map((x) => x.id)], [near(full.tax), [b.id]]);
await db.update(t.products).set({ hsn: "6109" }).where(eq(t.products.id, a.id)); await db.update(t.products).set({ hsn: "7117" }).where(eq(t.products.id, b.id));
all = await codes();
eqv("a new code does not change what was already sold, and fills in what had none", all.map((c) => c.hsn), ["6204", "7117"]);
const asked = await askReturn(db, o.id, { kind: "refund", reason: "The size does not fit", comment: null, upi: "test@okbank", items: [{ id: i1.id, qty: 1 }] });
if (!asked.ok) throw new Error(asked.message);
await moveReturn(db, asked.id, "approved", { by: OWNERS[0] }); await moveReturn(db, asked.id, "received", { by: OWNERS[0], restock: [] }); await claimRefund(db, asked.id, "TESTREF"); await moveReturn(db, asked.id, "done", { by: OWNERS[0] });
all = await codes(); full = await report(db, range);
eqv("a refund comes off its own code", [all.map((c) => [c.hsn, c.pieces]), near(all[0].before + all[0].gst)], [[["6204", 3], ["7117", 1]], 2800]);
eqv("still the same total", near(all.reduce((x, c) => x + c.gst, 0)), near(full.tax));
const gone = await buy([{ id: b.id, size: "Free size", qty: 4 }], 1200); await cancelOrder(db, gone.id, { note: "Test" });
eqv("a cancelled order is not in it", (await codes()).map((c) => c.pieces), [3, 1]);

/* ---------- Customers: one line for each number ---------- */
const people = (q = "", tab: "all" | "back" = "all") => customerList(db, { tab, q, page: 1 });
const placed = await db.select().from(t.orders), paidFor = placed.filter((x) => !["awaiting_payment", "expired"].includes(x.status));
const everyone = await people();
eqv("every number that ordered is there once", [everyone.total, new Set(everyone.rows.map((r) => r.mobile)).size, everyone.rows.length], (() => { const n = new Set(paidFor.map((x) => x.mobile)).size; return [n, Math.min(n, PAGE), Math.min(n, PAGE)]; })());
const [first] = paidFor; await db.update(t.orders).set({ mobile: first.mobile, name: "Zoya 100%_Test" }).where(eq(t.orders.id, gone.id)); const same = await people(first.mobile);
eqv("two orders from one number are one person, with the newest name", same.rows.map((r) => [r.orders, r.name, r.cancelled]), [[paidFor.filter((x) => x.mobile === first.mobile || x.id === gone.id).length, "Zoya 100%_Test", 1]]);
eqv("and they are the ones who came back", (await people("", "back")).rows.map((r) => r.mobile), [first.mobile]);
eqv("signs in a search mean themselves", [(await people("100%_T")).total, (await people("1%T")).total, (await people("'; drop table orders; --")).total], [1, 0, 0]);
await db.update(t.orders).set({ status: "awaiting_payment" }).where(eq(t.orders.id, gone.id));
eqv("an order nobody paid for makes no customer", (await people("Zoya")).total, 0);

/* ---------- The wishlist of an account ---------- */
const [w1, w2] = await db.insert(t.customers).values([{ email: "one@example.com" }, { email: "two@example.com" }]).returning();
eqv("only pieces of this shop are kept, once each, in the order they were saved", await syncWishes(db, w1.id, [b.id, "nothing", a.id, b.id], []), [b.id, a.id]);
eqv("saving again changes nothing", await syncWishes(db, w1.id, [a.id], []), [b.id, a.id]);
eqv("someone else sees none of it and cannot take it away", [await syncWishes(db, w2.id, [], [a.id, b.id]), await syncWishes(db, w1.id, [], [])], [[], [b.id, a.id]]);
eqv("removed is removed", await syncWishes(db, w1.id, [], [b.id]), [a.id]);
eqv("two phones at once lose nothing", (await Promise.all([syncWishes(db, w1.id, [b.id], []), syncWishes(db, w1.id, [b.id], [])]), await syncWishes(db, w1.id, [], [])), [a.id, b.id]);
const cap = store.maxWishes; Object.assign(store, { maxWishes: 1 }); eqv("a full list drops the oldest", [await syncWishes(db, w1.id, [], []), await db.$count(t.wishes)], [[b.id], 1]); Object.assign(store, { maxWishes: cap });
await db.delete(t.customers).where(eq(t.customers.id, w1.id)); eqv("a deleted account takes its list with it", await db.$count(t.wishes), 0);

console.log(`team: ${pass} passed, ${fails.length} failed`);
await pool.end();
process.exit(fails.length ? 1 : 0);
