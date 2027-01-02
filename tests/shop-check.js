/* Tests the bag, wishlist, search, checkout and payment in a real browser.
   The store must be running with a TEST database and tests/fake-razorpay.js. It places orders, so never point it at a real store.
   TEST_DATABASE_URL=postgres://... node tests/shop-check.js http://localhost:3000 [bag|cod|pay] */
const { chromium } = require("playwright");
const { createHmac } = require("crypto");
const pg = require("pg");
const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const PART = process.argv[3];
const FAKE = "http://localhost:4191";
if (!process.env.TEST_DATABASE_URL || !/^http:\/\/localhost/.test(BASE)) throw new Error("Needs TEST_DATABASE_URL and a store on localhost");
let now; let shopper = 0; // the page being tested, to describe it if a test stops
const pool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL, max: 2 });
const sql = async (q, v) => (await pool.query(q, v)).rows;
const part = (n) => !PART || PART === n;
let pass = 0; const fails = [];
const ok = (name, cond, info = "") => { if (cond) pass++; else { fails.push(name); console.log("FAIL", name, info); } };
const eq = (name, a, b) => ok(name, JSON.stringify(a) === JSON.stringify(b), `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
const stock = async (id, colour, size) => (await sql("select stock from variants where product_id=$1 and colour=$2 and size=$3", [id, colour, size]))[0].stock;
const orderRow = async (p) => (await sql("select * from orders where number=$1", [p.url().split("/").pop()]))[0];
let mobile = 7000000000 + ({ bag: 1, cod: 2, pay: 3 }[PART] ?? 4) * 1e6 + Math.floor(Math.random() * 9e5);

/* Razorpay's window, replaced by one that answers at once: "pay", "dismiss", "forge" or "slow" */
const checkoutJs = `window.Razorpay = class { constructor(o) { this.o = o; } async open() { window.rzpOptions = JSON.parse(JSON.stringify(this.o)); const r = await window.fakePay(this.o.order_id); r ? this.o.handler(r) : this.o.modal.ondismiss(); } };`;
const pay = (order_id, status) => fetch(FAKE + "/_pay", { method: "POST", body: JSON.stringify({ order_id, status }) }).then((r) => r.json());
const down = (d) => fetch(FAKE + "/_down", { method: "POST", body: JSON.stringify({ down: d }) });
const sign = (text, secret) => createHmac("sha256", secret).update(text).digest("hex");

(async () => {
  const b = await chromium.launch(); 
  const open = async (path, bag = [], { w = 1440, h = 900, act = "pay", wish = [] } = {}) => {
    /* Each shopper gets their own internet address, as in real life */
    const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800, extraHTTPHeaders: { "x-forwarded-for": `198.51.${part("pay") ? 100 : 101}.${++shopper}` } });
    await c.addInitScript(() => { try { localStorage.setItem("t2b-loader", String(Date.now())); } catch { /* an empty page keeps nothing */ } }); // the loading screen has its own test
    const p = await c.newPage(); p.setDefaultTimeout(8000); p.act = act; now = p;
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_FAILED/.test(m.text())) ok(`no console error on ${path}`, false, m.text()); });
    p.on("pageerror", (e) => ok(`no script error on ${path}`, false, e.message));
    await c.route("https://checkout.razorpay.com/**", (r) => p.act === "blocked" ? r.abort() : r.fulfill({ contentType: "text/javascript", body: checkoutJs }));
    await p.exposeFunction("fakePay", async (id) => {
      if (p.act === "wait") await new Promise((r) => setTimeout(r, 900));
      if (p.act === "dismiss" || p.act === "wait") return null;
      if (p.act === "forge") return { razorpay_order_id: id, razorpay_payment_id: "pay_forged", razorpay_signature: "00".repeat(32) };
      const done = await pay(id, p.act === "authorized" ? "authorized" : "captured");
      return { razorpay_order_id: id, razorpay_payment_id: done.id, razorpay_signature: sign(`${id}|${done.id}`, "fake_secret") };
    });
    /* Not from the bag page: it would correct the bag, and say so, before the test is looking */
    await p.goto(BASE + "/terms");
    await p.evaluate(([l, s]) => { localStorage.setItem("bag", JSON.stringify(l)); localStorage.setItem("wishlist", JSON.stringify(s)); }, [bag, wish]);
    await p.goto(BASE + path);
    return p;
  };
  const line = (id, colour, size, qty = 1) => ({ id, colour, size, qty });
  const done = (p) => p.context().close();
  const text = async (p, s) => (await p.textContent(s)).replace(/\s+/g, " ").trim();
  const fill = async (p, over = {}) => {
    await p.waitForSelector("#checkout");
    const f = { name: "Test Person", mobile: String(++mobile), pincode: "600001", line1: "12 Test House", line2: "Test Street", city: "Chennai", ...over };
    for (const [k, v] of Object.entries(f)) await p.fill(`#f-${k}`, v);
    await p.selectOption("#f-state", "Tamil Nadu");
    await settled(p);
    return f;
  };
  const settled = async (p) => { await p.waitForTimeout(80); await p.waitForFunction(() => { const x = document.querySelector('button[form="checkout"]') ?? document.querySelector(".split"); return x?.getAttribute("aria-busy") === "false"; }); };
  /* From the address to the payment stage, then the way to pay */
  const pays = async (p, how) => { await submit(p); await p.waitForSelector("[name=method]"); await settled(p); if (how) await p.check(`[value=${how}]`); await settled(p); };
  const submit = (p) => p.locator('button[form="checkout"] >> visible=true').click();
  const arrive = async (p) => { await p.waitForURL(/\/order\//); await p.waitForSelector(".order-head"); };

  if (part("bag")) {
    let p = await open("/bag", [line("p02", "White", "M", 1), line("p01", "Indigo", "S", 5), line("p03", "Ivory", "XS", 1), line("nope", "Red", "M", 1)]);
    await p.waitForSelector(".lines .line"); await settled(p);
    const notes = await text(p, '[role="status"]:has(.error)');
    ok("says what changed when stock is short", notes.includes("Only 2 left of Block-print") && notes.includes("quantity is now 2") && notes.includes("1 item is no longer sold"), notes);
    eq("the bag itself was corrected", await p.evaluate(() => JSON.parse(localStorage.getItem("bag")).map((l) => [l.id, l.qty])), [["p02", 1], ["p01", 2], ["p03", 1]]);
    ok("sold-out item is marked", (await text(p, '[data-line="p03"]')).includes("Sold out"));
    ok("no checkout until sold-out items go", !(await p.isVisible('a[href="/checkout"]')));
    ok("sold-out item is not charged", (await text(p, ".totals .grand")).endsWith("₹4,597"));
    await p.locator("text=Remove sold-out item >> visible=true").click(); await p.waitForSelector('a[href="/checkout"] >> visible=true');
    eq("focus goes to the heading", await p.evaluate(() => document.activeElement.tagName), "H1");
    for (let i = 0; i < 2; i++) await p.click('[data-line="p02"] [data-more-of]'); await settled(p);
    ok("quantity changes the total", (await text(p, ".totals .grand")).endsWith("₹6,195"), await text(p, ".totals .grand"));
    await p.click(".coupon summary"); await p.fill("#coupon", "wrong"); await p.click("text=Apply"); await p.waitForSelector("#coupon-error .error");
    ok("wrong coupon explained", (await text(p, "#coupon-error")).includes("don’t recognise"));
    await p.fill("#coupon", " sample10 "); await p.press("#coupon", "Enter"); await p.waitForSelector(".coupon-on");
    ok("coupon applied and capped at ₹500", (await text(p, ".totals")).includes("−₹500") && (await text(p, ".totals .grand")).endsWith("₹5,695"));
    ok("savings are the coupon plus the sale price", (await text(p, ".saving")) === "You save ₹2,100 on this order", await text(p, ".saving"));
    for (const [w, at] of [[1440, "#coupon"], [390, "#coupon-peek"]]) {
      const c = await open("/checkout", [line("p05", "Maroon", "Free size", 1)], { w, h: 844 }); await c.waitForSelector("#checkout"); await settled(c); if (w < 800) await c.click(".peek summary >> nth=0");
      await c.click(".coupon summary >> visible=true"); await c.fill(at, "SAMPLE10"); await c.press(at, "Enter"); await c.waitForSelector(".coupon-on >> visible=true"); await settled(c); ok(`a coupon can be used in checkout at ${w}`, (await c.locator(".totals >> visible=true").innerText()).includes("−₹500")); await done(c);
    }
    for (const at of ["/bag", "/checkout"]) { const c = await open(at, [line("p05", "Maroon", "Free size", 1)]); await c.waitForSelector(".totals >> visible=true"); await settled(c); ok(`the side column of ${at} stays in view`, await c.evaluate(() => [...document.querySelectorAll("main *")].some((e) => /px/.test(e.style.getPropertyValue("--stick"))))); await done(c); }
    now = p; await p.click(".coupon-on button"); await p.waitForSelector(".coupon");
    await p.click('[data-line="p01"] >> text=Move to wishlist'); await settled(p);
    eq("moved to wishlist", [await p.evaluate(() => localStorage.getItem("wishlist")), await p.$$eval(".line", (l) => l.length)], ['["p01"]', 1]);
    /* The pincode check in the bag: about the whole bag, not about one item in it */
    const pin = p.locator("#bag-pincode"), answer = () => text(p, "#bag-pin-result");
    await pin.fill("012"); await pin.press("Enter"); await p.waitForSelector("#bag-pin-result .error");
    ok("bag: a wrong pincode is explained", (await answer()).includes("6-digit pincode") && (await pin.getAttribute("aria-invalid")) === "true");
    await pin.fill("600001"); eq("bag: the message goes while typing", await answer(), ""); await pin.press("Enter"); await p.waitForSelector("#bag-pin-result b"); await settled(p);
    ok("bag: the date, the place and cash on delivery", /Delivery by \w{3}, \d+ \w+ to Chennai 600001\s*Cash on Delivery available/.test(await answer()), await answer());
    eq("bag: the focus stays in the field", await p.evaluate(() => document.activeElement.id), "bag-pincode");
    const dear = await open("/bag", [line("p02", "White", "M", 1), line("p05", "Maroon", "Free size", 1)]); await dear.waitForSelector(".totals"); await dear.fill("#bag-pincode", "600001"); await dear.press("#bag-pincode", "Enter"); await dear.waitForSelector("#bag-pin-result b"); await settled(dear);
    ok("bag: over the limit for cash, although the first item is not", (await text(dear, "#bag-pin-result")).includes("not available for this order"), await text(dear, "#bag-pin-result")); await done(dear);
    for (let i = 0; i < 2; i++) await p.click('[data-line="p02"] [data-less]'); await settled(p);
    ok("quantity stops at one", await p.isDisabled('[data-line="p02"] [data-less]'));
    ok("delivery charge and how to avoid it", (await text(p, ".totals")).includes("Delivery₹79") && (await text(p, ".side")).includes("₹201 more for free delivery"), await text(p, ".side"));
    await p.click("[data-remove]"); await p.waitForSelector(".empty");
    ok("empty bag has a way on", (await text(p, ".empty")).includes("Your bag is empty") && await p.isVisible('.empty a[href="/shop"]'));
    await p.goto(BASE + "/checkout"); await p.waitForSelector(".empty");
    ok("checkout with an empty bag", (await text(p, ".empty")).includes("Your bag is empty"));
    await done(p);

    p = await open("/bag", [line("p02", "Purple", "M", 1)]); await p.waitForSelector(".empty");
    ok("a bag emptied by us says why", (await text(p, "main")).includes("1 item is no longer sold, so we took it out")); await done(p);

    /* The server never believes the browser about prices */
    p = await open("/bag", [{ ...line("p02", "White", "M", 1), price: 1 }]); await p.waitForSelector(".line");
    ok("a price added in the browser is ignored", (await text(p, ".totals .grand")).endsWith("₹878"));
    await p.context().route("**/bag", (r) => r.request().method() === "POST" ? r.abort() : r.continue());
    await p.reload(); await p.waitForSelector(".empty");
    ok("bag that cannot load says so", (await text(p, ".empty")).includes("did not load"));
    await p.context().unroute("**/bag"); await p.click("text=Try again"); await p.waitForSelector(".line"); ok("Try again works", true);
    await done(p);

    /* Wishlist */
    p = await open("/wishlist", [], { w: 390, h: 844, wish: ["p02", "p19", "gone"] }); await p.waitForSelector(".card");
    eq("newest saved first", await p.$$eval(".card", (c) => c.map((x) => x.dataset.id)), ["p19", "p02"]);
    ok("missing products are explained", (await text(p, ".count")).includes("1 saved item is no longer sold"));
    await p.tap('[data-quick="p02"]'); await p.tap('dialog [data-size="M"]');
    eq("add to bag from the wishlist", await p.evaluate(() => JSON.parse(localStorage.getItem("bag"))), [line("p02", "White", "M", 1)]);
    await p.tap('[data-wish="p02"]'); await p.waitForFunction(() => document.querySelectorAll(".card").length === 1); ok("un-saving removes the card", true);
    eq("tab bar marks the page", await p.textContent('.tabs [aria-current="page"]'), "Wishlist");
    await done(p);

    /* Search */
    p = await open("/shop"); const q = p.locator("#q-desk");
    const suggest = async (v) => { await q.fill(v); await p.waitForTimeout(450); return p.$$eval("#q-desk-list li", (l) => l.map((x) => x.textContent)); };
    ok("suggestions: category first, then products", (await suggest("sar"))[0].startsWith("Sarees") && (await suggest("sar")).length > 3);
    ok("other spellings are understood", (await suggest("lehnga"))[0]?.startsWith("Lehengas") && (await suggest("kurti")).length > 3);
    ok("a typing mistake still finds it", (await suggest("chikankri")).some((x) => x.includes("Chikankari")));
    eq("nonsense finds nothing", await suggest("zzzzqq"), []);
    await suggest("kurta"); await q.press("ArrowDown"); await q.press("ArrowDown");
    ok("arrow keys choose", (await p.getAttribute('#q-desk-list [aria-selected="true"]', "id")) === (await q.getAttribute("aria-activedescendant")));
    await q.press("Escape"); ok("Esc closes suggestions", !(await p.isVisible("#q-desk-list")));
    await q.fill("silk saree"); await q.press("Enter"); await p.waitForURL(/q=silk/); await p.waitForSelector("h1:has-text('silk saree')");
    ok("Enter searches everything", (await p.$$(".product-grid .card")).length >= 2);
    await suggest("temple"); await p.click("#q-desk-list li a"); await p.waitForURL(/\/product\/kanchipuram/); ok("click opens the product", true);
    await done(p);
  }

  if (part("cod")) {
    const before = await stock("p04", "Sage", "M");
    let p = await open("/checkout", [line("p04", "Sage", "M", 2)], { w: 390, h: 844 });
    await p.waitForSelector("#checkout"); await submit(p); await p.waitForSelector("#e-name");
    eq("empty form: every problem shown, first field focused", [await p.$$eval(".field > .error", (e) => e.length), await p.evaluate(() => document.activeElement.name)], [7, "name"]);
    ok("errors are tied to their fields", (await p.getAttribute("#f-mobile", "aria-describedby")).includes("e-mobile") && (await p.getAttribute("#f-mobile", "aria-invalid")) === "true");
    await fill(p);
    eq("messages go as fields are fixed", await p.$$eval(".field > .error", (e) => e.length), 0);
    ok("delivery date shown", /Delivery by \w{3}, \d+ \w+ to Chennai 600001/.test(await text(p, "#checkout")));
    await p.fill("#f-city", ""); await p.selectOption("#f-state", { index: 0 }).catch(() => {}); await p.evaluate(() => { document.querySelector("#f-state").value = ""; }); await p.fill("#f-pincode", "682001"); await settled(p); await p.waitForFunction(() => document.querySelector("#f-city").value !== "");
    eq("the pincode fills in the city and state", [await p.inputValue("#f-city"), await p.inputValue("#f-state")], ["Kochi", "Kerala"]);
    await p.fill("#f-city", "Chennai"); await p.selectOption("#f-state", "Tamil Nadu");
    ok("the order can be checked without leaving the form", (await p.isVisible(".peek summary")) && (await text(p, ".peek summary")).includes("₹1,998"));
    await p.fill("#f-pincode", "744101"); await settled(p); await p.waitForSelector("text=We do not deliver to"); ok("undeliverable pincode explained", true);
    await submit(p); await p.waitForSelector("[name=method]"); await settled(p);
    ok("no order to a place we do not reach", await p.locator('button[form="checkout"] >> visible=true').isDisabled() && (await text(p, ".deliver-to")).includes("We do not deliver to"));
    await p.goBack(); await p.waitForSelector("#f-pincode"); eq("Back returns to the typed address", await p.inputValue("#f-name"), "Test Person");
    await p.fill("#f-pincode", "781001"); await settled(p); await pays(p);
    ok("no COD where it is not offered", await p.isDisabled("[value=cod]") && (await text(p, "#checkout")).includes("Not offered in Guwahati 781001"));
    await p.click("main >> text=Change"); await p.waitForSelector("#f-pincode"); await p.fill("#f-pincode", "600001"); await settled(p); await pays(p, "cod");
    ok("everything to check is on the payment stage", (await text(p, "#checkout")).includes("12 Test House") && /Delivery by \w{3}, \d+ \w+/.test(await text(p, "#checkout")) && (await text(p, ".checkout")).includes("Mulmul A-line kurta"));
    eq("button says what it does", await p.locator('button[form="checkout"] >> visible=true').textContent(), "Place order");
    /* A coupon on the payment stage, on a phone: it may change the price, and must never send the order */
    const cp = await open("/checkout", [line("p04", "White", "M", 2)], { w: 390, h: 844 }); await fill(cp); const whose = await cp.inputValue("#f-mobile"); await pays(cp, "cod");
    await cp.click(".coupon summary >> visible=true"); await cp.fill("#coupon-pay", "nonsense"); await cp.click("text=Apply >> visible=true"); await cp.waitForSelector("#coupon-pay-error .error");
    await cp.fill("#coupon-pay", "SAMPLE10"); await cp.press("#coupon-pay", "Enter"); await cp.waitForSelector(".coupon-on >> visible=true"); await settled(cp); await cp.waitForTimeout(500);
    eq("a coupon on the payment stage lowers the price and sends no order", [/step=payment/.test(cp.url()), (await text(cp, ".bottom-bar")).includes("₹1,799"), (await sql("select count(*)::int n from orders where mobile=$1", [whose]))[0].n], [true, true, 0]);
    await cp.reload(); await fill(cp); await pays(cp, "cod"); await cp.click("main >> text=Change"); await cp.waitForSelector("#f-pincode", { timeout: 5000 }).catch(() => {}); ok("after a reload, one tap on Change leads back to the address", await cp.isVisible("#f-pincode") && !cp.url().includes("step"), cp.url()); await done(cp);
    const seen = p.locator('button[form="checkout"] >> visible=true'); await seen.dblclick(); await arrive(p);
    const o = await orderRow(p);
    eq("COD order saved", [o.status, o.payment_method, o.payment_status, o.items_total, o.delivery_fee, o.total, o.city], ["placed", "cod", "due", 1998, 0, 1998, "Chennai"]);
    ok("the internet address is stored only as a code", /^[\w-]{24}$/.test(o.connection) && !JSON.stringify(o).includes("198.51."));
    eq("double tap made one order", [(await sql("select count(*)::int n from orders where mobile=$1", [o.mobile]))[0].n, await stock("p04", "Sage", "M")], [1, before - 2]);
    ok("order page", (await text(p, "h1")) === "Order placed" && (await text(p, "main")).includes("Cash on Delivery: ₹1,998") && (await text(p, "main")).includes(o.number));
    eq("progress shows one step done", [await p.$$eval(".progress .is-done", (x) => x.length), await text(p, '.progress [aria-current="step"] b')], [1, "Order placed"]);
    eq("bag emptied", await p.evaluate(() => localStorage.getItem("bag")), "[]");
    await p.click('[data-count], a[href="/bag"] >> visible=true'); await p.click(".empty .link"); await p.waitForURL(/\/order\//); await p.waitForSelector(".order-head"); ok("empty bag links to the last order", p.url().endsWith(o.number));
    const cookie = (await p.context().cookies(p.url())).find((c) => c.name === "order_key");
    ok("order key is hidden from scripts and limited to this page", cookie.httpOnly && cookie.secure && cookie.sameSite === "Lax" && cookie.path === `/order/${o.number}` && o.key_hash !== cookie.value);
    const url = p.url(); await p.reload(); await p.waitForSelector(".order-head"); ok("order opens again in this browser", true); await done(p);
    p = await open("/shop"); await p.goto(url); await p.waitForSelector(".empty");
    ok("a stranger with the link sees nothing private", (await text(p, "h1")).includes("can’t show") && !(await p.content()).includes("Test House") && !(await p.content()).includes(o.mobile));
    /* Tracking from another device */
    const find = async (n, m) => { await p.fill("#t-number", n); await p.fill("#t-mobile", m); await p.click(".track-form .btn"); await p.waitForFunction(() => document.querySelector(".track-form .btn").getAttribute("aria-busy") === "false"); return text(p, ".track [role=status]"); };
    await p.click('main a[href="/track"]'); await p.waitForSelector("#t-number");
    const none = "No order matches that order number and mobile number. Check both and try again.";
    eq("tracking: a wrong mobile and a wrong number get the same answer", [await find(o.number, "9999999999"), await find("ZZZZ-ZZZZ", o.mobile)], [none, none]);
    ok("tracking: bad entries are explained", (await find("12", o.mobile)).includes("8 letters and numbers") && (await find(o.number, "12")).includes("10-digit"));
    const seenIt = await find(o.number.toLowerCase().replace("-", " "), "+91 " + o.mobile);
    ok("tracking works without the cookie, and shows nothing private", seenIt.includes(`Order ${o.number}`) && seenIt.includes("Order placed") && seenIt.includes("Mulmul") && !/Test House|Test Person|₹/.test(seenIt), seenIt);
    await sql("insert into order_events (order_id, status) values ($1,'packed'),($1,'shipped')", [o.id]); await sql("update orders set status='shipped' where id=$1", [o.id]);
    await find(o.number, o.mobile); eq("tracking follows the order", await p.$$eval(".progress .is-done", (x) => x.length), 3);
    for (let i = 0; i < 8; i++) await find(o.number, "9999999999");
    ok("guessing is stopped", (await find(o.number, o.mobile)).includes("too many times"));
    await done(p);
    p = await open("/shop?q=mulmul"); await p.waitForSelector('[data-id="p04"]'); await p.goto(BASE + "/product/mulmul-a-line-kurta"); await p.waitForSelector(".details");
    await done(p);

    /* Coming back to a shop that remembers the address, but only when asked to */
    p = await open("/checkout", [line("p02", "White", "M", 1)]); await fill(p); await p.check("[name=keep]"); await pays(p, "cod"); await submit(p); await arrive(p);
    /* Four more pieces in that order: enough for "Trending now" on the home page, which is brought up to date by the next order */
    await sql("insert into order_items select (jsonb_populate_record(i, to_jsonb(i) - 'id' || jsonb_build_object('id', nextval(pg_get_serial_sequence('order_items','id')), 'variant_id', v.id, 'product_id', v.product_id, 'colour', v.colour, 'size', v.size))).* from order_items i, lateral (select distinct on (product_id) * from variants where product_id in ('p05','p09','p14','p20') order by product_id) v where i.order_id = $1", [o.id]);
    await p.evaluate((l) => localStorage.setItem("bag", JSON.stringify([l])), line("p02", "White", "M")); await p.goto(BASE + "/checkout"); await p.waitForSelector(".address-row");
    ok("remembered address is offered", (await text(p, ".address-row")).includes("12 Test House") && !(await p.$("#f-name")));
    await pays(p, "cod"); await submit(p); await arrive(p); ok("second order without typing anything", (await text(p, "h1")) === "Order placed");
    { /* Other tests may be ordering at the same moment, so it may take a second look */
      const wanted = async () => (await sql("select t.id from (select i.product_id id, sum(i.qty) n from order_items i join orders o on o.id = i.order_id where o.status not in ('awaiting_payment','expired','cancelled') and o.created_at > now() - interval '29 days' group by 1 order by n desc, 1 limit 8) t join products p on p.id = t.id where p.active order by t.n desc, t.id")).map((r) => r.id);
      const h = await p.context().newPage(); let shown, real; for (let i = 0; i < 5; i++) { real = await wanted(); await h.goto(BASE + "/"); await h.waitForSelector("#best"); shown = await h.$$eval("#trending .card", (x) => x.map((e) => e.dataset.id)); if (JSON.stringify(shown) === JSON.stringify(real)) break; await h.waitForTimeout(1000); }
      eq("trending on the home page is what was ordered most", shown, real); ok("and it says what it counts", (await text(h, "#trending")).includes("Ordered most in the last 30 days")); await h.close(); }
    await p.evaluate((l) => localStorage.setItem("bag", JSON.stringify([l])), line("p02", "White", "M")); await p.goto(BASE + "/checkout"); await p.click("text=Edit this address"); await p.waitForSelector("#f-line1");
    eq("it can be edited", await p.inputValue("#f-line1"), "12 Test House"); await p.uncheck("[name=keep]"); await pays(p);
    eq("and forgotten", await p.evaluate(() => localStorage.getItem("address")), "null"); await done(p);
    p = await open("/checkout", [line("p02", "White", "L", 1)]); await fill(p); await pays(p, "cod");
    eq("not remembered unless asked", await p.evaluate(() => JSON.parse(localStorage.getItem("address") ?? "null")), null); await done(p);

    /* Someone else buys the last piece while this shopper fills in the form */
    p = await open("/checkout", [line("p10", "Teal", "S", 1)]); const [any] = await sql("select product_id, colour, size, stock from variants where product_id='p24' and stock > 0 limit 1");
    await p.evaluate((l) => localStorage.setItem("bag", JSON.stringify([l])), line(any.product_id, any.colour, any.size)); await p.reload(); await fill(p); await pays(p, "cod");
    /* With its line in the history, because the office's tests compare the two at any moment */
    const change = (n) => sql("with s as (update variants set stock=stock+$4 where product_id=$1 and colour=$2 and size=$3 returning id, stock) insert into stock_moves (variant_id, change, stock_after, reason) select id, $4::int, stock, 'counted' from s", [any.product_id, any.colour, any.size, n]);
    await change(-any.stock);
    await submit(p); await p.waitForSelector(".empty"); ok("sold out during checkout: stopped and explained", (await text(p, ".empty")).includes("sold out"));
    await change(any.stock);
    await done(p);

    /* The price changes while the form is open */
    p = await open("/checkout", [line("p22", (await sql("select colour from variants where product_id='p22' and stock>1 limit 1"))[0].colour, (await sql("select size from variants where product_id='p22' and stock>1 limit 1"))[0].size)]);
    await fill(p); await pays(p, "cod"); const [{ price }] = await sql("select price from products where id='p22'");
    await sql("update products set price=price+100, mrp=null where id='p22'"); await submit(p); await p.waitForSelector('.checkout-alert');
    ok("new price shown before charging it", (await text(p, '.checkout-alert')).includes("price of something in your bag has changed")); await settled(p);
    ok("typed address is kept", (await text(p, ".deliver-to")).includes("Test Person"));
    await submit(p); await arrive(p); eq("second try orders at the new price", (await orderRow(p)).items_total, price + 100);
    await done(p);

    /* The connection drops after the server saved the order */
    p = await open("/checkout", [line("p02", "Black", "M", 1)]); const f = await fill(p); await pays(p, "cod");
    await p.context().route("**/checkout*", async (r) => { if (r.request().method() !== "POST") return r.continue(); await r.fetch(); await r.abort(); });
    await submit(p); await p.waitForSelector('.checkout-alert'); ok("lost connection explained", (await text(p, '.checkout-alert')).includes("not be charged twice"));
    await p.context().unroute("**/checkout*"); await submit(p); await arrive(p);
    eq("trying again finds the same order", (await sql("select count(*)::int n from orders where mobile=$1", [f.mobile]))[0].n, 1);
    await done(p);

    /* Calling the server directly with nonsense */
    p = await open("/checkout", [line("p02", "White", "L", 1)]); await fill(p, { name: "<img src=x onerror=window.hacked=1>" }); await pays(p, "cod"); await submit(p); await arrive(p);
    ok("text typed into the form cannot run", !(await p.evaluate(() => window.hacked)) && (await text(p, ".order-facts")).includes("<img src=x"));
    await done(p);
  }

  if (part("pay")) {
    const [kurta] = await sql("select colour, size from variants where product_id='p02' and colour='Indigo' order by stock desc limit 1");
    const start = async (act, bag = [line("p02", kurta.colour, kurta.size)], opts = {}) => { const p = await open("/checkout", bag, { act, ...opts }); await fill(p); await pays(p, "online"); await submit(p); await arrive(p); return p; };
    let p = await start("pay", undefined, { w: 390, h: 844 }); let o = await orderRow(p);
    eq("paid order", [o.status, o.payment_status, Boolean(o.razorpay_payment_id), await text(p, "h1")], ["placed", "paid", true, "Order placed"]);
    const opt = await p.evaluate(() => window.rzpOptions);
    ok("Razorpay gets the right amount and brand colour", opt.amount === o.total * 100 && opt.currency === "INR" && opt.key === "rzp_test_fake" && opt.theme.color.toUpperCase() === "#C4004F" && opt.timeout > 1000 && opt.timeout <= 1200, JSON.stringify(opt));
    ok("the secret never reaches the browser", !(await p.content()).includes("fake_secret"));
    await done(p);
    p = await start("authorized"); o = await orderRow(p); const st = await (await fetch(FAKE + "/_state")).json();
    eq("bank-approved payment is collected", [o.payment_status, st.payments.find((x) => x.id === o.razorpay_payment_id).status], ["paid", "captured"]); await done(p);

    p = await start("dismiss"); o = await orderRow(p);
    ok("closing the window keeps the order and the items", o.status === "awaiting_payment" && (await text(p, "h1")) === "Payment not finished" && /until \d+:\d\d [ap]m/.test(await text(p, ".order-head")), await text(p, ".order-head"));
    p.act = "pay"; await p.click(".actions .btn >> nth=0"); await p.waitForSelector("h1:has-text('Order placed')"); eq("pay from the order page", (await orderRow(p)).payment_status, "paid"); await done(p);

    p = await start("dismiss"); await p.click("text=Pay cash on delivery instead"); await p.waitForSelector("h1:has-text('Order placed')"); o = await orderRow(p);
    eq("change to COD", [o.status, o.payment_method, o.payment_status], ["placed", "cod", "due"]); await done(p);

    p = await start("forge"); o = await orderRow(p); await p.waitForTimeout(500);
    eq("a forged success is not believed", [o.status, o.payment_status, await text(p, "h1")], ["awaiting_payment", "pending", "Payment not finished"]);
    await pay(o.razorpay_order_id); await p.waitForSelector("h1:has-text('Order placed')", { timeout: 12000 }); ok("page notices a payment made elsewhere", true); await done(p);

    p = await open("/checkout", [line("p02", kurta.colour, kurta.size)], { w: 390, h: 844, act: "wait" }); await fill(p); await pays(p, "online"); await p.locator("[value=cod]").scrollIntoViewIfNeeded(); await submit(p); await p.waitForSelector("h1:has-text('Opening payment')"); await p.waitForTimeout(100);
    ok("on a phone the payment message is in view", await p.evaluate(() => { const r = document.querySelector("main h1").getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })); await arrive(p); await done(p);
    p = await start("blocked"); eq("Razorpay script blocked: order kept, can retry", await text(p, "h1"), "Payment not finished"); await done(p);

    /* Webhook */
    p = await start("dismiss"); o = await orderRow(p); await p.goto("about:blank");
    const hook = (body, sig) => fetch(BASE + "/api/razorpay", { method: "POST", headers: { "x-razorpay-signature": sig ?? sign(body, "hook_secret") }, body }).then((r) => r.status);
    const event = (amount, id = "pay_hook" + Date.now()) => JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id, order_id: o.razorpay_order_id, amount, currency: "INR", created_at: Math.floor(Date.now() / 1000) } } } });
    const state = async () => { const [x] = await sql("select status, payment_status from orders where id=$1", [o.id]); return [x.status, x.payment_status]; };
    eq("webhook without a good signature refused", [await hook(event(o.total * 100), "bad"), await hook(event(o.total * 100), ""), await hook(event(o.total * 100), sign("other", "hook_secret")), await state()], [401, 401, 401, ["awaiting_payment", "pending"]]);
    eq("webhook with the wrong amount ignored", [await hook(event(100)), await state()], [200, ["awaiting_payment", "pending"]]);
    const good = event(o.total * 100); eq("webhook marks the order paid, twice is harmless", [await hook(good), await hook(good), await state()], [200, 200, ["placed", "paid"]]); await done(p);

    p = await start("dismiss"); o = await orderRow(p); await p.goto("about:blank"); await pay(o.razorpay_order_id, "authorized");
    const approved = JSON.stringify({ event: "payment.authorized", payload: { payment: { entity: { id: "pay_any", order_id: o.razorpay_order_id, amount: o.total * 100 } } } });
    eq("bank-approved payment is collected even if the shopper has left", [await hook(approved), await state()], [200, ["placed", "paid"]]); await done(p);

    /* The same order sent to Razorpay twice at once */
    p = await start("dismiss"); o = await orderRow(p); await p.waitForTimeout(300); await sql("update orders set razorpay_order_id=null where id=$1", [o.id]);
    const twin = await p.context().newPage(); await twin.exposeFunction("fakePay", (id) => { twin.id = id; return null; }); await twin.goto(p.url()); await twin.waitForSelector(".actions"); await p.evaluate(() => { window.rzpOptions = null; });
    await Promise.all([p, twin].map((x) => x.click(".actions .btn >> nth=0"))); await p.waitForFunction(() => window.rzpOptions); await twin.waitForFunction(() => window.rzpOptions);
    const first = await Promise.all([p, twin].map((x) => x.evaluate(() => window.rzpOptions.order_id))); eq("two tabs share one Razorpay order", [first[0] === first[1], (await orderRow(p)).razorpay_order_id === first[0]], [true, true]); await done(p);

    /* What else Razorpay may send */
    p = await start("pay"); o = await orderRow(p); await p.goto("about:blank");
    const big = JSON.stringify({ event: "payment.captured", pad: "x".repeat(300_000) });
    eq("webhook: too long, not JSON, and events it does not need", [await hook(big), await hook("not json"), await hook(JSON.stringify({ event: "order.paid", payload: {} })), await hook(JSON.stringify({ event: "payment.captured" }))], [413, 400, 200, 200]);
    const dollars = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: "pay_usd", order_id: o.razorpay_order_id, amount: o.total * 100, currency: "USD" } } } });
    eq("webhook: another currency changes nothing", [await hook(dollars), await state()], [200, ["placed", "paid"]]);
    const twice = await pay(o.razorpay_order_id), again = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: twice } } });
    const sentBack = async (id) => (await (await fetch(FAKE + "/_state")).json()).refunds.filter((r) => r.payment_id === id).map((r) => r.amount);
    eq("a second payment for the same order goes back once, and the order stays", [await hook(again), await hook(again), await sentBack(twice.id), await state()], [200, 200, [o.total * 100], ["placed", "paid"]]); await done(p);
    p = await start("dismiss"); o = await orderRow(p); await p.click("text=Cancel and put it back in my bag"); await p.waitForURL(/\/bag$/); await p.waitForSelector(".lines .line");
    eq("an unpaid order can be cancelled and goes back in the bag, stock included", [await state(), await p.evaluate(() => JSON.parse(localStorage.getItem("bag")).map((l) => [l.id, l.qty]))], [["cancelled", "pending"], [["p02", 1]]]);
    const after = await pay(o.razorpay_order_id); eq("paid after that all the same: refunded", [await hook(JSON.stringify({ event: "payment.captured", payload: { payment: { entity: after } } })), await state(), await sentBack(after.id)], [200, ["cancelled", "refunded"], [o.total * 100]]);
    const bounced = (await (await fetch(FAKE + "/_state")).json()).refunds.find((r) => r.payment_id === after.id); await fetch(FAKE + "/_bounce", { method: "POST", body: JSON.stringify({ refund_id: bounced.id }) });
    eq("the bank turns the refund down: it waits to be sent again", [await hook(JSON.stringify({ event: "refund.failed", payload: { refund: { entity: { ...bounced, status: "failed" } } } })), await state()], [200, ["cancelled", "refund_due"]]); await done(p);

    /* The answer to the first try was lost, and the shopper changes the address before trying again */
    p = await open("/checkout", [line("p02", kurta.colour, kurta.size)], { act: "dismiss" }); const who = await fill(p); await pays(p, "cod");
    await p.context().route("**/checkout*", async (r) => { if (r.request().method() !== "POST") return r.continue(); await r.fetch(); await r.abort(); });
    await submit(p); await p.waitForSelector(".checkout-alert"); await p.context().unroute("**/checkout*");
    await p.click("text=Change address"); await p.fill("#f-line1", "99 Another House"); await pays(p, "cod"); await submit(p); await p.waitForSelector('.checkout-alert a[href^="/order/"]');
    eq("told that the first order went through, and no second one was made", (await sql("select count(*)::int n, min(line1) line1 from orders where mobile=$1", [who.mobile]))[0], { n: 1, line1: "12 Test House" });
    await p.click(".checkout-alert a"); await p.waitForSelector(".order-head"); eq("and its page opens", await text(p, "h1"), "Order placed"); await done(p);

    /* Paying after the held time, when the last piece has gone to someone else */
    const [v] = await sql("select id, colour, size, stock from variants where product_id='p20' and stock > 0 order by id limit 1"); await sql("with s as (update variants set stock=1 where id=$1 returning id) insert into stock_moves (variant_id, change, stock_after, reason) select id, 1-$2::int, 1, 'corrected' from s", [v.id, v.stock]);
    p = await start("dismiss", [line("p20", v.colour, v.size)]); o = await orderRow(p); await sql("update orders set held_until=now() - interval '1 minute' where id=$1", [o.id]); await p.goto("about:blank");
    let p2 = await open("/checkout", [line("p20", v.colour, v.size)], { act: "pay" }); await p2.waitForSelector("#checkout"); await fill(p2); await pays(p2, "online"); await submit(p2); await arrive(p2).catch(() => {});
    eq("expired stock goes to the next shopper", [(await state())[0], (await orderRow(p2)).payment_status], ["expired", "paid"]); await done(p2);
    await p.goto(`${BASE}/order/${o.number}`); await p.waitForSelector(".order-head"); eq("expired order explained", await text(p, "h1"), "This order was not paid for");
    const late = await pay(o.razorpay_order_id); await p.reload(); await p.waitForSelector("h1:has-text('could not complete')", { timeout: 12000 });
    const refunds = (await (await fetch(FAKE + "/_state")).json()).refunds.filter((r) => r.payment_id === late.id);
    eq("late payment for sold-out items is refunded once, in full", [await state(), refunds.length, refunds[0]?.amount], [["cancelled", "refunded"], 1, o.total * 100]); await done(p);

    /* Put back in bag */
    p = await start("dismiss"); o = await orderRow(p); await sql("update orders set held_until=now() - interval '1 minute' where id=$1", [o.id]); await p.reload(); await p.waitForSelector("text=Put these back in my bag"); ok("an unpaid order that ran out promises no delivery", !(await text(p, ".order-facts")).includes("Delivery by") && (await text(p, ".order-facts")).endsWith("Not paid")); await p.click("text=Put these back in my bag"); await p.waitForURL(/\/bag$/); await p.waitForSelector(".line"); ok("expired order goes back in the bag", true); await done(p);

    /* Razorpay is down */
    const [d] = await sql("select colour, size, stock from variants where product_id='p14' and stock > 4 order by id limit 1");
    p = await open("/checkout", [line("p14", d.colour, d.size)]); await fill(p); await pays(p, "online"); await down(true); await submit(p); await p.waitForSelector('.checkout-alert'); await down(false);
    ok("Razorpay down: nothing charged, stock returned", (await text(p, '.checkout-alert')).includes("nothing was charged") && (await stock("p14", d.colour, d.size)) === d.stock);
    await settled(p); await submit(p); await arrive(p); eq("works on the next try", (await orderRow(p)).payment_status, "paid"); await done(p);
  }

  /* The orders above changed the stock, so every page has to be rebuilt. Ask twice: the first answer can be the old copy. */
  if (part("cod") || part("pay")) for (const path of ["/", "/shop", "/categories", "/wishlist", "/bag", "/checkout", "/account", "/help", "/product/straight-cotton-kurta-with-side-pockets", "/product/kanchipuram-silk-saree-with-temple-border", "/product/linen-saree-with-silver-selvedge"]) {
    const codes = []; for (let i = 0; i < 2; i++) codes.push((await fetch(BASE + path)).status);
    eq(`${path} still opens after stock changed`, codes, [200, 200]);
  }

  await b.close(); await pool.end();
  console.log(`shop ${PART || "all"}: ${pass} passed, ${fails.length} failed`);
  process.exit(fails.length ? 1 : 0);
})().catch(async (e) => { console.log("On screen:", now?.url(), (await now?.innerText("main").catch(() => ""))?.replace(/\s+/g, " ").slice(0, 300)); console.log("STOPPED", PART, e.message.split("\n").slice(0, 4).join(" | "), (e.stack.match(/shop-check\.js:\d+/g) || []).join(" ")); process.exit(1); });
