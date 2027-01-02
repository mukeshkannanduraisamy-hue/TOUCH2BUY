/* Tests a shop that starts with nothing: every page before the first product, then the first real product from the office to an order.
   The store must be running on an EMPTY test database, without SAMPLE_PRODUCTS, with both stand-ins and owner@example.com in ADMIN_EMAILS.
   TEST_DATABASE_URL=postgres://... node tests/empty-check.js http://localhost:3000 [folder for pictures] */
const { chromium } = require("playwright");
const pg = require("pg");
const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, ""), SHOTS = process.argv[3], MAIL = "http://localhost:4193";
if (!process.env.TEST_DATABASE_URL || !/^http:\/\/localhost/.test(BASE)) throw new Error("Needs TEST_DATABASE_URL and a store on localhost");
const pool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL, max: 2 });
const sql = async (q, v) => (await pool.query(q, v)).rows;
let pass = 0; const fails = [];
const ok = (name, cond, info = "") => { if (cond) pass++; else { fails.push(name); console.log("FAIL", name, info); } };
const eq = (name, a, b) => ok(name, JSON.stringify(a) === JSON.stringify(b), `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);

(async () => {
  if ((await sql("select count(*)::int n from products"))[0].n) throw new Error("This database already has products. Use an empty one.");
  const b = await chromium.launch();
  const open = async (w, state) => {
    const c = await b.newContext({ viewport: { width: w, height: 844 }, isMobile: w < 800, hasTouch: w < 800, storageState: state, extraHTTPHeaders: { "x-forwarded-for": `198.51.103.${w % 250}` } });
    await c.addInitScript(() => { try { localStorage.setItem("t2b-loader", String(Date.now())); } catch { /* an empty page keeps nothing */ } }); // the loading screen has its own test
    const p = await c.newPage(); p.setDefaultTimeout(8000);
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) ok(`no console error at ${p.url()}`, false, m.text().slice(0, 300)); });
    p.on("pageerror", (e) => ok(`no script error at ${p.url()}`, false, e.message));
    return p;
  };
  const text = async (p, s) => (await p.textContent(s)).replace(/\s+/g, " ").trim();
  const go = async (p, at) => { const r = await p.goto(BASE + at); await p.waitForFunction(() => document.querySelector("main h1") && !document.querySelector("main .bone")); return r.status(); };
  const sound = async (p, at) => {
    const seen = await p.evaluate(() => ({ words: document.body.innerText, wide: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll("main h1").length }));
    ok(`${at}: no broken numbers or words`, !/∞|NaN|undefined|Infinity|\bnull\b/.test(seen.words), seen.words.match(/.{0,30}(∞|NaN|undefined|Infinity|null).{0,30}/)?.[0]);
    ok(`${at}: one heading, nothing sticks out`, seen.h1 === 1 && seen.wide <= 0, JSON.stringify({ h1: seen.h1, wide: seen.wide }));
    return seen.words;
  };
  const shot = (p, name) => SHOTS && p.screenshot({ path: `${SHOTS}/${name}.png` });

  /* Nothing in the shop */
  for (const w of [390, 1440]) {
    const p = await open(w);
    for (const at of ["/", "/shop", "/shop?q=saree&category=kurtas", "/categories", "/outfit", "/wishlist", "/bag", "/checkout", "/track", "/help"]) {
      eq(`${at} at ${w} opens`, await go(p, at), 200);
      const words = await sound(p, `${at} at ${w}`);
      ok(`${at} at ${w}: says nothing about samples`, !/sample/i.test(words.replace(/Sample delivery date/g, "")), words.match(/.{0,40}sample.{0,40}/i)?.[0]);
      await shot(p, `empty-${w}-${at.slice(1).replace(/\W+/g, "-") || "home"}`);
    }
    ok(`home at ${w} says the shop is not open yet`, (await go(p, "/")) && (await text(p, "main")).includes("Nothing is for sale yet"));
    eq(`a product that does not exist at ${w}`, await go(p, "/product/none"), 404);
    await p.context().close();
  }

  /* Nothing in the menus leads to an empty page */
  for (const w of [390, 1440]) {
    const p = await open(w); await go(p, "/categories"); eq(`empty categories page at ${w}: no bare headings`, [await p.$$eval("main h2", (x) => x.length), await p.$$eval('main a[href="/outfit"]', (x) => x.length)], [0, 0]);
    await go(p, "/outfit"); eq(`empty outfit page at ${w}: nothing to press but the way out`, [await p.$$eval("main button", (x) => x.length), await text(p, "main .btn")], [0, "See all products"]);
    if (w > 1000) eq("empty shop: the menu has only New in", await p.$$eval("header nav a, header nav button", (x) => x.map((e) => e.innerText.trim())), ["New in"]);
    await p.context().close();
  }

  /* The first real product */
  let p = await open(1440); await go(p, "/admin/products/new").catch(() => {});
  await p.goto(`${BASE}/admin/products/new`); await p.fill("#sign-email", "owner@example.com"); await p.click("text=Send me a code"); await p.waitForSelector("#sign-code");
  const mail = await (await fetch(`${MAIL}/_last?to=owner@example.com`)).json(); await p.fill("#sign-code", mail.subject.slice(0, 6)); await p.click(".sign-in button.btn"); await p.waitForSelector("#p-name"); const owner = await p.context().storageState();
  /* Every office page before there is anything to show: it says so, and invents nothing */
  await Promise.all([390, 1440].map(async (w) => { const q = await open(w, owner);
    for (const [at, says] of [["/admin", "No orders yet today"], ["/admin/orders", ""], ["/admin/returns", ""], ["/admin/products", ""], ["/admin/stock", ""], ["/admin/reviews", "No review is waiting"], ["/admin/reports", ""], ["/admin/expenses", ""], ["/admin/coupons", "No coupons yet"], ["/admin/team", "Nobody yet"]]) {
      await q.goto(BASE + at); await q.waitForFunction(() => document.querySelector("main h1") && !document.querySelector("main .bone")); const seen = await q.evaluate(() => ({ text: document.querySelector("main").innerText, wide: document.documentElement.scrollWidth > innerWidth, rows: document.querySelectorAll("main table.list tbody tr").length }));
      ok(`${at} with nothing in it, at ${w}`, seen.text.includes(says) && !seen.wide && !/₹[1-9]|NaN|undefined|Infinity/.test(seen.text.replaceAll("₹2,500", "")) && !seen.rows, seen.text.slice(0, 200)); }
    await q.context().close(); }));
  await p.fill("#p-name", "Khadi kurta"); await p.selectOption("#p-category", "Kurtas"); await p.fill("#p-fabric", "Khadi cotton"); await p.fill("#p-price", "1450");
  for (const label of ["Indigo", "Olive"]) await p.check(`.choices label:has-text('${label}') input`);
  for (const label of ["S", "M"]) await p.check(`.choices label:text-is('${label}') input`);
  await p.check("label:has-text('Casual') input"); await p.check("label:has-text('In the shop') input"); await p.click("text=Save product");
  await p.waitForURL(/products\/p\d+$/); const id = p.url().split("/").pop(); eq("its number is not a sample's", id, "p54");
  await sql("update variants set stock=8 where product_id=$1", [id]);
  /* Opened afresh, because Next.js keeps the form that was just left, out of sight. Saved again, so that the shop reads the new stock. */
  await p.goto(`${BASE}/admin/products/${id}`); await p.waitForSelector("#p-description"); await p.fill("#p-description", "Handspun and handwoven."); await p.click(".product-form button[type=submit]"); await p.waitForFunction(() => document.querySelector(".toast.is-on")?.textContent.includes("saved")); await p.context().close();

  for (const w of [390, 1440]) {
    p = await open(w);
    for (const at of ["/", "/shop", "/categories", "/outfit", "/product/khadi-kurta"]) {
      eq(`one product, ${at} at ${w} opens`, await go(p, at), 200);
      const words = await sound(p, `one product, ${at} at ${w}`);
      ok(`one product, ${at} at ${w}: nothing made up`, !/sample|rated|reviews? \(|December|Pongal/i.test(words.replace(/Sample delivery date/g, "")), words.match(/.{0,40}(sample|rated|December|Pongal).{0,40}/i)?.[0]);
      await shot(p, `one-${w}-${at.slice(1).replace(/\W+/g, "-") || "home"}`);
    }
    const page = await text(p, "main"); ok(`its own text and number at ${w}`, page.includes("Handspun and handwoven.") && page.includes("P54") && !page.includes("SAMPLE-") && page.includes("No reviews yet"));
    ok(`no empty “Complete the look” at ${w}`, !(await p.$(".look")));
    ok(`without photos, each colour shows a round dot at ${w}`, await p.$$eval(".swatch .dot", (x) => x.length === 2 && x.every((d) => { const r = d.getBoundingClientRect(); return Math.round(r.width) === 16 && Math.round(r.height) === 16; })));
    eq(`one kurta is no outfit yet at ${w}`, [(await go(p, "/outfit")) && (await text(p, "main .btn")), await p.$$eval('header a[href="/outfit"], header a[href*="discount"]', (x) => x.length)], ["See all products", 0]);
    await go(p, "/shop?fabric=khadi-cotton"); eq(`a fabric typed in the office can be filtered at ${w}`, [await p.$$eval(".product-grid .card", (x) => x.length), (await text(p, ".chips")).includes("Khadi cotton")], [1, true]);
    if (w > 1000) { await p.click("[data-menu]"); eq("the menu lists what is in the shop", await p.$$eval("#menu ul", (x) => [x[0].children.length, x[2].innerText.trim()]), [1, "Khadi cotton"]); }
    await p.context().close();
  }

  /* Someone buys it */
  p = await open(390); await go(p, "/product/khadi-kurta?colour=olive"); await p.click('.size[data-size="M"]'); await p.click(".bottom-bar button:has-text('Buy now')"); await p.waitForSelector("#f-name");
  for (const [k, v] of Object.entries({ name: "Test Person", mobile: "9876500001", pincode: "600001", line1: "12 Test House", line2: "Test Street", city: "Chennai" })) await p.fill(`#f-${k}`, v);
  await p.click('button[form="checkout"] >> visible=true'); await p.waitForSelector("[name=method]"); await p.check("[value=cod]"); await p.click('button[form="checkout"] >> visible=true'); await p.waitForURL(/\/order\//); await p.waitForSelector(".order-head");
  eq("the first order", [await text(p, "h1"), (await sql("select status, total from orders"))[0], (await sql("select stock from variants where product_id=$1 and colour='Olive' and size='M'", [id]))[0].stock], ["Order placed", { status: "placed", total: 1450 }, 7]);

  /* A second piece makes the smallest possible outfit. The database is changed directly, so the shop hears of it from the next save in the office. */
  const [more] = await sql("insert into products (id, slug, name, category, fabric, occasions, price, active) values ('p55', 'wide-trousers', 'Wide trousers', 'Trousers', 'Cotton', '{Casual}', 990, true) returning id"); await sql("insert into variants (product_id, colour, size, colour_order, size_order, stock) values ($1, 'Black', 'M', 0, 0, 3)", [more.id]);
  p = await open(1440, owner); await p.goto(`${BASE}/admin/products/${id}`); await p.waitForSelector("#p-description"); await p.fill("#p-description", "Handspun and handwoven in Erode."); await p.click(".product-form button[type=submit]"); await p.waitForFunction(() => document.querySelector(".toast.is-on")?.textContent.includes("saved")); await p.context().close();
  p = await open(390); await go(p, "/outfit"); await p.waitForSelector(".board"); await shot(p, "two-390-outfit");
  const pieces = () => p.$$eval(".outfit-side h2", (x) => x.map((e) => e.textContent)); eq("two pieces: an outfit, and no arrows where there is nothing to change to", [await pieces(), await p.$$eval(".reel-move", (x) => x.length)], [["Khadi kurta", "Wide trousers"], 0]);
  await p.click(".shuffle"); await p.waitForTimeout(200); eq("shuffle keeps a piece that has no other", await pieces(), ["Khadi kurta", "Wide trousers"]);

  /* Its first photo takes its place in the shop */
  p = await open(1440, owner); await p.goto(`${BASE}/admin/products/${id}`); await p.waitForFunction(() => { const e = document.querySelector("input[type=file]"); return e && Object.keys(e).some((k) => k.startsWith("__reactProps")); }); /* the field listens */ await p.locator("input[type=file]").first().setInputFiles(require("path").join(__dirname, "../public/images/products/p02-cotton-kurta-ivory.webp")); await p.waitForFunction(() => document.querySelector('main img[src*="photo"]')?.naturalWidth); await p.context().close();
  { p = await open(390); await go(p, "/"); const href = await p.getAttribute('main a[href^="/product/"]', "href"), html = await (await p.request.get(BASE + href)).text(), image = html.match(/<meta property="og:image" content="([^"]*)"/)?.[1].replaceAll("&amp;", "&"), u = image && new URL(image), r = u && await p.request.get(BASE + u.pathname + u.search, { headers: { accept: "*/*" } });
    eq("a shared link shows the product's own photo, as a JPEG", [/%2Fphotos%2F\d+/.test(image ?? ""), r?.status(), r?.headers()["content-type"], r ? (await r.body()).length < 300000 : false], [true, 200, "image/jpeg", true]); await p.context().close(); }
  for (const w of [360, 390, 768, 1024, 1440, 1920]) {
    p = await open(w); await go(p, "/"); await p.waitForSelector(".hero-photo.is-now img"); await sound(p, "/");
    /* A large photo, and only the ones that lead to something this shop sells, with its own numbers */
    eq(`the first screen of a shop with two pieces at ${w}`, await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), t = r(".hero-title"), h = r(".hero"), f = r(".hero-photo.is-now img"); return { full: f.left <= 0 && f.right >= innerWidth && f.bottom >= h.bottom, inside: t.left >= 0 && t.right <= innerWidth, drawn: document.querySelector(".hero-photo.is-now img").naturalWidth > 300, tabs: [...document.querySelectorAll("[data-slide-tab]")].map((e) => e.dataset.slideTab), line: document.querySelector(".hero-line").textContent }; }), { full: true, inside: true, drawn: true, tabs: ["womens-fashion", "casual-wear"], line: "2 styles from ₹990." });
    ok(`its own photo is on the home page at ${w}`, await p.$$eval("main img", (x) => x.some((e) => decodeURIComponent(e.src || e.srcset).includes("/photos/")))); await shot(p, `photo-${w}-home`); await p.context().close();
  }
  await b.close();
})().then(() => {}, (e) => { fails.push("stopped"); console.log("STOPPED", e.stack.split("\n").slice(0, 6).join("\n")); }).finally(async () => { console.log(`empty: ${pass} passed, ${fails.length} failed`); await pool.end(); process.exit(fails.length ? 1 : 0); });
