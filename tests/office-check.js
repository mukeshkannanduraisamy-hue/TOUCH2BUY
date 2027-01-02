/* Tests the store office in a real browser: who may enter, a day's work on orders, returns, products, photos, stock, reports and downloads.
   Needs what account-check.js needs, with owner@, packer@, books@, phone@, desk@ and boss@example.com in ADMIN_EMAILS. Never point it at a real store.
   TEST_DATABASE_URL=postgres://... node tests/office-check.js http://localhost:3000 [orders|goods|money|phone|team] */
const { chromium } = require("playwright");
const pg = require("pg");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { randomUUID } = require("crypto");
const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, ""), PART = process.argv[3];
if (!process.env.TEST_DATABASE_URL || !/^http:\/\/localhost/.test(BASE)) throw new Error("Needs TEST_DATABASE_URL and a store on localhost");
const FAKE = "http://localhost:4191", MAIL = "http://localhost:4193", OWNER = { goods: "packer@example.com", money: "books@example.com", phone: "phone@example.com", team: "boss@example.com", people: "desk@example.com" }[PART] ?? "owner@example.com";
const pool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL, max: 3 });
const sql = async (q, v) => (await pool.query(q, v)).rows;
let pass = 0, now, visitor = 0; const fails = [];
let last = "the start"; const ok = (name, cond, info = "") => { if (cond) { pass++; last = name; } else { fails.push(name); console.log("FAIL", name, info); } };
const eq = (name, a, b) => ok(name, JSON.stringify(a) === JSON.stringify(b), `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
/* A different visitor address each run, so runs close together do not use up the sign-in limit. */
const net = `${18 + Math.floor(Math.random() * 2)}.${Math.floor(Math.random() * 250)}`;

(async () => {
  const b = await chromium.launch();
  const open = async (at, { w = 1440, state, js = true } = {}) => {
    const c = await b.newContext({ viewport: { width: w, height: 900 }, isMobile: w < 800, hasTouch: w < 800, storageState: state, javaScriptEnabled: js, acceptDownloads: true, extraHTTPHeaders: { "x-forwarded-for": `198.${net}.${++visitor}` } });
    await c.addInitScript(() => { try { localStorage.setItem("t2b-loader", String(Date.now())); } catch { /* an empty page keeps nothing */ } }); // the loading screen has its own test
    const p = await c.newPage(); p.setDefaultTimeout(8000); now = p;
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) ok(`no console error at ${p.url()}`, false, m.text().slice(0, 300)); });
    p.on("pageerror", (e) => ok(`no script error at ${p.url()}, after “${last}”`, false, e.message));
    await p.goto(BASE + at); return p;
  };
  const text = async (p, s) => (await p.textContent(s)).replace(/\s+/g, " ").trim();
  const ready = (p) => p.waitForFunction(() => document.querySelector("main h1") && !document.querySelector("main .bone"));
  const go = async (p, at) => { await p.goto(BASE + at); await ready(p); };
  const signIn = async (p, email) => { await p.waitForSelector("#sign-email"); await p.fill("#sign-email", email); await p.click("text=Send me a code"); await p.waitForSelector("#sign-code"); const m = await (await fetch(`${MAIL}/_last?to=${encodeURIComponent(email)}`)).json(); await p.fill("#sign-code", m.subject.slice(0, 6)); await p.click(".sign-in button.btn"); await p.waitForFunction(() => !document.querySelector("#sign-code")); };
  const said = (p, t) => p.waitForFunction((t) => document.querySelector(".toast.is-on")?.textContent.includes(t), t).then(() => true, async () => { ok(`the message “${t}” appears`, false, await p.textContent(".toast").catch(() => "")); return false; });
  const press = (p, name) => p.click(`main .office-head >> text=${name}`);
  const problem = (p) => text(p, "dialog .error");

  /* An order straight into the database, with its stock taken in the usual way */
  const letters = "23456789ABCDEFGHJKMNPQRSTVWXYZ", four = () => Array.from({ length: 4 }, () => letters[Math.floor(Math.random() * letters.length)]).join("");
  async function order({ product = "p02", colour = "Indigo", size = "M", qty = 1, method = "cod", status = "placed", mobile = String(8000000000 + Math.floor(Math.random() * 9e8)) } = {}) {
    const [v] = await sql("select v.id, p.name, p.slug, p.price from variants v join products p on p.id=v.product_id where product_id=$1 and colour=$2 and size=$3", [product, colour, size]);
    /* Many runs on one database use the stock up. Top it up the way a delivery would. */
    await sql("with s as (update variants set stock=stock+40 where id=$1 and stock < 5 and product_id in ('p02','p17') returning stock) insert into stock_moves (variant_id, change, stock_after, reason) select $1, 40, stock, 'received' from s", [v.id]);
    const number = `${four()}-${four()}`, total = v.price * qty, fee = total > 999 ? 0 : 79;
    let pay = null;
    if (method === "online") {
      const made = await (await fetch(`${FAKE}/v1/orders`, { method: "POST", headers: { Authorization: "Basic " + Buffer.from("rzp_test_fake:fake_secret").toString("base64"), "Content-Type": "application/json" }, body: JSON.stringify({ amount: (total + fee) * 100, currency: "INR", receipt: number }) })).json();
      pay = { order: made.id, id: (await (await fetch(`${FAKE}/_pay`, { method: "POST", body: JSON.stringify({ order_id: made.id, status: "captured" }) })).json()).id };
    }
    const [o] = await sql(`insert into orders (number, key_hash, attempt, status, payment_method, payment_status, name, mobile, line1, line2, city, state, pincode, items_total, discount, delivery_fee, total, deliver_by, razorpay_order_id, razorpay_payment_id)
      values ($1, $1, $2, $3, $4, $5, 'Office Test', $6, '1 Test House', 'Test Street', 'Chennai', 'Tamil Nadu', '600020', $7, 0, $8, $9, now() + interval '4 days', $10, $11) returning id`, [number, randomUUID(), status, method, method === "online" ? "paid" : "due", mobile, total, fee, total + fee, pay?.order, pay?.id]);
    await sql("insert into order_items (order_id, variant_id, product_id, slug, name, colour, size, price, qty) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)", [o.id, v.id, product, v.slug, v.name, colour, size, v.price, qty]);
    await sql("insert into order_events (order_id, status, note) values ($1, 'placed', 'Order placed, Cash on Delivery')", [o.id]);
    await sql("with s as (update variants set stock=stock-$2 where id=$1 returning stock) insert into stock_moves (variant_id, change, stock_after, reason, order_id) select $1, -$2::int, stock, 'order', $3 from s", [v.id, qty, o.id]);
    return { id: o.id, number, variant: v.id, total: total + fee, price: v.price, mobile, pay: pay?.id };
  }
  const row = async (id) => (await sql("select * from orders where id=$1", [id]))[0];
  const stock = async (id) => (await sql("select stock from variants where id=$1", [id]))[0].stock;
  const refunds = async (ref) => (await (await fetch(`${FAKE}/_state`)).json()).refunds.filter((r) => r.notes?.ref === ref);
  const live = async (slug) => { const p = await open(`/product/${slug}`); await p.waitForTimeout(400); return p; };

  /* Everyone starts at the door */
  let p = await open("/admin/orders"); await ready(p);
  ok("signed out: the office asks to sign in and shows nothing", (await text(p, "main")).includes("For the shop’s team") && !(await p.$(".office-side nav")));
  await signIn(p, OWNER); await p.waitForSelector(".office-tabs"); ok("signing in stays on the page that was wanted", p.url().endsWith("/admin/orders"));
  const owner = await p.context().storageState(); await p.context().close();

  const parts = {
    async orders() {
      /* Who may enter */
      p = await open("/account"); await signIn(p, `shopper.${Date.now()}@example.com`); await p.waitForSelector(".account");
      const shopper = await p.context().storageState();
      for (const at of ["/admin", "/admin/orders", "/admin/products", "/admin/products/new", "/admin/stock", "/admin/stock/history", "/admin/returns", "/admin/reports", "/admin/expenses", "/admin/reviews", "/admin/coupons", "/admin/team", "/admin/customers", "/admin/settings"]) { await go(p, at); ok(`a shopper cannot open ${at}`, (await text(p, "main h1")).includes("cannot open") && !(await p.content()).includes("Office Test")); }
      eq("a shopper cannot download", (await p.request.get(`${BASE}/admin/download/orders`)).status(), 403);
      /* Take a real action call from the owner's browser and send it again without the owner's cookie. */
      const o1 = await order(), o2 = await order();
      let q = await open(`/admin/orders?tab=pack&q=${o1.number}`, { state: owner }); await ready(q);
      const wait = q.waitForRequest((r) => r.method() === "POST" && Boolean(r.headers()["next-action"]));
      await q.check(`tr:has-text("${o1.number}") input`); await q.click(".bulk .btn"); const call = await wait; ok("bulk packing says what it did", await said(q, "1 order marked as packed")); eq("packed, with who did it", [(await row(o1.id)).status, (await sql("select by from order_events where order_id=$1 and status='packed'", [o1.id]))[0]?.by], ["packed", OWNER]);
      for (const [who, c] of [["nobody", (await open("/", {})).context()], ["a shopper", (await open("/", { state: shopper })).context()]]) {
        const r = await c.request.post(call.url(), { headers: { "next-action": call.headers()["next-action"], "content-type": call.headers()["content-type"], origin: BASE }, data: call.postData().replace(o1.id, o2.id) });
        ok(`the action itself refuses ${who}`, r.status() >= 400 && (await row(o2.id)).status === "placed", String(r.status()));
      }
      /* A team member who signed in more than a week ago */
      const old = await open("/admin"); await signIn(old, OWNER); await old.waitForSelector(".office-side nav"); const key = (await old.context().cookies()).find((c) => c.name === "session").value;
      await sql("update sessions set created_at = now() - interval '8 days' where key_hash=$1", [require("crypto").createHash("sha256").update(key).digest("hex")]); await go(old, "/admin"); ok("after a week the team signs in again", (await text(old, "main")).includes("It has been a week") && !(await old.$(".office-side nav")));

      /* One order, from packing to delivery */
      p = await open(`/admin/orders?q=${o1.number}`, { state: owner }); await ready(p); await p.click(`text=${o1.number}`); await p.waitForURL(/orders\/\w{4}-/); await ready(p);
      await press(p, "Send parcel"); await p.click("dialog .btn"); await p.waitForSelector("dialog .error"); ok("courier is needed", (await problem(p)).includes("who is delivering"));
      await p.fill("#courier", "Test Courier"); await p.fill("#tracking", "bad number!"); await p.click("dialog .btn"); await p.waitForFunction(() => document.querySelector("dialog .error")?.textContent.includes("only letters")); await p.fill("#tracking", "TC 1234"); await p.click("dialog .btn"); ok("sent", await said(p, "Marked as sent"));
      eq("courier and parcel number saved", await row(o1.id).then((o) => [o.status, o.courier, o.tracking_number]), ["shipped", "Test Courier", "TC1234"]);
      const t = await open("/track"); await t.fill("[name=number]", o1.number); await t.fill("[name=mobile]", o1.mobile); await t.click("main form .btn"); await t.waitForSelector(".tracked"); ok("the shopper sees the courier when tracking", (await text(t, ".tracked")).includes("TC1234"));
      await press(p, "Mark as out for delivery"); await said(p, "out for delivery"); await press(p, "Mark as delivered"); ok("cash: asks whether it was collected", (await text(p, "dialog")).includes("collected?")); await p.click("dialog .btn"); await said(p, "Marked as delivered");
      eq("delivered and paid in cash", await row(o1.id).then((o) => [o.status, o.payment_status]), ["delivered", "paid"]);
      await p.fill("#team-note", "Asked for gift wrap"); await p.click("text=Save note"); await said(p, "Note saved"); ok("note saved", (await row(o1.id)).team_note === "Asked for gift wrap");
      /* Moving back, and cancelling with a refund that fails first */
      const paid = await order({ method: "online" });
      await go(p, `/admin/orders/${paid.number}`); await press(p, "Mark as packed"); await said(p, "Marked as packed"); await p.click("text=Move back to"); await said(p, "Moved back"); eq("moved back", (await row(paid.id)).status, "placed");
      await press(p, "Cancel order"); ok("says what cancelling does", (await text(p, "dialog")).includes("go back on sale") && (await text(p, "dialog")).includes("sent back")); await p.click("dialog .btn"); await p.waitForSelector("dialog .error"); ok("a reason is needed", (await problem(p)).includes("Write why"));
      await fetch(`${FAKE}/_fail`, { method: "POST", body: JSON.stringify({ payment_id: paid.pay, fail: true }) }); await p.fill("#why", "Shopper asked"); await p.click("dialog .btn"); ok("a failed refund is said plainly", await said(p, "did not go through")); await fetch(`${FAKE}/_fail`, { method: "POST", body: JSON.stringify({ payment_id: paid.pay, fail: false }) });
      eq("cancelled, refund still owed, stock back", [await row(paid.id).then((o) => [o.status, o.payment_status]), (await sql("select reason, change from stock_moves where order_id=$1 order by id", [paid.id])).map((m) => [m.reason, m.change])], [["cancelled", "refund_due"], [["order", -1], ["order_ended", 1]]]); // its own history: other tests buy this size too
      await p.waitForSelector("text=Send the refund"); await p.click("text=Send the refund"); await p.click("dialog .btn"); await said(p, "Refund sent"); eq("sent on the second try, once", [(await row(paid.id)).payment_status, (await refunds(paid.number)).map((r) => r.amount)], ["refunded", [paid.total * 100]]);
      /* Search and filters */
      await go(p, "/admin/orders"); await p.fill("[name=q]", o1.mobile.slice(-6)); await p.press("[name=q]", "Enter"); await p.waitForURL(/q=/); await p.waitForFunction((x) => document.querySelectorAll(".list tbody tr").length === 1 && document.body.textContent.includes(x), o1.number); ok("found by part of the mobile number", true);
      await go(p, "/admin/orders?q=%25"); ok("a % is searched for as text", await p.isVisible("text=No order matches"));
      await go(p, `/admin/orders/${o1.number}/slip`); ok("packing slip has the address and code", (await text(p, ".slip")).includes("1 Test House") && (await text(p, ".slip")).includes("P02-IND-M") && (await text(p, ".slip")).includes("Collect nothing"));
      await go(p, "/admin/orders/NOPE-1234"); ok("unknown order explained", (await text(p, "main h1")) === "No such order");
      /* Two people at once */
      const twin = await order(), a = await open(`/admin/orders/${twin.number}`, { state: owner }), c = await open(`/admin/orders/${twin.number}`, { state: owner }); await ready(a); await ready(c);
      await a.click("main >> text=Mark as packed"); await said(a, "packed"); await c.click("main >> text=Mark as packed"); await c.waitForSelector("main .error"); ok("the second person is told it has changed", (await text(c, "main .error")).includes("already changed"));
      /* Returns: one by UPI, one online, one exchange, one turned down */
      const del = async (o) => { await sql("update orders set status='delivered', payment_status='paid' where id=$1", [o.id]); await sql("insert into order_events (order_id, status) values ($1,'delivered')", [o.id]); };
      const ask = async (o, kind, extra = {}) => { await del(o); const [r] = await sql("insert into returns (order_id, kind, reason, upi, refund, steps) values ($1,$2,'The size does not fit',$3,$4,'[]') returning id", [o.id, kind, extra.upi ?? null, kind === "refund" ? o.price : 0]); await sql("insert into return_items (return_id, order_item_id, qty, new_variant_id) select $1, id, 1, $3 from order_items where order_id=$2", [r.id, o.id, extra.newVariant ?? null]); return r.id; };
      const ret = async (id) => (await sql("select * from returns where id=$1", [id]))[0];
      const cash = await order(), r1 = await ask(cash, "refund", { upi: "test@okbank" });
      await go(p, `/admin/returns/${r1}`); await press(p, "Approve"); await said(p, "Approved"); await press(p, "It has arrived"); await p.click("dialog .btn"); await said(p, "Saved");
      const kept = await sql("select reason, change, stock_after from stock_moves where order_id=$1 and reason in ('return','damaged') order by id", [cash.id]); eq("not ticked: written off, stock the same, both moves recorded", [kept.map((m) => [m.reason, m.change]), kept[0].stock_after - kept[1].stock_after], [[["return", 1], ["damaged", -1]], 1]);
      await press(p, "Refund by UPI"); ok("shows where to send the money", (await text(p, "dialog")).includes("test@okbank")); await p.click("dialog .btn"); await p.waitForSelector("dialog .error"); ok("a UPI reference is needed", (await problem(p)).includes("reference") && (await ret(r1)).refunded_at === null); await p.fill("#ref", "UPI123"); await p.click("dialog .btn"); await said(p, "Refund sent"); eq("UPI refund recorded", await ret(r1).then((r) => [r.status, r.refund_ref]), ["done", "UPI123"]);
      const card = await order({ method: "online" }), r2 = await ask(card, "refund");
      await go(p, `/admin/returns/${r2}`); await press(p, "Approve"); await said(p, "Approved"); await press(p, "It has arrived"); await p.check("dialog [name=good]"); await p.click("dialog .btn"); await said(p, "Saved"); /* By its own movement, for the same reason as below */ eq("ticked: back on sale", await sql("select change, reason from stock_moves where order_id=$1 and variant_id=$2 and reason in ('return','damaged')", [card.id, card.variant]), [{ change: 1, reason: "return" }]);
      await press(p, "Send the refund"); await p.click("dialog .btn"); await said(p, "Refund sent"); eq("Razorpay refund for the piece only", [(await ret(r2)).status, (await refunds(`return-${r2}`)).map((r) => r.amount)], ["done", [card.price * 100]]);
      const swap = await order(), [xl] = await sql("select id, stock from variants where product_id='p02' and colour='Indigo' and size='XL'"), r3 = await ask(swap, "exchange", { newVariant: xl.id });
      await sql("with s as (update variants set stock=stock-1 where id=$1 returning stock) insert into stock_moves (variant_id, change, stock_after, reason) select $1, -1, stock, 'exchange' from s", [xl.id]);
      await go(p, `/admin/returns/${r3}`); await press(p, "Turn down"); await p.fill("#answer", "The piece has been worn."); await p.click("dialog .btn"); await said(p, "Turned down"); /* By its own movement: another test may buy the same size at this moment */ eq("turned down: the kept size goes back", [(await ret(r3)).answer, await sql("select change, reason from stock_moves where order_id=$1 and variant_id=$2", [swap.id, xl.id])], ["The piece has been worn.", [{ change: 1, reason: "exchange" }]]);
    },

    async goods() {
      /* A new product, from empty form to the shop */
      p = await open("/admin/products/new", { state: owner }); await ready(p);
      await p.click("text=Save product"); await p.waitForSelector(".error"); ok("empty form: each problem named", (await p.$$(".product-form .error")).length >= 7, String((await p.$$(".product-form .error")).length)); ok("focus goes to the first problem", await p.waitForFunction(() => document.activeElement.id === "p-name", null, { timeout: 2000 }).then(() => true, () => false));
      const name = `Office test kurta ${Date.now() % 1e5}`;
      await p.fill("#p-name", name); await p.selectOption("#p-category", "Kurtas"); await p.fill("#p-fabric", "Cotton"); await p.fill("#p-price", "₹1,299"); await p.fill("#p-mrp", "1200"); await p.fill("#p-cost", "500"); await p.fill("#p-description", "Straight fit.\nFalls below the knee."); await p.check(".choices label:has-text('Indigo') input"); await p.check(".choices label:has-text('Rust') input"); await p.check(".choices label:text-is('S') input"); await p.check(".choices label:text-is('M') input"); await p.check("label:has-text('Free size') input"); await p.check("label:has-text('Casual') input"); await p.check("label:has-text('In the shop') input");
      await p.click("text=Save product"); await p.waitForSelector("#p-mrp-error"); ok("sale price and sizes checked", (await text(p, ".product-form")).includes("either free size")); await p.fill("#p-mrp", ""); await p.uncheck("label:has-text('Free size') input");
      await p.click("text=Save product"); await p.waitForURL(/products\/p\d+$/); await ready(p); const id = p.url().split("/").pop(); const [made] = await sql("select * from products where id=$1", [id]);
      eq("saved as typed", [made.price, made.mrp, made.cost, made.active, made.new_rank, made.description], [1299, null, 500, true, 1, "Straight fit.\nFalls below the knee."]);
      eq("every colour in every size, no stock", (await sql("select colour, size, stock from variants where product_id=$1 order by colour_order, size_order", [id])).map((v) => `${v.colour} ${v.size} ${v.stock}`), ["Rust S 0", "Rust M 0", "Indigo S 0", "Indigo M 0"]);
      ok("only one product is first among new ones", (await sql("select count(*)::int n from products where new_rank=1"))[0].n === 1);

      /* Photos: a real picture, and files that are not */
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "photos-"));
      const draw = await open("/"); now = p; const big = await draw.evaluate(() => { const c = document.createElement("canvas"); c.width = 2000; c.height = 2000; const x = c.getContext("2d"); x.fillStyle = "#888"; x.fillRect(0, 0, 2000, 2000); x.fillStyle = "#333"; x.fillRect(700, 200, 600, 1600); return c.toDataURL("image/jpeg").split(",")[1]; });
      fs.writeFileSync(`${dir}/one.jpg`, Buffer.from(big, "base64")); fs.writeFileSync(`${dir}/two.jpg`, Buffer.from(big, "base64")); fs.writeFileSync(`${dir}/fake.jpg`, "<svg onload=alert(1)>");
      const indigo = 'section[aria-label="Photos, Indigo"]';
      await p.setInputFiles(`${indigo} input[type=file]`, [`${dir}/one.jpg`, `${dir}/two.jpg`]); ok("two photos added", await said(p, "2 photos added")); await p.waitForFunction((s) => document.querySelectorAll(`${s} img`).length === 2, indigo);
      const photos = await sql("select id, colour, type, length(data) size from photos where product_id=$1 order by place", [id]); eq("stored for that colour, small", photos.map((x) => [x.colour, x.type, x.size < 400000]), [["Indigo", "image/jpeg", true], ["Indigo", "image/jpeg", true]]);
      const served = await p.request.get(`${BASE}/photos/${photos[0].id}`); eq("served as a picture, for good", [served.status(), served.headers()["content-type"], served.headers()["x-content-type-options"], /immutable/.test(served.headers()["cache-control"])], [200, "image/jpeg", "nosniff", true]);
      await p.setInputFiles(`${indigo} input[type=file]`, `${dir}/fake.jpg`); await p.waitForSelector("main .error"); ok("a file that is not a photo is refused", (await text(p, "main .error")).includes("cannot open"));
      await p.click(`${indigo} button:has-text("earlier")`); await said(p, "Photo moved"); await p.waitForFunction(([s, id]) => document.querySelector(`${s} img`).src.includes(`photos%2F${id}`), [indigo, photos[1].id]); eq("order changed", (await sql("select id from photos where product_id=$1 order by place", [id])).map((x) => x.id), [photos[1].id, photos[0].id]);
      await p.click(`${indigo} button:has-text("Delete photo 2")`); await p.click("dialog .btn"); await said(p, "Photo deleted"); eq("deleted", (await p.request.get(`${BASE}/photos/${photos[0].id}`)).status(), 404);

      /* Stock */
      await go(p, `/admin/stock?q=${id}`); await p.click(`button[aria-label^="Indigo, size M"]`); await p.click("dialog .btn"); await p.waitForSelector("dialog .error"); await p.fill("#number", "8"); ok("says what will be for sale", (await text(p, "dialog")).includes("8 will be for sale")); await p.fill("#note", "First delivery"); await p.click("dialog .btn"); await said(p, "8 for sale");
      const o = await order({ product: id, qty: 2 }); await go(p, `/admin/stock?q=${id}`); ok("promised pieces are shown apart", (await p.getAttribute(`button[aria-label^="Indigo, size M"]`, "aria-label")).includes("6 for sale, 2 promised"));
      const change = async (how, number) => { await p.click(`button[aria-label^="Indigo, size M"]`); await p.check(`dialog [value=${how}]`); await p.fill("#number", String(number)); await p.click("dialog .btn"); };
      await change("counted", 7); await said(p, "5 for sale"); eq("counting 7 on the shelf with 2 promised leaves 5", await stock(o.variant), 5);
      await change("counted", 1); await p.waitForSelector("dialog .error"); ok("cannot count fewer than are promised", (await problem(p)).includes("promised")); await p.keyboard.press("Escape");
      await change("damaged", 9); await p.waitForSelector("dialog .error"); ok("cannot lose more than there are", (await problem(p)).includes("Only 5")); await p.fill("#number", "1"); await p.click("dialog .btn"); await said(p, "4 for sale");
      await go(p, `/admin/stock/history?size=${o.variant}`); eq("history, newest first", (await p.$$eval(".list tbody tr td:nth-last-child(2) b", (l) => l.map((x) => x.textContent))), ["−1", "−1", "−2", "+8"]); ok("history says who and why", (await text(p, ".list")).includes(`First delivery, by ${OWNER}`));
      eq("history adds up", (await sql("select coalesce(sum(change),0)::int s from stock_moves where variant_id=$1", [o.variant]))[0].s, 4);

      /* What shoppers see */
      let s = await live(made.slug); ok("the shop shows it, with its photo, text and stock", (await text(s, "h1")) === name && (await s.content()).includes(`/photos/${photos[1].id}`) && (await text(s, "main")).includes("Falls below the knee") && (await s.isEnabled('.size[data-size="M"]')) && !(await s.isEnabled('.size[data-size="S"]')));
      ok("its photo loads", await s.evaluate(() => { const i = document.querySelector("main .photo img"); return i.complete && i.naturalWidth > 0; }));
      /* Editing: a new name keeps the address, a colour taken off is no longer sold */
      await go(p, `/admin/products/${id}`); await p.fill("#p-name", `${name} long`); await p.uncheck(".choices label:has-text('Indigo') input"); await p.click("text=Save changes"); ok("says what happens to the stock", await said(p, "4 pieces in colours or sizes you took off are kept")); eq("address unchanged", (await sql("select slug from products where id=$1", [id]))[0].slug, made.slug);
      s = await live(made.slug); eq("the colour is gone from the shop", [await text(s, "h1"), await s.$$eval(".swatches input", (l) => l.map((e) => e.value))], [`${name} long`, ["Rust"]]);
      await p.check(".choices label:has-text('Indigo') input"); await p.click("text=Save changes"); await said(p, "Product saved"); eq("put back with its stock", await stock(o.variant), 4);
      /* Several at once */
      await go(p, `/admin/products?q=${id}`); const tick = () => p.check(".list .tick input"); await tick(); await p.click("text=Put on sale"); await p.fill("#percent", "95"); await p.click("dialog .btn"); await p.waitForSelector("dialog .error"); await p.fill("#percent", "20"); await p.click("dialog .btn"); await said(p, "now 20% off"); const price = async () => { const [x] = await sql("select price, mrp from products where id=$1", [id]); return [x.price, x.mrp]; }; eq("20% off the full price", await price(), [1039, 1299]);
      await tick(); await p.click("text=Put on sale"); await p.fill("#percent", "50"); await p.click("dialog .btn"); await said(p, "now 50% off"); eq("a second sale starts from the full price", await price(), [650, 1299]);
      await tick(); await p.click("text=End the sale"); await said(p, "back to full price"); eq("sale ended", await price(), [1299, null]);
      await tick(); await p.click('.bulk >> text="Hide"'); await p.click("dialog .btn"); await said(p, "hidden from the shop"); /* Under heavy use an old page can be served for up to three seconds. */
      for (let i = 0; i < 4; i++) { s = await live(made.slug); if ((await text(s, "h1")) !== `${name} long`) break; await s.waitForTimeout(1200); }
      eq("hidden from the shop", await text(s, "h1"), "We can’t find that product");
      ok("best sellers on the home page did not break", (await (await open("/")).$$("main .card")).length > 0);
    },

    async money() {
      /* Reports, on a day long ago with orders whose figures can be worked out by hand */
      const day = "2021-03-10", at = "2021-03-10T12:00:00+05:30";
      await sql("delete from expenses where day=$1", [day]);
      /* Orders an earlier run left on this day are moved out of the way. Deleting them would break the stock history. */
      await sql("update orders set created_at='2019-06-01' where created_at between '2021-03-01' and '2021-03-20'");
      await sql("update products set cost=300, hsn='6204' where id='p02'"); await sql("update products set cost=null where id='p17'");
      const [k] = await sql("select id, price from products where id='p02'"), [c] = await sql("select id, price from products where id='p17'");
      const a = await order({ qty: 2 }), b2 = await order({ status: "cancelled" });
      await sql("update orders set created_at=$2, discount=$3::int, total=items_total-$3::int+delivery_fee where id=$1", [a.id, at, 100]); await sql("update orders set created_at=$2 where id=$1", [b2.id, at]);
      p = await open(`/admin/reports?from=${day}&to=${day}`, { state: owner }); await ready(p);
      const fig = async (name) => (await text(p, `.statement tr:has(th:text-is("${name}")) td`)).replace(/[₹,]/g, "").replace("−", "-");
      const net1 = 2 * k.price - 100, tax = net1 * 5 / 105, r = (x) => String(Math.round(x));
      eq("sales, coupon, GST, cost and profit", [await fig("Pieces sold, at their price"), await fig("Coupons"), await fig("Sales after refunds"), await fig("GST inside those prices"), await fig("Cost of the pieces"), await fig("Profit")], [r(2 * k.price), "-100", r(net1), `-${r(tax)}`, "-600", r(net1 - tax - 600)]);
      ok("a cancelled order does not count", (await text(p, ".office-head")).includes("1 order, 2 pieces"));
      /* An expense, then a piece whose cost is not known */
      await go(p, `/admin/expenses?from=${day}&to=${day}`); await p.click("text=Add an expense"); await p.click("dialog .btn"); await p.waitForSelector("dialog .error"); await p.fill("#e-day", day); await p.fill("#e-amount", "250"); await p.selectOption("#e-kind", "Courier"); await p.fill("#e-note", "=1+1"); await p.click("dialog .btn"); await said(p, "Expense saved"); ok("listed", (await text(p, ".list")).includes("₹250"));
      await go(p, `/admin/reports?from=${day}&to=${day}`); eq("taken off the profit", await fig("Profit"), r(net1 - tax - 600 - 250));
      const u = await order({ product: "p17", colour: "White" }); await sql("update orders set created_at=$2 where id=$1", [u.id, at]); await go(p, `/admin/reports?from=${day}&to=${day}`); ok("no profit shown while a cost is missing, and it says which", (await fig("Profit")) === "Not known" && (await text(p, ".say")).includes("Fill in"));
      /* Files */
      const file = async (name) => (await p.request.get(`${BASE}/admin/download/${name}?from=${day}&to=${day}`)).text();
      const pieces = (await file("pieces")).trim().split("\r\n"); const cell = (name) => pieces[1].split(",")[pieces[0].replace(/^\uFEFF/, "").split(",").indexOf(name)];
      eq("pieces file: one line for each, with its code, HSN and GST", [pieces.length, cell("Code"), cell("HSN"), cell("GST rate")], [3, "P02-IND-M", "6204", "5"]);
      eq("HSN file: the same GST as the report, by code", (await file("hsn")).trim().split("\r\n").slice(1).map((l) => l.split(",").slice(0, 3)), [["6204", "5", "2"], ["Not filled in", "5", "1"]]);
      ok("a cell that looks like a formula is made harmless", (await file("expenses")).includes("'=1+1")); ok("orders file", (await file("orders")).includes(a.number)); ok("stock file", (await file("stock")).includes("P02-IND-M"));
      const [d] = await Promise.all([p.waitForEvent("download"), p.click('.files a >> nth=0')]); eq("download has a clear name", d.suggestedFilename(), `orders-${day}-to-${day}.csv`);
      /* Bad dates */
      await go(p, "/admin/reports?from=2026-13-45&to=x"); ok("bad dates explained", (await text(p, "main .error")).includes("Choose both dates")); await go(p, "/admin/reports?from=2020-01-01&to=2026-01-01"); ok("too long a time explained", (await text(p, "main .error")).includes("a year or less"));
      await sql("delete from expenses where day=$1", [day]); await sql("update products set hsn=null where id='p02'");
      /* The dashboard agrees with the database */
      /* Other parts of this test place orders at the same time, so ask again until nothing changed in between. */
      const week = async () => (await sql("select count(*)::int n, coalesce(sum(total),0)::int s from orders where status not in ('awaiting_payment','expired','cancelled') and (created_at at time zone 'Asia/Kolkata')::date > (now() at time zone 'Asia/Kolkata')::date - 7"))[0];
      let sum; for (let i = 0; i < 6; i++) { sum = await week(); await go(p, "/admin?days=7"); const then = await week(); if (then.n === sum.n && then.s === sum.s) break; }
      eq("dashboard sales and orders", [(await text(p, ".key-figures div:nth-child(1) b")).replace(/[₹,]/g, ""), await text(p, ".key-figures div:nth-child(2) b")], [String(sum.s), String(sum.n)]);
      if (await p.$(".chart-plot")) { await p.focus(".chart-plot"); await p.keyboard.press("End"); await p.waitForSelector(".chart-tip"); ok("chart reads out with the keyboard", /₹[\d,]+, \d+ orders?/.test(await text(p, ".chart-plot [aria-live]"))); await p.click("text=See the numbers as a table"); eq("chart table has a row for each day", (await p.$$(".chart-table tbody tr")).length, 7); }
      ok("numbers in the chart add up to the tile", (await p.$$eval(".chart-table tbody td:last-child", (l) => l.reduce((x, y) => x + Number(y.textContent.replace(/[₹,]/g, "")), 0))) === sum.s);
      /* Every page at every width: nothing wider than the screen, nothing too small to touch, one h1 */
      const one = (await sql("select number from orders order by created_at desc limit 1"))[0].number, back = (await sql("select id from returns order by id desc limit 1"))[0]?.id;
      const pages = ["/admin", "/admin/orders", "/admin/orders?tab=pack", `/admin/orders/${one}`, `/admin/orders/${one}/slip`, "/admin/products", "/admin/products/p02", "/admin/products/new", "/admin/stock", "/admin/stock/history", "/admin/returns?tab=closed", ...(back ? [`/admin/returns/${back}`] : []), "/admin/reports", "/admin/expenses", "/admin/reviews", "/admin/reviews?tab=shown", "/admin/coupons", "/admin/team"];
      /* Long words and full rows on the pages that are empty otherwise. Nothing of it reaches the shop. */
      const [piece] = await sql("select i.id, i.product_id from order_items i left join reviews r on r.order_item_id=i.id where r.id is null order by i.id desc limit 1"), long = "Lovelyclothbutthehemistoolong".repeat(4);
      await sql("insert into reviews (order_item_id, product_id, stars, text, status) values ($1,$2,3,$3,'waiting')", [piece.id, piece.product_id, long]);
      await sql("insert into staff (email, name, rights, added_by) values ('a.very.long.address.for.a.helper@a-long-shop-name.example.com','Width Test','{orders,products,money}',$1) on conflict do nothing", [OWNER]);
      await sql("insert into coupons (code, kind, value, min_order, max_discount, max_uses, used, ends_at) values ('WIDTHTESTCOUPON12345','percent',15,1500,500,10000,4321,now() + interval '9 days') on conflict do nothing");
      await Promise.all([[360, 390, 430], [768, 1024], [1280, 1440]].map(async (widths) => { for (const w of widths) {
        const q = await open(pages[0], { state: owner, w });
        for (const at2 of pages) { await go(q, at2); await q.waitForFunction(() => [...document.querySelectorAll(".office-side nav, .bottom-bar")].some((e) => e.checkVisibility())); if (w < 480 && (at2 === "/admin" || at2 === "/admin/orders")) await q.evaluate(() => { const row = document.querySelector('.list tbody tr:has(a[href^="/admin/orders/"])'); if (!row) return; const link = row.querySelector(".row-link"), warn = document.createElement("span"); link.textContent = "WMWM-KWMW"; row.querySelector(".note.narrow").textContent = "Venkatasubramanian Krishnamurthy"; warn.className = "status-warn"; warn.innerHTML = '<svg class="icon" viewBox="0 0 24 24"></svg>Refund to send'; row.querySelector(".status").replaceChildren(Object.assign(document.createElement("span"), { textContent: "Cancelled" }), warn); row.lastElementChild.textContent = "₹1,25,000"; }); const seen = await q.evaluate((w) => { const small = [...document.querySelectorAll("main :is(a, button, select), main input:not([type=hidden]), .office-side :is(a, button), .bottom-bar :is(a, button)")].filter((e) => { const r = (e.closest("label") ?? e).getBoundingClientRect(); return e.checkVisibility() && r.width > 0 && !e.closest("p, li:has(> p), .note, .sr, .crumbs, td, th, .stock-head, .plain-rows, .say") && !e.classList.contains("sr") && (r.height < 43.5 || r.width < 24); }).map((e) => (e.textContent || e.name || e.className).trim().slice(0, 30)); const wide = [...document.querySelectorAll("main *")].find((e) => e.getBoundingClientRect().right > w + 1 && !e.closest(".table-wrap, .office-tabs, .sr") && e.checkVisibility()); return { wide: Math.max(document.documentElement.scrollWidth, innerWidth) > w ? "page" : wide && wide.className, cut: [...document.querySelectorAll("main .table-wrap")].some((e) => e.checkVisibility() && e.scrollWidth > e.clientWidth + 1), h1: document.querySelectorAll("h1").length, small, bars: [...document.querySelectorAll(".bottom-bar")].filter((e) => e.checkVisibility()).length }; }, w);
          ok(`${at2} at ${w}: fits`, !seen.wide, String(seen.wide)); ok(`${at2} at ${w}: no table is cut off`, !seen.cut); ok(`${at2} at ${w}: one h1`, seen.h1 === 1); ok(`${at2} at ${w}: no status broken inside a word`, await q.evaluate(() => [...document.querySelectorAll(".list .status > span")].filter((e) => e.checkVisibility()).every((e) => e.getClientRects().length <= 1 && e.getBoundingClientRect().height <= 24 * e.textContent.split(" ").length + 1))); ok(`${at2} at ${w}: easy to touch`, w >= 1024 || !seen.small.length, seen.small.join(" | ")); ok(`${at2} at ${w}: right bars`, seen.bars === (w < 1024 ? 1 : 0)); }
        await q.context().close(); } }));
      await sql("delete from reviews where order_item_id=$1", [piece.id]); await sql("delete from staff where name='Width Test'"); await sql("delete from coupons where code='WIDTHTESTCOUPON12345'");
      const m = await open("/admin", { state: owner, w: 390 }); await ready(m); await m.click("text=More"); await m.click("dialog >> text=Reports"); await m.waitForURL(/reports/); await ready(m); ok("the More menu opens a page and closes", !(await m.$("dialog[open]")));
    },
    /* The same day's work with a finger, on a phone and a tablet */
    async phone() {
      for (const w of [390, 768]) {
        const o = await order({ product: "p17", colour: "White" }), at = (t) => `${t} at ${w}`;
        p = await open("/admin", { state: owner, w }); await ready(p);
        await p.tap(".todo a:has-text('to pack')"); await p.waitForURL(/tab=pack/); await p.waitForSelector(".list"); await p.fill(".office-search input", o.number); await p.tap(".office-search .btn"); await p.waitForURL((u) => u.search.includes(o.number)); await p.tap(`.list .row-link:text("${o.number}")`); await p.waitForURL(/orders\/\w{4}-/); await ready(p);
        await p.tap("main .office-head >> text=Mark as packed"); ok(at("packed"), await said(p, "Marked as packed"));
        await p.tap("main .office-head >> text=Send parcel"); await p.fill("#courier", "Test Courier"); await p.fill("#tracking", "TC99"); await p.tap("dialog .btn"); ok(at("sent"), await said(p, "Marked as sent"));
        await p.tap("main .office-head >> text=Mark as out for delivery"); await said(p, "out for delivery"); await p.tap("main .office-head >> text=Mark as delivered"); await p.tap("dialog .btn"); await said(p, "Marked as delivered");
        eq(at("the order is delivered and paid"), await row(o.id).then((x) => [x.status, x.payment_status, x.tracking_number]), ["delivered", "paid", "TC99"]);
        /* Stock, from the bottom bar */
        await p.tap(".bottom-bar >> text=Stock"); await p.waitForURL(/stock/); await ready(p); await p.fill(".office-search input", "poplin"); await p.tap(".office-search .btn"); await p.waitForURL(/poplin/); await p.waitForFunction(() => document.querySelectorAll(".stock-list > section").length === 1);
        const had = await stock(o.variant); await p.tap('button[aria-label^="White, size M"]'); await p.check("dialog [value=received]"); await p.fill("#number", "3"); await p.tap("dialog .btn"); ok(at("stock saved"), await said(p, "Saved")); eq(at("three more pieces"), (await stock(o.variant)) - had, 3);
        /* A product */
        await p.tap(".bottom-bar >> text=Products"); await p.waitForURL(/products/); await ready(p); await p.tap(".list .row-link"); await p.waitForURL(/products\/\w+/); await ready(p); await p.fill("#p-name", ""); await p.tap("text=Save changes"); await p.waitForSelector(".product-form .error"); ok(at("a missing name is pointed out, in view"), await p.waitForFunction(() => { const e = document.activeElement, r = e.getBoundingClientRect(); return e.id === "p-name" && r.top > 0 && r.bottom < innerHeight; }).then(() => true, () => false));
        /* An expense, from the More menu */
        const note = `phone ${w} ${Date.now()}`; await p.tap(".bottom-bar >> text=More"); await p.tap("dialog >> text=Expenses"); await p.waitForURL(/expenses/); await ready(p); await p.tap("text=Add an expense"); await p.fill("#e-amount", "120"); await p.selectOption("#e-kind", "Packaging"); await p.fill("#e-note", note); await p.tap("dialog .btn"); ok(at("expense saved"), await said(p, "Expense saved")); eq(at("one expense"), (await sql("delete from expenses where note=$1 returning amount", [note])).map((x) => Number(x.amount)), [120]);
        await p.context().close();
      }
    },
    /* What each person on the team can open and change, reviews from the order page to the shop, and coupons */
    async people() {
      /* Customers: by mobile number, whether or not they have an account */
      const mobile = String(7000000000 + Math.floor(Math.random() * 9e8)), stamp = Date.now().toString(36), who = `Kavya ${stamp}`;
      const list = []; for (const status of ["delivered", "cancelled", "placed", "expired", "awaiting_payment"]) list.push(await order({ product: "p17", colour: "White", mobile, status })); const single = await order({ product: "p17", colour: "White", status: "placed" });
      await sql("update orders set name = $2, city = 'Madurai', email = 'kavya@example.com' where mobile = $1", [mobile, who]); await sql("update orders set name = $2 where id = $1", [list[0].id, `Old name ${stamp}`]); await sql("update orders set created_at = now() - interval '9 days' where id = $1", [list[0].id]);
      const delivered = (await row(list[0].id)).total, p = await open(`/admin/customers?q=${mobile}`, { state: owner }); await ready(p); const cells = (p) => p.$$eval("main tbody tr", (x) => x.map((r) => [...r.children].map((c) => c.textContent.trim())));
      const [line, ...rest] = await cells(p); eq("one line for one number, with the newest name", [rest.length, line[0], line[1]], [0, `${who}Madurai`, `${mobile}kavya@example.com`]);
      eq("orders nobody paid for do not count, and bought is what was delivered", [line[2], line[3]], ["31 cancelled", `₹${delivered.toLocaleString("en-IN")}`]);
      await go(p, `/admin/customers?q=${encodeURIComponent(`old name ${stamp}`)}`); eq("found by an older name, and still whole", (await cells(p)).map((c) => [c[0], c[2]]), [[`${who}Madurai`, "31 cancelled"]]);
      await go(p, `/admin/customers?q=${mobile}&tab=back`); eq("listed among those who came back", (await cells(p)).length, 1); await go(p, `/admin/customers?q=${single.mobile ?? (await row(single.id)).mobile}&tab=back`); ok("someone with one order is not", (await text(p, "main")).includes("Nobody matches"));
      await go(p, `/admin/customers?q=${encodeURIComponent("%_' or 1=1 --")}`); ok("odd text in the search is only text", (await text(p, "main")).includes("Nobody matches"));
      await go(p, `/admin/customers?q=${mobile}`); await p.click("main tbody a"); await p.waitForURL(/admin\/orders\?q=/); await p.waitForFunction(() => document.querySelector("main h1")?.textContent === "Orders" && document.querySelectorAll("main tbody tr").length > 0); eq("the name leads to their orders", await p.$$eval("main tbody tr", (x) => x.filter((e) => e.checkVisibility()).length), 5);
      /* Other parts order at the same moment, so the page may show the count from just before or just after */
      const count = async () => (await sql("select count(distinct mobile)::int n from orders where status not in ('awaiting_payment','expired')"))[0].n, least = await count(); await go(p, "/admin/customers"); const most = await count(), shown = Number(/Everyone (\d+)/.exec(await text(p, ".office-tabs"))?.[1]); ok("everyone is counted once", shown >= least && shown <= most, `${shown}, wanted ${least} to ${most}`);

      /* Settings: what is connected, without a single secret */
      await go(p, "/admin/settings"); const page = await text(p, "main"), html = await p.content(); ok("test keys are called test keys", page.includes("no real money moves")); ok("the samples are counted", /53 of \d+ products are samples/.test(page), page.slice(0, 500));
      const { readFileSync } = require("fs"), secrets = [process.env.TEST_DATABASE_URL, "fake_secret", "rzp_test_", "hook_secret", "re_fake"]; ok("no key, password or address of the database is on it", !secrets.some((x) => html.includes(x)), secrets.filter((x) => html.includes(x)).join());
      const listed = (await p.$$eval("#set-write ~ ul a", (x) => x.map((e) => e.getAttribute("href")))).sort(), gaps = []; for (const at of ["about", "help", "shipping", "returns", "privacy", "terms"]) { const own = readFileSync(`${__dirname}/../app/(tabs)/(info)/${at}/page.tsx`, "utf8").replace(/\/\*[^]*?\*\//g, ""); if (/\[[A-Z][^\]\n]{3,}[^\]]*\]/.test(own.replace(/\{[^{}]*\}/g, "x"))) gaps.push(`/${at}`); } eq("the pages that wait for the owner are the ones with a gap", listed, gaps.sort());
      eq("each category is counted", (await p.$$eval(".setup-cats .num", (x) => x.reduce((a, e) => a + Number(e.textContent), 0))), (await sql("select count(*)::int n from products where active"))[0].n);
      for (const w of [360, 768]) { const small = await open("/admin/settings", { state: owner, w }); await ready(small); for (const at of ["/admin/settings", "/admin/customers"]) { await go(small, at); ok(`${at} fits at ${w}`, await small.evaluate(() => Math.max(document.documentElement.scrollWidth, innerWidth) <= screen.width)); } await small.context().close(); }
      await p.context().close();
    },
    async team() {
      const stamp = Date.now().toString(36), helper = `helper.${stamp}@example.com`, NAME = `Helper ${stamp}`;
      const o = await open("/admin/team", { state: owner }); await ready(o);
      ok("the owner’s own address is listed", (await text(o, "main")).includes(OWNER));
      const row1 = `tr:has-text("${helper}")`, tick = async (names) => { for (const c of await o.$$("dialog [name=rights]")) await c.setChecked(names.includes(await c.getAttribute("value"))); };
      const give = async (names) => { await o.click(`${row1} >> text=Change`); await tick(names); await o.click("dialog .btn"); await said(o, "Saved"); };
      await press(o, "Add someone"); await o.fill("#t-email", helper); await o.fill("#t-name", NAME); await o.click("dialog .btn"); await o.waitForSelector("dialog .error"); ok("nobody is added without something to do", (await problem(o)).includes("at least one"));
      await tick(["orders"]); await o.click("dialog .btn"); await said(o, "Added to the team"); ok("listed with what they can do", (await text(o, row1)).includes("Orders and returns") && !(await text(o, row1)).includes("Money"));

      /* Orders only */
      const one = await order({ product: "p17", colour: "White" }), h = await open("/admin/orders?tab=delivered&q=nobody"); await signIn(h, helper); await h.waitForSelector(".office-side nav"); ok("signing in opens the same list, with its tab and search", h.url().endsWith("/admin/orders?tab=delivered&q=nobody") && (await h.inputValue(".office-search input")) === "nobody", h.url()); await go(h, "/admin");
      const menu = async () => (await h.$$eval(".office-side nav a > span", (a) => a.map((x) => x.textContent)));
      eq("orders only: the menu", await menu(), ["Dashboard", "Orders", "Returns", "Customers"]);
      ok("orders only: no money and no stock on the dashboard", !(await h.$("#sales")) && !(await h.$("#best")) && !(await h.$("#low")) && Boolean(await h.$("#recent")) && !(await text(h, ".office-note")).includes("₹"));
      const closed = async (list) => { for (const at of list) { await go(h, at); ok(`closed: ${at}`, (await text(h, "main h1")).includes("not part of your work")); } };
      await closed(["/admin/products", "/admin/products/p01", "/admin/products/new", "/admin/stock", "/admin/stock/history", "/admin/reviews", "/admin/reports", "/admin/expenses", "/admin/coupons", "/admin/team", "/admin/settings"]);
      const file = async (name) => (await h.request.get(`${BASE}/admin/download/${name}`)).status();
      eq("orders only: files", [await file("orders"), await file("stock"), await file("pieces"), await file("refunds"), await file("hsn"), await file("expenses"), await file("nothing"), await file("constructor")], [200, 403, 403, 403, 403, 403, 404, 404]);
      await go(h, `/admin/orders/${one.number}`); eq("a piece leads to the shop, not to a closed page", await h.getAttribute(".order-items a", "href"), "/product/" + (await sql("select slug from products where id='p17'"))[0].slug);
      await press(h, "Mark as packed"); await said(h, "Marked as packed"); eq("orders only: can pack, and is named", [(await row(one.id)).status, (await sql("select by from order_events where order_id=$1 and status='packed'", [one.id]))[0].by], ["packed", helper]);

      /* The owner's own actions, sent again with the helper's cookie */
      const again = async (what, page, does, check) => {
        const wait = page.waitForRequest((r) => r.method() === "POST" && Boolean(r.headers()["next-action"])); await does(); const call = await wait; await page.waitForTimeout(600);
        const before = JSON.stringify(await check()), r = await h.request.post(call.url(), { headers: { "next-action": call.headers()["next-action"], "content-type": call.headers()["content-type"], origin: BASE }, data: call.postDataBuffer() });
        ok(`the action itself refuses a helper: ${what}`, r.status() >= 400 && JSON.stringify(await check()) === before, String(r.status()));
      };
      const code = `T${stamp}`.toUpperCase().slice(0, 20), coupon = async () => (await sql("select * from coupons where code=$1", [code]))[0], cup = await open("/admin/coupons", { state: owner }); await ready(cup);
      await press(cup, "Add a coupon"); await cup.fill("#c-code", code.toLowerCase()); await cup.fill("#c-value", "150"); await cup.click("dialog .btn"); await cup.waitForSelector("dialog .error"); ok("150 percent is refused", (await problem(cup)).includes("1 to 100"));
      await cup.fill("#c-value", "15"); await cup.fill("#c-maxDiscount", "100"); await cup.fill("#c-minOrder", "500"); await cup.fill("#c-maxUses", "5"); await cup.click("dialog .btn"); await said(cup, "Coupon saved");
      eq("coupon saved, in capitals", await coupon().then((c) => [c.kind, c.value, c.min_order, c.max_discount, c.max_uses, c.used, c.active]), ["percent", 15, 500, 100, 5, 0, true]);
      const cr = `tr:has-text("${code}")`; ok("and described in words", (await text(cup, cr)).includes("15% off, ₹100 at most, on ₹500 or more"));
      await again("switching a coupon off", cup, () => cup.click(`${cr} >> text=Switch off`), coupon); eq("the owner did switch it off", (await coupon()).active, false);
      const bag = await open("/"); await bag.evaluate(() => localStorage.setItem("bag", JSON.stringify([{ id: "p02", colour: "Indigo", size: "M", qty: 1 }]))); await go(bag, "/bag");
      const tryCode = async () => { await bag.reload(); await bag.waitForSelector("details.coupon, .coupon-on"); /* A code that works again is applied by itself: the bag remembers it. */ if (await bag.$(".coupon-on")) return text(bag, "main"); await bag.$eval("details.coupon", (d) => { d.open = true; }); await bag.fill("#coupon", code); await bag.press("#coupon", "Enter"); await bag.waitForSelector(".coupon-on, .coupon .error"); return text(bag, "main"); };
      ok("switched off: a shopper cannot use it", (await tryCode()).includes("don’t recognise")); await cup.click(`${cr} >> text=Switch on`); await said(cup, "is switched on"); ok("switched on: it takes off what it says", (await tryCode()).includes("−₹100"));
      await again("adding someone to the team", o, async () => { await o.click(`${row1} >> text=Change`); await tick(["orders"]); await o.click("dialog .btn"); }, () => sql("select * from staff where email=$1", [helper]));

      /* A review, from the order page to the shop */
      const shopper = await open("/account"), mail = `buyer.${stamp}@example.com`; await signIn(shopper, mail); await shopper.waitForSelector(".account");
      const two = await order({ product: "p01", colour: "Ivory", size: "L" }), [{ id: who }] = await sql("select id from customers where email=$1", [mail]), slug = (await sql("select slug from products where id='p01'"))[0].slug;
      await sql("update orders set customer_id=$1 where id=$2", [who, two.id]); await go(shopper, `/order/${two.number}`); ok("no review before delivery", !(await shopper.$("#review")));
      await sql("update orders set status='delivered', payment_status='paid' where id=$1", [two.id]); await sql("insert into order_events (order_id, status) values ($1, 'delivered')", [two.id]); await go(shopper, `/order/${two.number}`);
      const words = `Soft, and the collar sits flat. ${stamp}\n<b>Second line</b>`;
      await shopper.click("#review button"); await shopper.click("dialog .btn"); await shopper.waitForSelector("dialog .error"); ok("stars are needed", (await problem(shopper)).includes("1 to 5 stars"));
      await shopper.check("dialog [value='4']"); await shopper.fill("dialog textarea", words); await shopper.click("dialog .btn"); await said(shopper, "Thank you for your review"); ok("the shopper sees it is waiting", (await text(shopper, "#review")).includes("once we have read it"));
      const product = async () => { await bag.goto(`${BASE}/product/${slug}`); await bag.waitForSelector("#reviews"); return text(bag, "#reviews"); };
      ok("not in the shop yet, where only made-up ones are", await product().then((x) => !x.includes(stamp) && /sample reviews/.test(x)));
      await give(["products"]); await go(h, "/admin"); eq("products only: the menu, from the next click", await menu(), ["Dashboard", "Products", "Stock", "Reviews"]); await closed(["/admin/customers", "/admin/settings", "/admin/orders", `/admin/orders/${one.number}`, `/admin/orders/${one.number}/slip`, "/admin/returns", "/admin/returns/1", "/admin/reports", "/admin/team"]); eq("products only: files", [await file("orders"), await file("stock"), await file("pieces")], [403, 200, 403]);
      ok("products only: the stock file has no costs", !(await (await h.request.get(`${BASE}/admin/download/stock`)).text()).includes("Cost of one") && (await (await o.request.get(`${BASE}/admin/download/stock`)).text()).includes("Cost of one"));
      await go(h, "/admin/reviews"); const li = `.read-list li:has-text("${stamp}")`; ok("the review waits, with its words as text", (await text(h, li)).includes("<b>Second line</b>") && (await text(h, li)).includes(two.number) && !(await h.$(`${li} a[href*="/admin/orders"]`)));
      await h.click(`${li} >> text=Show in the shop`); await said(h, "is in the shop"); const now1 = await product();
      ok("in the shop, without a name, and the made-up ones are gone", now1.includes(stamp) && now1.includes("Customer, Chennai") && !/sample/i.test(now1) && !now1.includes("Office Test"), now1.slice(0, 300)); ok("the rating beside the name agrees", /from \d+ reviews?$/.test(await text(bag, ".rate")));
      await bag.goto(`${BASE}/`); await bag.waitForSelector("#reviews"); ok("on the home page only real reviews are left", (await text(bag, "#reviews")).includes(stamp) && !/sample/i.test(await text(bag, "#reviews")));
      await go(shopper, `/order/${two.number}`); ok("the shopper sees it is in the shop", (await text(shopper, "#review")).includes("It is in the shop"));
      await go(h, "/admin/reviews?tab=shown"); await h.click(`${li} >> text=Take out of the shop`); await h.click("dialog .btn"); await h.waitForSelector("dialog .error"); ok("a reason is needed", (await problem(h)).includes("Choose the reason")); await h.check("dialog [name=why] >> nth=4"); await h.click("dialog .btn"); await said(h, "not shown"); ok("gone from the shop", await product().then((x) => !x.includes(stamp) && /sample reviews/.test(x)));
      await go(shopper, `/order/${two.number}`); ok("the shopper reads why", (await text(shopper, "#review")).includes("It is about something else")); await shopper.click("#review button"); await shopper.click("dialog >> text=Delete it"); await said(shopper, "Review deleted"); eq("deleted", (await sql("select count(*)::int n from reviews r join order_items i on i.id=r.order_item_id where i.order_id=$1", [two.id]))[0].n, 0);
      const stranger = await open(`/order/${two.number}`); await ready(stranger); ok("a stranger sees no order and no review form", !(await stranger.$("#review")));

      /* Products without costs */
      const [{ cost }] = await sql("update products set cost = coalesce(cost, 500) where id='p30' returning cost"), html = async () => (await h.request.get(`${BASE}/admin/products/p30`)).text();
      await go(h, "/admin/products/p30"); ok("products only: the cost is neither shown nor sent", !(await h.$("#p-cost")) && !/"cost"|costs you/.test(await html())); ok("nor offered as a filter", !(await (await h.request.get(`${BASE}/admin/products`)).text()).includes("nocost"));
      await h.fill("#p-hsn", "62"); await h.click(".save-bar .btn"); await h.waitForSelector("#p-hsn-error"); await h.fill("#p-hsn", "6214"); await h.fill("#p-brand", `Loom ${stamp}`); await h.click(".save-bar .btn"); await said(h, "Product saved");
      eq("saved, and the cost is still there", await sql("select brand, hsn, cost from products where id='p30'").then((r) => r[0]), { brand: `Loom ${stamp}`, hsn: "6214", cost });
      const p30 = (await sql("select slug from products where id='p30'"))[0].slug; await bag.goto(`${BASE}/product/${p30}`); await bag.waitForSelector(".facts"); ok("the brand is on the product page and can be searched for, the code is not shown", (await text(bag, ".facts")).includes(`Loom ${stamp}`) && !(await bag.content()).includes("6214\"") && (await (await bag.request.get(`${BASE}/api/search?q=${stamp}`)).text()).includes(p30));
      await sql("update products set brand=null, hsn=null where id='p30'");

      /* Money only, then off the team */
      await give(["money"]); await go(h, "/admin"); eq("money only: the menu", await menu(), ["Dashboard", "Reports", "Expenses", "Coupons"]); ok("money only: figures but no orders and no links to closed pages", Boolean(await h.$("#sales")) && !(await h.$("#recent")) && !(await h.$("main a[href^='/admin/products'], main a[href^='/admin/orders'], main a[href^='/admin/stock']")));
      await go(h, "/admin/reports"); ok("the report has no links to closed pages", !(await h.$("main a[href^='/admin/products']"))); const hsn = await h.request.get(`${BASE}/admin/download/hsn`); ok("GST by HSN code downloads", hsn.status() === 200 && (await hsn.text()).includes("HSN,GST rate,Pieces"));
      await o.click(`${row1} >> text=Remove`); await o.click("dialog .btn"); await said(o, "Taken off the team"); await go(h, "/admin/reports"); ok("off the team: the next click is refused", (await text(h, "main h1")).includes("cannot open")); eq("off the team: no files", await file("hsn"), 403);
      await go(h, "/account"); ok("still a shopper, without the office link", !(await text(h, "main")).includes("Store office"));
      await sql("delete from coupons where code=$1", [code]);
      for (const p of [o, h, cup, bag, shopper, stranger]) await p.context().close();
    },
  };
  /* Other tests set some stock directly, so only what changes here counts. */
  const odd = async () => (await sql("select v.id from variants v where v.stock < 0 or v.stock <> (select coalesce(sum(change),0) from stock_moves m where m.variant_id=v.id) order by v.id")).map((v) => v.id), before = await odd();
  for (const [name, run] of Object.entries(parts)) if (!PART || PART === name) await run();
  eq("no stock below zero, and the history matches it", await odd(), before);
  await b.close(); await pool.end();
  console.log(`office ${PART ?? "all"}: ${pass} passed, ${fails.length} failed`); process.exit(fails.length ? 1 : 0);
})().catch(async (e) => { console.log("STOPPED", e.message.slice(0, 500), (e.stack || "").split("\n").filter((l) => l.includes("office-check")).slice(0, 2).join(" ")); if (now) { console.log(now.url(), (await now.textContent("main").catch(() => "")).replace(/\s+/g, " ").slice(0, 500)); await now.screenshot({ path: `${os.tmpdir()}/office-stop.png` }).catch(() => {}); } process.exit(1); });
