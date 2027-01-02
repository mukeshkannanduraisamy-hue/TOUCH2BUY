/* Tests the wishlist of someone with an account, in two real browsers.
   Needs what account-check.js needs. It makes accounts, so never point it at a real store.
   TEST_DATABASE_URL=postgres://... node tests/wishlist-check.js http://localhost:3000 */
const { chromium } = require("playwright");
const pg = require("pg");
const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
if (!process.env.TEST_DATABASE_URL || !/^http:\/\/localhost/.test(BASE)) throw new Error("Needs TEST_DATABASE_URL and a store on localhost");
const pool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL, max: 2 });
let pass = 0, shopper = 0; const fails = [];
const ok = (name, cond, info = "") => { if (cond) pass++; else { fails.push(name); console.log("FAIL", name, info); } };
const eq = (name, a, b) => ok(name, JSON.stringify(a) === JSON.stringify(b), `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
const run = Date.now().toString(36);
const mail = async (to) => (await fetch(`http://localhost:4193/_last?to=${encodeURIComponent(to)}`)).json();

(async () => {
  const b = await chromium.launch();
  const open = async (path, wishes) => {
    const c = await b.newContext({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: { "x-forwarded-for": `198.51.103.${++shopper}` } });
    const p = await c.newPage(); p.setDefaultTimeout(8000);
    p.on("pageerror", (e) => ok(`no script error at ${p.url()}`, false, e.message));
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to (load resource|fetch)/.test(m.text())) ok(`no console error at ${p.url()}`, false, m.text().slice(0, 300)); });
    await p.goto(BASE + "/help"); await p.evaluate((w) => { localStorage.setItem("t2b-loader", String(Date.now())); if (w) localStorage.setItem("wishlist", JSON.stringify(w)); }, wishes); await p.goto(BASE + path); return p;
  };
  const signIn = async (p, email) => { await p.goto(BASE + "/account"); await p.fill("#sign-email", email); await p.click("text=Send me a code"); /* account-check.js, which may run beside this, switches the emails off for a moment */ if (!(await p.waitForSelector("#sign-code", { timeout: 3000 }).catch(() => null))) await p.click("text=Send me a code"); await p.waitForSelector("#sign-code"); await p.fill("#sign-code", (await mail(email)).subject.slice(0, 6)); await p.click(".sign-in button.btn"); await p.waitForSelector(".account"); };
  const inDb = async (email) => (await pool.query("select product_id from wishes w join customers c on c.id = w.customer_id where email = $1 order by added_at, product_id", [email])).rows.map((r) => r.product_id);
  const here = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("wishlist") ?? "[]"));
  /** Waits for what should become true, and gives the last answer when it does not */
  const until = async (get, want) => { let got; for (let i = 0; i < 40; i++) { got = await get(); if (JSON.stringify(got) === JSON.stringify(want)) break; await new Promise((r) => setTimeout(r, 100)); } return got; };
  const heart = (p, id) => p.locator(`[data-wish="${id}"] >> visible=true`).first();
  const mei = `mei.${run}@example.com`, tara = `tara.${run}@example.com`;

  const before = (await pool.query("select count(*)::int n from wishes")).rows[0].n;
  const one = await open("/wishlist", ["p02", "p05"]); await one.waitForSelector(".product-grid.saved .card"); await one.waitForTimeout(500);
  ok("a guest's wishlist is on the device only, and it says so", (await one.textContent(".count")).includes("on this device") && (await pool.query("select count(*)::int n from wishes")).rows[0].n === before);
  await signIn(one, mei); eq("signing in puts it in the account", await until(() => inDb(mei), ["p02", "p05"]), ["p02", "p05"]);
  await one.goto(BASE + "/wishlist"); await one.waitForSelector(".product-grid.saved .card"); ok("and the page says so", (await one.textContent(".count")).includes("2 items saved in your account"), await one.textContent(".count"));

  const two = await open("/shop", ["p19", "p02"]); await signIn(two, mei); eq("another device adds its own pieces, and nothing twice", await until(() => inDb(mei), ["p02", "p05", "p19"]), ["p02", "p05", "p19"]); eq("and has them all", await until(() => here(two), ["p02", "p05", "p19"]), ["p02", "p05", "p19"]);
  await two.goto(BASE + "/wishlist"); await two.waitForSelector(".product-grid.saved .card"); await heart(two, "p05").click(); eq("taking one off reaches the account", await until(() => inDb(mei), ["p02", "p19"]), ["p02", "p19"]);
  await one.goto(BASE + "/shop"); eq("and the first device, with its next page", await until(() => here(one), ["p02", "p19"]), ["p02", "p19"]);

  /* No connection for a while */
  await one.waitForSelector(".card [data-wish]"); await one.waitForTimeout(500); await one.route("**/*", (r) => (r.request().method() === "POST" ? r.abort() : r.continue())); const id = (await one.$$eval(".card [data-wish]", (x) => x.map((e) => e.dataset.wish))).find((k) => !["p02", "p19", "p05"].includes(k));
  await heart(one, id).click(); await one.waitForTimeout(500); eq("without a connection the device remembers", [(await here(one)).includes(id), (await inDb(mei)).includes(id)], [true, false]);
  await one.unroute("**/*"); await one.reload(); eq("and tells the account later", await until(() => inDb(mei), ["p02", "p19", id]), ["p02", "p19", id]);

  /* Fast tapping: the last word counts */
  await one.waitForSelector(".card [data-wish]"); await one.waitForTimeout(500); for (let i = 0; i < 5; i++) await heart(one, id).click(); await until(() => inDb(mei), ["p02", "p19"]); await one.waitForTimeout(600); eq("many quick taps end where they ended", [await inDb(mei), await here(one)], [["p02", "p19"], ["p02", "p19"]]);

  /* Signed out from elsewhere, for a device that was lost or is not theirs: at its next page the list is gone from it, and only what the account never got stays */
  await two.goto(BASE + "/shop"); await until(() => here(two), ["p02", "p19"]); await two.route("**/*", (r) => (r.request().method() === "POST" ? r.abort() : r.continue())); await two.waitForSelector(".card [data-wish]"); await two.waitForTimeout(400); await heart(two, id).click(); await two.waitForTimeout(300); await two.unroute("**/*");
  await one.goto(BASE + "/account/details"); await one.click(".account form button >> nth=-1"); await one.waitForSelector("#sign-email"); await two.reload(); eq("signing out everywhere clears the other devices too", [await until(() => here(two), [id]), await inDb(mei)], [[id], ["p02", "p19"]]); await signIn(one, mei); await until(() => here(one), ["p02", "p19"]);

  /* Signing out, and someone else on the same device */
  await one.goto(BASE + "/account/details"); await one.click(".account form button >> nth=-2"); await one.waitForSelector("#sign-email"); eq("signing out takes the list off the device and leaves it in the account", [await here(one), await inDb(mei)], [[], ["p02", "p19"]]);
  await signIn(one, tara); await one.waitForTimeout(800); eq("the next person starts with their own", [await here(one), await inDb(tara)], [[], []]);

  /* The office can stop selling a piece; made-up ids go nowhere */
  await one.evaluate(() => localStorage.setItem("wishlist", JSON.stringify(["nope", "p02", "<b>"]))); await one.goto(BASE + "/wishlist"); eq("only pieces the shop knows are kept", await until(() => inDb(tara), ["p02"]), ["p02"]);

  await b.close(); await pool.end();
  console.log(`wishlist: ${pass} passed, ${fails.length} failed`); process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.log("STOPPED", e.stack.split("\n").filter((l) => /waiting for|wishlist-check|STOPPED|Timeout/.test(l)).join(" ").slice(0, 600)); process.exit(1); });
