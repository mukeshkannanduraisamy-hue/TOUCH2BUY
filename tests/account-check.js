/* Tests signing in, the account pages, cancelling, returns and exchanges in a real browser.
   Needs what shop-check.js needs, and tests/fake-email.js on 4193. It places orders, so never point it at a real store.
   TEST_DATABASE_URL=postgres://... node tests/account-check.js http://localhost:3000 */
const { chromium } = require("playwright");
const pg = require("pg");
const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
if (!process.env.TEST_DATABASE_URL || !/^http:\/\/localhost/.test(BASE)) throw new Error("Needs TEST_DATABASE_URL and a store on localhost");
const FAKE = "http://localhost:4191", MAIL = "http://localhost:4193";
const pool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL, max: 2 });
const sql = async (q, v) => (await pool.query(q, v)).rows;
let pass = 0, now, shopper = 0; const fails = [];
const ok = (name, cond, info = "") => { if (cond) pass++; else { fails.push(name); console.log("FAIL", name, info); } };
const eq = (name, a, b) => ok(name, JSON.stringify(a) === JSON.stringify(b), `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
const run = Date.now().toString(36);
const mail = async (to) => (await fetch(`${MAIL}/_last?to=${encodeURIComponent(to)}`)).json();
const checkoutJs = `window.Razorpay = class { constructor(o) { this.o = o; } async open() { this.o.handler(await window.fakePay(this.o.order_id)); } };`;
const { createHmac } = require("crypto");

(async () => {
  const b = await chromium.launch();
  const open = async (path, { w = 1440, h = 900 } = {}) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800, extraHTTPHeaders: { "x-forwarded-for": `198.51.102.${++shopper}` } });
    await c.addInitScript(() => { try { localStorage.setItem("t2b-loader", String(Date.now())); } catch { /* an empty page keeps nothing */ } }); // the loading screen has its own test
    const p = await c.newPage(); p.setDefaultTimeout(8000); now = p;
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) ok(`no console error at ${p.url()}`, false, m.text().slice(0, 300)); });
    p.on("pageerror", (e) => ok(`no script error at ${p.url()}`, false, e.message));
    await c.route("https://checkout.razorpay.com/**", (r) => r.fulfill({ contentType: "text/javascript", body: checkoutJs }));
    await p.exposeFunction("fakePay", async (id) => { const d = await (await fetch(FAKE + "/_pay", { method: "POST", body: JSON.stringify({ order_id: id, status: "captured" }) })).json(); return { razorpay_order_id: id, razorpay_payment_id: d.id, razorpay_signature: createHmac("sha256", "fake_secret").update(`${id}|${d.id}`).digest("hex") }; });
    await p.goto(BASE + path); return p;
  };
  const text = async (p, s) => (await p.textContent(s)).replace(/\s+/g, " ").trim();
  const visible = (p, s) => p.locator(`${s} >> visible=true`).first();
  const done = (p) => p.context().close();
  const ask = async (p, email) => { await p.fill("#sign-email", email); await p.click("text=Send me a code"); };
  const signIn = async (p, email) => { await ask(p, email); await p.waitForSelector("#sign-code"); await p.fill("#sign-code", (await mail(email)).subject.slice(0, 6)); await p.click(".sign-in button.btn"); await p.waitForFunction(() => !document.querySelector("#sign-code")); };
  const settled = (p) => p.waitForFunction(() => document.querySelector('button[form="checkout"]')?.getAttribute("aria-busy") === "false");
  const bag = async (p, lines) => { await p.evaluate((l) => localStorage.setItem("bag", JSON.stringify(l)), lines); await p.goto(BASE + "/checkout"); await p.waitForSelector("#checkout"); };
  const fill = async (p, f) => { for (const [k, v] of Object.entries(f)) await p.fill(`#f-${k}`, v); if (!(await p.inputValue("#f-state"))) await p.selectOption("#f-state", "Tamil Nadu"); };
  const place = async (p, how) => { await visible(p, 'button[form="checkout"]').click(); await p.waitForSelector("[name=method]"); await settled(p); await p.check(`[value=${how}]`); await settled(p); await visible(p, 'button[form="checkout"]').click(); await p.waitForURL(/\/order\/[^/]+$/); await p.waitForSelector(".order-head"); return p.url().split("/").pop(); };
  const row = async (n) => (await sql("select * from orders where number=$1", [n]))[0];
  const deliver = async (n, days = 1) => { await sql("update orders set status='delivered', payment_status='paid' where number=$1", [n]); await sql("insert into order_events (order_id, status, at) select id, 'delivered', now() - ($2 || ' days')::interval from orders where number=$1", [n, days]); };
  const line = (id, colour, size, qty = 1) => ({ id, colour, size, qty });
  const mobile = () => String(8000000000 + Math.floor(Math.random() * 9e8));
  const A = { name: "Meena Test", pincode: "600020", line1: "4 Beach Flats", line2: "First Street", city: "Chennai" };

  /* An order placed before there was an account, with the email it will have later */
  const me = `meena.${run}@example.com`, phone = mobile();
  let p = await open("/shop"); await bag(p, [line("p02", "Indigo", "M")]); await fill(p, { ...A, mobile: phone, email: me.toUpperCase() });
  const old = await place(p, "cod"); await done(p);

  /* Signing in */
  p = await open("/account", { w: 390, h: 844 }); await p.waitForSelector("#sign-email");
  ok("signed out: sign-in and what is on this device", (await text(p, "main")).includes("On this device") && await p.isVisible('main a[href="/wishlist"]'));
  await ask(p, "not an email"); await p.waitForSelector("#sign-problem"); ok("bad email explained, and kept", (await text(p, "#sign-problem")).includes("name@example.com") && (await p.inputValue("#sign-email")) === "not an email");
  await fetch(`${MAIL}/_down`, { method: "POST", body: '{"down":true}' }); await ask(p, me); await p.waitForFunction(() => document.querySelector("#sign-problem")?.textContent.includes("could not send")); ok("failed email explained", true); await fetch(`${MAIL}/_down`, { method: "POST", body: '{"down":false}' });
  await ask(p, me); await p.waitForSelector("#sign-code");
  const m = await mail(me); ok("email has the code and says what to do", /^\d{6} is your/.test(m.subject) && m.text.includes("10 minutes") && m.html.includes(m.subject.slice(0, 6)));
  eq("the code field has focus", await p.evaluate(() => document.activeElement.id), "sign-code");
  const code = m.subject.slice(0, 6), wrong = code === "000000" ? "111111" : "000000";
  await p.fill("#sign-code", wrong); await p.click(".sign-in button.btn"); await p.waitForSelector("#sign-problem"); ok("wrong code: tries left are shown", (await text(p, "#sign-problem")).includes("4 tries left"));
  const other = await open("/account"); await other.waitForSelector("#sign-email"); await ask(other, `x${me}`); await other.waitForSelector("#sign-code"); await other.fill("#sign-code", code); await other.click(".sign-in button.btn"); await other.waitForSelector("#sign-problem"); ok("the code does not work in another browser", true); await done(other);
  for (let i = 0; i < 4; i++) { const was = await p.textContent("#sign-problem"); await p.fill("#sign-code", wrong); await p.click(".sign-in button.btn"); await p.waitForFunction((t) => document.querySelector("#sign-problem")?.textContent !== t, was); }
  ok("five wrong codes end it", (await text(p, "#sign-problem")).includes("no longer works") && await p.isVisible("#sign-email"));
  await signIn(p, me); await p.waitForSelector(".account"); ok("signed in", (await text(p, ".account")).includes(me));
  const jar = (await p.context().cookies()).find((c) => c.name === "session"); ok("session cookie is hidden from scripts", jar.httpOnly && jar.secure && jar.sameSite === "Lax");
  ok("only a hash of the key is stored", (await sql("select count(*)::int n from sessions where key_hash=$1", [jar.value]))[0].n === 0);
  ok("a shopper sees no link to the office", !(await p.$('a[href="/admin"]')));

  /* The earlier order joins only with its mobile number */
  ok("earlier orders are counted, not shown", (await text(p, ".add-orders")).includes("1 earlier order") && !(await p.content()).includes(old));
  await p.fill(".add-orders input", mobile()); await p.click(".add-orders button"); await p.waitForSelector(".add-orders .error"); ok("wrong mobile adds nothing", !(await p.content()).includes(old));
  await p.fill(".add-orders input", phone); await p.click(".add-orders button"); await p.waitForSelector(".my-orders"); ok("right mobile adds it", (await text(p, ".my-orders")).includes(old));
  await p.click(".my-orders a.btn"); await p.waitForSelector(".order-head"); ok("account opens an order placed elsewhere", (await text(p, "main")).includes("4 Beach Flats"));

  /* Addresses */
  await p.goto(BASE + "/account/addresses"); await p.waitForSelector("text=Add an address"); await p.click("text=Add an address"); await p.waitForSelector("#address");
  await p.click('button[form="address"]'); await p.waitForSelector("#e-name"); ok("empty address explained", (await p.$$("#address .field > .error")).length >= 6);
  await fill(p, { ...A, mobile: phone }); await p.click('button[form="address"]'); await p.waitForSelector(".address-book li"); ok("address saved", (await text(p, ".address-book")).includes("4 Beach Flats"));
  await p.click(".address-book >> text=Edit"); await p.waitForSelector("#f-line1"); await p.fill("#f-line1", "9 Hill Flats"); await p.click('button[form="address"]'); await p.waitForFunction(() => document.querySelector(".address-book").textContent.includes("9 Hill Flats")); eq("edit changes it, not adds", await p.$$eval(".address-book li", (l) => l.length), 1);
  await p.goto(BASE + "/account/details"); await p.waitForSelector("#d-name"); await p.fill("#d-name", "Meena"); await p.fill("#d-mobile", "12"); await p.click(".details-form .btn"); await p.waitForSelector(".details-form .error"); await p.fill("#d-name", "Meena"); await p.fill("#d-mobile", phone); await p.click(".details-form .btn"); await p.waitForSelector(".details-form .done"); ok("details saved", true);

  /* Checkout uses the account */
  await bag(p, [line("p02", "Indigo", "L", 2), line("p06", "Green", "Free size")]); await p.waitForSelector(".address-row"); ok("checkout offers the saved address", (await text(p, ".address-row")).includes("9 Hill Flats"));
  await settled(p); await p.goto(BASE + "/bag"); await p.click(".coupon summary"); await p.fill("#coupon", "SAMPLE10"); await p.press("#coupon", "Enter"); await p.waitForSelector(".coupon-on"); await p.goto(BASE + "/checkout"); await p.waitForSelector(".address-row"); await settled(p);
  const paid = await place(p, "online"); let o = await row(paid); ok("order belongs to the account", Boolean(o.customer_id) && o.payment_status === "paid" && o.discount === 289, JSON.stringify([o.payment_status, o.discount]));

  /* Cancelling */
  const before = (await sql("select stock from variants where product_id='p02' and colour='Indigo' and size='S'"))[0].stock;
  await bag(p, [line("p02", "Indigo", "S")]); await p.waitForSelector(".address-row"); await settled(p); const gone = await place(p, "online");
  await p.click("text=Cancel this order"); await p.waitForSelector("dialog"); ok("cancelling asks first", (await text(p, "dialog")).includes("full amount")); await p.click("dialog >> text=Cancel the order"); await p.waitForSelector("h1:has-text('was cancelled')");
  o = await row(gone); const refunds = async (ref) => (await (await fetch(FAKE + "/_state")).json()).refunds.filter((r) => r.notes?.ref === ref);
  eq("cancelled, refunded in full, stock back", [o.status, o.payment_status, (await refunds(gone)).map((r) => r.amount), (await sql("select stock from variants where product_id='p02' and colour='Indigo' and size='S'"))[0].stock], ["cancelled", "refunded", [o.total * 100], before]);
  await p.goto(`${BASE}/order/${gone}/return`); await p.waitForSelector("main .empty"); ok("a cancelled order cannot be returned", (await text(p, "main .empty")).includes("once it has been delivered"));

  /* Returning part of an order bought with a coupon */
  await p.goto(`${BASE}/order/${paid}`); await p.waitForSelector(".order-head"); ok("no return before delivery", !(await p.$('a[href$="/return"]')));
  await deliver(paid); await p.reload(); await p.click('a[href$="/return"]'); await p.waitForSelector(".return-form");
  await p.click(".return-form > .btn"); await p.waitForSelector(".return-form > .error"); ok("nothing chosen is explained", (await text(p, ".return-form > .error")).includes("Choose what"));
  await p.click('.return-items input >> nth=0'); await p.click('.return-items [data-more-of]'); await p.selectOption("#r-reason", { index: 1 });
  const sum = await text(p, ".return-sum b"); await p.click(".return-form > .btn"); await p.waitForSelector("#returns"); let [r] = await sql("select r.* from returns r join orders o on o.id=r.order_id where o.number=$1", [paid]);
  eq("the refund shown is the refund saved: 2 x 799 less their share of the coupon", [sum, r.refund, r.status, r.upi], ["₹1,439", 1439, "requested", null]);
  await p.click("text=I changed my mind"); await p.waitForFunction(() => document.querySelector("#returns").textContent.includes("you stopped this")); ok("a return can be stopped while it waits", true);

  /* Exchange: the new size is kept aside at once */
  const xl = async () => (await sql("select stock from variants where product_id='p02' and colour='Indigo' and size='XL'"))[0].stock; const xlBefore = await xl();
  await p.click('a[href$="/return"]'); await p.waitForSelector(".return-form"); await p.click("text=Another size"); await p.click('.return-items input >> nth=0'); await p.selectOption("#r-reason", { index: 1 }); await p.click(".return-form > .btn"); await p.waitForSelector(".return-form > .error"); ok("exchange needs a new size", (await text(p, ".return-form > .error")).includes("new size"));
  await p.click('.return-items [data-size="XL"]'); await p.click(".return-form > .btn"); await p.waitForSelector("#returns >> text=for size XL"); eq("new size kept aside", await xl(), xlBefore - 1);
  await done(p);

  /* Cash order: refund by UPI, from the browser that ordered, without an account */
  p = await open("/shop", { w: 390, h: 844 }); await bag(p, [line("p17", "White", "M")]); await fill(p, { ...A, mobile: mobile() }); const cash = await place(p, "cod"); await deliver(cash); await p.reload(); ok("cash order reads as paid in cash", (await text(p, ".order-facts")).includes("Paid in cash"));
  await p.tap('a[href$="/return"]'); await p.waitForSelector(".return-form"); ok("one item is chosen already", await p.isChecked(".return-items input")); await p.selectOption("#r-reason", { index: 5 }); await p.fill("#r-upi", "nonsense"); await p.tap(".return-form > .btn"); await p.waitForSelector(".return-form > .error"); ok("UPI ID is checked", (await text(p, ".return-form > .error")).includes("name@bank"));
  await p.fill("#r-upi", "meena@okbank"); await p.tap(".return-form > .btn"); await p.waitForSelector("#returns"); ok("cash refund asked for", (await text(p, "#returns")).includes("meena@okbank"));
  await p.goto(`${BASE}/order/${cash}/return`); await p.waitForSelector("main .empty"); ok("the same piece cannot be returned twice", (await text(p, "main .empty")).includes("already being returned"));
  const late = cash; await sql("delete from returns where order_id=(select id from orders where number=$1)", [late]); await sql("update order_events set at = now() - interval '9 days' where status='delivered' and order_id=(select id from orders where number=$1)", [late]); await p.reload(); await p.waitForSelector("main .empty"); ok("after 7 days it is closed", (await text(p, "main .empty")).includes("ended on")); await done(p);

  /* Someone else's account, and signing out */
  p = await open("/account"); await p.waitForSelector("#sign-email"); await signIn(p, `ravi.${run}@example.com`); await p.waitForSelector(".account");
  await p.goto(`${BASE}/order/${paid}`); await p.waitForSelector(".empty"); ok("another account cannot open the order", !(await p.content()).includes("Hill Flats"));
  await p.goto(`${BASE}/order/${paid}/return`); await p.waitForSelector("main .empty"); ok("nor return it", (await text(p, "main .empty")).includes("can’t show"));
  await p.goto(BASE + "/admin"); await p.waitForTimeout(600); ok("a shopper cannot open the office", !(await p.$(".office-nav")) );
  await p.goto(BASE + "/account/details"); await p.click('button:text-is("Sign out everywhere")'); await p.waitForSelector("#sign-email"); await p.goto(BASE + "/account/orders"); await p.waitForURL(/\/account\?next/); ok("signed out: the orders page asks to sign in", true);
  await signIn(p, `ravi.${run}@example.com`); await p.waitForURL(/\/account\/orders$/); ok("signing in returns to the page that was wanted", true); await done(p);
  p = await open("/account?next=https://evil.example"); await p.waitForSelector("#sign-email"); await signIn(p, `ravi.${run}@example.com`); await p.waitForSelector(".account"); ok("a link cannot send someone elsewhere after signing in", p.url() === BASE + "/account"); await done(p);

  eq("the stock history adds up to the stock", (await sql("select count(*)::int n from variants v where v.product_id in ('p02','p06','p17') and v.stock <> (select coalesce(sum(change),0) from stock_moves m where m.variant_id=v.id)"))[0].n, 0);
  await b.close(); await pool.end();
  console.log(`account: ${pass} passed, ${fails.length} failed`); process.exit(fails.length ? 1 : 0);
})().catch(async (e) => { console.log("STOPPED", e.message.slice(0, 500)); if (now) { console.log(now.url(), (await now.textContent("main").catch(() => "")).replace(/\s+/g, " ").slice(0, 700)); await now.screenshot({ path: "/tmp/claude-0/s/814798560854/scratchpad/stop.png" }).catch(() => {}); } process.exit(1); });
