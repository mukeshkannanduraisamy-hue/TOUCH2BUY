/* Checks the store against the brief, using the sample data.
   npm run build && npm start, then: npm test
   Or: node tests/store-check.js http://localhost:3000 [part]. Parts: layout, layout2, home, list, product, states. The parts do not depend on each other.
   For a site behind a login, set STORAGE_STATE to a saved Playwright session file (never commit that file). */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const { products } = require("../lib/sample-data.ts");
const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const PART = process.argv[3];
const part = (n) => !PART || PART === n;
const ROOT = path.join(__dirname, "..");
const PAGES = { home: "/", list: "/shop", product: `/product/${products[0].slug}` };
const MORE = { bag: "/bag", wishlist: "/wishlist", checkout: "/checkout" };
const INFO = { categories: "/categories", account: "/account", help: "/help", shipping: "/shipping", returns: "/returns", privacy: "/privacy", terms: "/terms" };
const SAVED = { bag: [{ id: "p02", colour: "White", size: "M", qty: 2 }, { id: "p06", colour: "Rust", size: "Free size", qty: 1 }], wishlist: ["p02", "p05", "p19"] };
const productPath = (id) => `/product/${products.find((x) => x.id === id).slug}`;
let pass = 0; const fails = [];
const ok = (name, cond, info = "") => { if (cond) pass++; else { fails.push(name); console.log("FAIL", name, info); } };
const eq = (name, a, b) => ok(name, JSON.stringify(a) === JSON.stringify(b), `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);

(async () => {
  /* Colours are defined in tokens.css and nowhere else */
  const files = ["app", "components", "lib", "scripts", "styles"].flatMap((d) => fs.readdirSync(path.join(ROOT, d), { recursive: true }).map((f) => path.join(d, String(f)))).filter((f) => /\.(css|tsx?|svg)$/.test(f) && f !== path.join("styles", "tokens.css"));
  const colour = /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(|:\s*(white|black|red|gr[ae]y|green|blue)\b|gradient|box-shadow|backdrop-filter/i;
  /* Scripts may use the word "white" as a name, but not a colour value */
  const value = /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\(|gradient/i;
  const bad = files.flatMap((f) => fs.readFileSync(path.join(ROOT, f), "utf8").split("\n").map((l, i) => [f, i + 1, l]).filter(([, , l]) => (f.startsWith("scripts") ? value : colour).test(l)));
  ok("no colours, gradients or shadows outside tokens.css", !bad.length, JSON.stringify(bad));

  const b = await chromium.launch();
  /* Ready = the browser has taken over the server's HTML, so clicks work */
  const ready = (p) => p.waitForFunction(() => ["main", ".product-grid", ".details"].every((s) => { const e = document.querySelector(s); return !e || Object.keys(e).some((k) => k.startsWith("__react")); }) && !document.querySelector("main .bone"));
  const go = async (p, to) => { const r = await p.goto(BASE + to); await ready(p); return r; };
  const open = async (file, w = 1440, h = 900, extra = {}, saved = false) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800, isMobile: w < 800, storageState: process.env.STORAGE_STATE, ...extra });
    if (saved) await c.addInitScript((s) => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v)); }, SAVED);
    const p = await c.newPage();
    p.on("pageerror", (e) => ok(`no script error on ${file} at ${w}`, false, e.message));
    p.on("console", (m) => m.type() === "error" && ok(`no console error on ${file} at ${w}`, false, m.text()));
    /* The store itself cancels page preloads and search suggestions it no longer needs */
    p.on("requestfailed", (r) => { if (!(r.failure()?.errorText === "net::ERR_ABORTED" && /_rsc=|\/api\/search\?/.test(r.url()))) ok(`request ${r.url()}`, false, r.failure()?.errorText); });
    const r = await go(p, file);
    ok(`${file} loads`, r.status() === 200, r.status());
    await p.evaluate(() => document.fonts.ready);
    return p;
  };
  const done = (p) => p.context().close();

  const sized = { ...(part("layout") && { ...PAGES, ...MORE }), ...(part("layout2") && INFO) };
  for (const [name, file] of Object.entries(sized)) for (const w of [320, 390, 768, 1024, 1440, 1920]) {
    const p = await open(file, w, 900, {}, name in MORE);
    const r = await p.evaluate(() => {
      const seen = (e) => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return e.checkVisibility({ visibilityProperty: true }) && b.width > 1 && s.opacity !== "0"; };
      const rgb = (s) => s.match(/[\d.]+/g).map(Number);
      const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const back = (e) => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length < 4 || c[3] > 0) return c; } return [255, 255, 255]; };
      const all = [...document.querySelectorAll("body *")].filter(seen);
      const text = all.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && !e.closest("svg,script"));
      const low = text.filter((e) => !e.matches(":disabled") && !e.closest(":disabled")).map((e) => { const a = lum(rgb(getComputedStyle(e).color).slice(0, 3)), c = lum(back(e).slice(0, 3)); return [(Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05), e.textContent.trim().slice(0, 40)]; }).filter(([n]) => n < 4.5);
      const sale = lum(rgb("179 38 30"));
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        low, small: text.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 13).map((e) => e.textContent),
        red: text.filter((e) => getComputedStyle(e).color === "rgb(179, 38, 30)" && !e.classList.contains("is-sale")).length,
        broken: [...document.images].filter((e) => e.complete && !e.naturalWidth && e.checkVisibility()).map((e) => e.src),
        noAlt: [...document.images].filter((e) => !e.hasAttribute("alt")).length + [...document.querySelectorAll("[role=img]")].filter((e) => !e.closest("[aria-hidden=true]") && !(e.getAttribute("aria-label") || "").trim() ).length,
        noName: all.filter((e) => e.matches("a,button,input,select") && !e.closest("[aria-hidden=true]") && !(e.getAttribute("aria-label") || e.textContent.trim() || e.labels?.length)).map((e) => e.outerHTML.slice(0, 80)),
        ratio: all.filter((e) => e.matches(".photo:not(.photo-banner,.photo-feature)")).map((e) => e.getBoundingClientRect()).filter((r) => Math.abs(r.width / r.height - 0.75) > 0.01).length,
        ids: [...document.querySelectorAll("[id]")].map((e) => e.id).filter((x, i, a) => a.indexOf(x) !== i),
        closed: location.pathname === "/checkout" && !document.querySelector("#checkout"),
        h1: document.querySelectorAll("h1").length,
        bars: [...document.querySelectorAll(".bottom-bar")].filter(seen).length,
        fonts: [getComputedStyle(document.querySelector("h1")).fontFamily.includes("Marcellus"), document.fonts.check("16px Figtree"), document.fonts.check("16px Marcellus")],
        /* A target may be the element itself or its ::after (card links cover the whole card). Links inside sentences are exempt, as in WCAG 2.5.8. */
        touch: innerWidth < 800 ? all.filter((e) => e.matches("a,button,select,input:not([type=checkbox],[type=radio]),.opt,.swatch,summary") && !e.closest(".card h3, p, .short, .info-steps") && !e.matches(".logo,.skip")).map((e) => [e.getBoundingClientRect(), e.textContent.trim() || e.getAttribute("aria-label")]).filter(([r]) => r.height < 44 || r.width < 44).map(([r, t]) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`) : [],
      };
    });
    const at = `${name} at ${w}: `;
    ok(at + "no sideways overflow", r.overflow <= 0, r.overflow);
    eq(at + "text contrast 4.5:1", r.low, []);
    eq(at + "text 13px or larger", r.small, []);
    eq(at + "red only on sale prices", r.red, 0);
    eq(at + "every photo described", r.noAlt, 0);
    eq(at + "no broken pictures", r.broken, []);
    eq(at + "every control named", r.noName, []);
    eq(at + "product photos are 3:4", r.ratio, 0);
    eq(at + "no repeated ids", r.ids, []);
    eq(at + "one h1", r.h1, 1);
    /* While checkout is closed it is only a message, with no bar */
    eq(at + "bottom bars", r.bars, w < 1024 && !r.closed ? 1 : 0);
    eq(at + "brand fonts loaded", r.fonts, [true, true, true]);
    eq(at + "touch areas 44px", r.touch, []);
    await done(p);
  }

  let p;
  /* Home */
  if (part("home")) {
  p = await open(PAGES.home);
  eq("home sections in order", await p.$$eval("main > section", (s) => s.map((x) => x.id)), ["banner", "categories", "arrivals", "occasions", "featured", "best", "reviews", "trust"]);
  ok("banner button on first screen, desktop", await p.$eval(".banner .btn", (e) => e.getBoundingClientRect().bottom <= innerHeight));
  await p.click('[data-move="1"]'); await p.waitForTimeout(600);
  ok("arrivals arrow scrolls", await p.$eval(".rail", (e) => e.scrollLeft > 200));
  await p.hover('[data-occ="Office"]');
  ok("occasion photo follows pointer", (await p.textContent(".occ-photo")).includes("Linen shirt dress"));
  /* Clothing menu */
  await p.click("[data-menu]");
  eq("menu lists every category", await p.$$eval(".menu-tiles b", (x) => x.map((e) => e.textContent)), [...new Set(products.map((x) => x.category))].sort((a, b) => ["Kurtas", "Sarees", "Lehengas", "Dresses", "Tops", "Trousers", "Co-ord sets", "Dupattas"].indexOf(a) - ["Kurtas", "Sarees", "Lehengas", "Dresses", "Tops", "Trousers", "Co-ord sets", "Dupattas"].indexOf(b)));
  await p.keyboard.press("Escape");
  ok("Esc closes the menu and focus returns", !(await p.$("#menu")) && await p.evaluate(() => "menu" in document.activeElement.dataset));
  await p.keyboard.press("Enter"); await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); await p.keyboard.press("Tab");
  ok("menu opens with the keyboard", await p.isVisible("#menu"));
  await p.mouse.click(700, 850);
  ok("clicking elsewhere closes the menu", !(await p.$("#menu")));
  await p.click("[data-menu]"); await p.click('.menu-tiles a:has-text("Sarees")'); await p.waitForURL(/category=sarees/); await p.waitForSelector(".product-grid .card");
  eq("menu link opens the list, closes the menu and marks the page", [await p.$$eval("#menu", (x) => x.length), await p.textContent('.nav [aria-current="page"]')], [0, "Sarees"]);
  await p.fill("#q-desk", "linen"); await p.waitForSelector(".suggest img");
  eq("every suggested product has a picture", await p.$$eval('.suggest a[href^="/product/"]', (x) => x.filter((e) => !e.querySelector("img")).length), 0);
  await go(p, "/");
  await p.click('[data-occ="Office"]'); await p.waitForURL(/occasion=office/); await p.waitForSelector(".product-grid .card");
  eq("occasion opens filtered list", await p.textContent("h1"), "Office wear");
  await done(p);
  p = await open(PAGES.home, 390, 844);
  ok("banner button clear of the bottom bar, mobile", await p.evaluate(() => document.querySelector(".banner .btn").getBoundingClientRect().bottom <= document.querySelector(".bottom-bar").getBoundingClientRect().top));
  eq("mobile tabs", await p.$$eval(".tabs :is(a, button)", (a) => a.map((x) => x.textContent.trim())), ["Home", "Categories", "Search", "Wishlist", "Account"]);
  await p.tap('.tabs a:has-text("Categories")'); await p.waitForSelector(".cat-grid");
  eq("Categories tab opens all categories", [new URL(p.url()).pathname, await p.$$eval(".cat-grid li", (x) => x.length), (await p.textContent('.tabs [aria-current="page"]')).trim()], ["/categories", 8, "Categories"]);
  await p.tap('.tabs a:has-text("Account")'); await p.waitForSelector(".rows");
  eq("Account tab opens a page", await p.textContent("h1"), "Account");
  await go(p, "/");
  await p.click("[data-focus-search]"); await p.keyboard.type("linen"); await p.keyboard.press("Enter"); await p.waitForURL(/q=linen/); await p.waitForSelector(".product-grid .card");
  ok("search finds linen", (await p.textContent(".count")).startsWith("5 items"), await p.textContent(".count"));
  await done(p);

  }

  /* List */
  if (part("list")) {
  p = await open(PAGES.list);
  eq("desktop shows 4 columns", await p.$eval(".product-grid", (g) => getComputedStyle(g).gridTemplateColumns.split(" ").length), 4);
  eq("filter groups", await p.$$eval(".fgroup summary", (s) => s.map((x) => x.textContent.trim())), ["Category", "Size", "Colour", "Price", "Fabric", "Occasion", "Discount"]);
  await go(p, "/shop?show=1000");
  const stock = (x) => Object.values(x.stock).flatMap(Object.values).reduce((a, b) => a + b, 0);
  const flags = (await p.$$eval(".product-grid .card", (c) => c.map((x) => [x.dataset.id, x.querySelectorAll(".flag").length, x.querySelector(".flag")?.textContent || ""]))).map(([id, n, t]) => [n, t, stock(products.find((x) => x.id === id))]);
  eq("every product is listed", flags.length, products.length);
  ok("at most one label per card", flags.every(([n]) => n <= 1));
  ok("'Only N left' always equals stock, and only at 1 or 2", flags.every(([, t, n]) => (/^Only/.test(t) ? t === `Only ${n} left` && n <= 2 : n > 2 || n === 0)));
  await go(p, "/shop");
  /* The list has caught up when the address and the results agree */
  const settled = async (part) => { await p.waitForURL((u) => part instanceof RegExp ? part.test(u.search) : u.search === part); await p.waitForSelector('.results[aria-busy="false"]'); };
  await p.check('[name=category][value=kurtas]'); await p.check('[name=category][value=sarees]'); await p.check('[name=colour][value=teal]');
  await settled("?category=kurtas&category=sarees&colour=teal");
  const want = products.filter((x) => ["Kurtas", "Sarees"].includes(x.category) && x.colours.includes("Teal")).map((x) => x.id).sort();
  eq("filters combine correctly", (await p.$$eval(".product-grid .card", (c) => c.map((x) => x.dataset.id))).sort(), want);
  eq("chips shown", await p.$$eval(".chip", (c) => c.map((x) => x.textContent.trim())), ["Kurtas", "Sarees", "Teal"]);
  await p.reload(); await ready(p);
  eq("filters survive reload", await p.$$eval(".chip", (c) => c.length), 3);
  await p.click(".chip >> nth=2"); await settled("?category=kurtas&category=sarees");
  ok("removing a chip widens the list", (await p.textContent(".count")).startsWith("13 items"), await p.textContent(".count"));
  await p.click("[data-clear]"); await settled("");
  await p.selectOption("#sort", "low"); await settled("?sort=low");
  await p.click("[data-more]"); await settled(/show=32/);
  eq("focus moves to the first new product", await p.evaluate(() => [...document.querySelectorAll(".product-grid .card h3 a")].indexOf(document.activeElement)), 16);
  eq("show more loads all", await p.$$eval(".product-grid .card", (c) => c.length), 32);
  const prices = await p.$$eval(".product-grid .card strong", (s) => s.map((x) => +x.textContent.replace(/\D/g, "")));
  ok("price sort, sold out last", prices.slice(0, -1).every((v, i) => !i || prices[i - 1] <= v) && (await p.textContent(".product-grid .card:last-child .flag")) === "Sold out");
  ok("sold-out card has no quick add", !(await p.$('.card[data-id="p19"] [data-quick]')));
  await go(p, PAGES.list);
  await p.click('[data-quick="p01"]');
  ok("quick add popover opens in the card", await p.isVisible('.card[data-id="p01"] .popover'));
  ok("popover fits inside the photo", await p.evaluate(() => document.querySelector(".popover").getBoundingClientRect().top >= document.querySelector('.card[data-id="p01"] .card-media').getBoundingClientRect().top));
  ok("sold-out size cannot be picked", await p.isDisabled('.popover [data-size="XL"]'));
  ok("sold out is announced", /sold out/.test(await p.textContent('.popover [data-size="XL"]')));
  await p.keyboard.press("Escape");
  ok("Esc closes and focus returns", !(await p.$(".popover")) && await p.evaluate(() => document.activeElement.dataset.quick === "p01"));
  await p.keyboard.press("Enter"); await p.keyboard.press("Tab"); await p.keyboard.press("Enter");
  eq("keyboard adds size S", await p.evaluate(() => JSON.parse(localStorage.getItem("bag"))), [{ id: "p01", colour: "Indigo", size: "S", qty: 1 }]);
  ok("still on the list", new URL(p.url()).pathname === "/shop");
  for (let i = 0; i < 2; i++) { await p.click('[data-quick="p01"]'); await p.click('.popover [data-size="S"]'); }
  eq("cannot add more than stock (2)", await p.textContent('[data-count="bag"]'), "2");
  await p.click('[data-wish="p02"]');
  eq("wishlist saved", await p.getAttribute('[data-wish="p02"]', "aria-pressed"), "true");
  await p.hover('.card[data-id="p05"]'); await p.waitForTimeout(300);
  eq("second photo on hover", await p.$eval('.card[data-id="p05"] .photo-alt', (e) => getComputedStyle(e).opacity), "1");
  await go(p, PAGES.list + "?q=" + encodeURIComponent('<img src=x onerror="window.hacked=1">') + "&category=<b>x</b>");
  ok("search text cannot inject code", !(await p.evaluate(() => window.hacked)) && !(await p.$("main img")));
  ok("no results state", await p.isVisible(".empty"));
  await go(p, "/shop?category=nope&category=sarees&category=sarees&sort=zzz&show=-5&price=1&q=" + "a".repeat(500));
  eq("bad address values are dropped", [await p.$$eval(".chip", (c) => c.map((x) => x.textContent.trim())), await p.inputValue("#sort")], [["Sarees"], "best"]);
  /* Back returns to the filtered list, not a fresh one */
  await go(p, "/shop?category=sarees&sort=low");
  await p.click(".product-grid .card h3 a"); await p.waitForURL(/\/product\//); await p.waitForSelector(".details");
  await p.goBack(); await p.waitForSelector(".product-grid .card");
  eq("browser Back keeps filters", [new URL(p.url()).search, await p.textContent("h1")], ["?category=sarees&sort=low", "Sarees"]);
  await done(p);

  p = await open(PAGES.list, 390, 844);
  eq("mobile shows 2 columns", await p.$eval(".product-grid", (g) => getComputedStyle(g).gridTemplateColumns.split(" ").length), 2);
  ok("no hover photo on mobile", !(await p.isVisible(".photo-alt")));
  await p.tap('[data-quick="p03"]'); await p.waitForTimeout(300);
  ok("mobile quick add is a bottom sheet", await p.evaluate(() => { const r = document.querySelector("dialog.sheet[open]").getBoundingClientRect(); return Math.round(r.bottom) === innerHeight && r.width === innerWidth; }));
  await p.tap('dialog [data-size="M"]'); await p.waitForTimeout(100);
  eq("sheet adds to bag and closes", [await p.textContent('[data-count="bag"]'), await p.$$eval("dialog", (d) => d.length)], ["1", 0]);
  await p.tap("[data-open=filter]");
  ok("filter panel is full screen", await p.evaluate(() => { const r = document.querySelector("dialog.full").getBoundingClientRect(); return r.width === innerWidth && Math.round(r.height) === innerHeight; }));
  const small = await p.$$eval("dialog.full .opt, dialog.full button, dialog.full summary", (e) => e.map((x) => x.getBoundingClientRect()).map((r) => [Math.round(r.width), Math.round(r.height)]).filter(([w, h]) => h && (h < 44 || w < 44)));
  eq("filter touch areas", small, []);
  await p.tap('dialog [name=category][value=dresses]');
  ok("panel title and buttons stay put while filters scroll", await p.evaluate(() => { const d = document.querySelector("dialog.full"); document.querySelector(".full-body").scrollTop = 400; d.scrollTop = 400; return d.scrollTop === 0 && d.querySelector("h2").getBoundingClientRect().top >= 0 && Math.round(d.querySelector(".full-foot").getBoundingClientRect().bottom) === innerHeight; }));
  await p.waitForSelector('[data-show][aria-busy="false"]:has-text("Show 4 items")');
  eq("panel button counts items", await p.textContent("[data-show]"), "Show 4 items");
  await p.tap("dialog [data-clear]"); await p.waitForSelector('[data-show][aria-busy="false"]:has-text("32")');
  eq("Clear resets the count", await p.textContent("[data-show]"), "Show 32 items");
  await p.tap('dialog [name=category][value=dresses]'); await p.waitForSelector('[data-show]:has-text("4 items")'); await p.tap("[data-show]");
  eq("panel applies filters", [await p.textContent("h1"), (await p.textContent("[data-open=filter]")).trim()], ["Dresses", "Filter (1)"]);
  await p.tap("[data-open=sort]"); await p.tap("dialog input[value=high]"); await p.waitForURL(/sort=high/); await p.waitForSelector('.results[aria-busy="false"]');
  eq("mobile sort", (await p.textContent(".product-grid .card strong")), "₹2,199");
  await done(p);

  }

  /* Product */
  if (part("product")) {
  p = await open(PAGES.product);
  ok("main photo fits on the first screen", await p.$eval(".gallery .photo", (e) => e.getBoundingClientRect().bottom <= innerHeight + 40));
  await p.click("[data-add]");
  ok("asks for a size first", await p.isVisible("#size-error"));
  await p.click('.details [data-size="S"]');
  eq("low stock from data", await p.textContent(".stock"), "Only 2 left in size S");
  eq("low stock is said once", (await p.textContent(".details")).match(/only 2 left/gi).length, 1);
  await p.click('.details [data-size="M"]');
  await p.click('.swatch:has-text("Sage")');
  eq("stock follows the colour", [await p.isDisabled('.details [data-size="S"]'), await p.getAttribute('.details [data-size="M"]', "aria-pressed")], [false, "true"]);
  await p.click('.swatch:has-text("Indigo")');
  eq("no low-stock text at 14", await p.textContent(".stock"), "");
  await p.click("[data-add]");
  eq("add to bag", await p.textContent('[data-count="bag"]'), "1");
  await p.click(".swatch >> nth=1");
  ok("colour change updates photos", (await p.getAttribute(".gallery .photo img", "alt")).includes("in rust") && /-rust-/.test(await p.getAttribute(".gallery .photo img", "src")));
  const pin = async (v) => { await p.fill("#pincode", v); await p.click("#pin button"); await p.waitForFunction(() => !document.querySelector("#pin [aria-busy=true]")); return (await p.textContent("#pin-result")).replace(/\s+/g, " ").trim(); };
  ok("pincode Chennai: date and COD", /^Delivery by (Mon|Tue|Wed|Thu|Fri|Sat), \d{1,2} [A-Z][a-z]{2,3} to Chennai 600001\s?Cash on Delivery available/.test(await pin("600001")), await pin("600001"));
  ok("pincode Guwahati: no COD", /to Guwahati 781001.*not available/.test(await pin("781001")));
  ok("pincode not served", (await pin("744101")).startsWith("Not delivered here yet"));
  for (const x of ["12345", "012345", ""]) ok(`pincode "${x}" rejected`, (await pin(x)).startsWith("Enter a 6-digit"));
  await p.evaluate(() => scrollTo(0, 500)); await p.waitForTimeout(100);
  ok("details stay in view while scrolling", await p.$eval(".details h1", (e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < 200; }));
  await p.click(".details [data-guide]");
  await p.click('[data-unit="cm"]');
  eq("size guide converts to cm", await p.textContent("dialog tbody td"), "81");
  await p.keyboard.press("Escape"); await p.waitForTimeout(100);
  ok("size guide closes with Esc", !(await p.$("dialog")));
  await go(p, productPath("p19"));
  ok("sold-out product cannot be added", !(await p.$("[data-add]")) && (await p.textContent(".sold")).includes("Sold out"));
  await go(p, productPath("p32"));
  ok("COD hidden above its limit", /Cash on Delivery is for orders up to ₹5,000/.test(await p.textContent(".short")));
  await done(p);

  p = await open(PAGES.product, 390, 844);
  eq("gallery is full width", await p.$eval(".gallery .photo", (e) => e.getBoundingClientRect().width), 390);
  await p.$eval(".gallery", (g) => { g.scrollLeft = g.clientWidth * 2; }); await p.waitForTimeout(300);
  ok("position dots follow the swipe", await p.$eval(".pos i:nth-of-type(3)", (e) => e.classList.contains("is-on")));
  await p.tap(".buy .btn");
  ok("mobile Add to Bag asks for size", await p.isVisible("dialog.sheet"));
  await p.tap('dialog [data-size="L"]');
  eq("mobile add works", await p.textContent('[data-count="bag"]'), "1");
  await p.tap("[data-search]");
  ok("mobile search opens", await p.isVisible("#q-mob"));
  await done(p);

  }

  /* Links between pages */
  if (part("home")) {
  p = await open(PAGES.home);
  const hrefs = [];
  for (const f of Object.values({ ...PAGES, ...MORE, ...INFO })) { await go(p, f); hrefs.push(...await p.$$eval("a[href]", (a) => a.map((x) => [x.getAttribute("href"), x.dataset.soon, x.dataset.guide]))); }
  eq("no dead # links", hrefs.filter(([h, s, g]) => h === "#" && s === undefined && g === undefined), []);
  const local = [...new Set(hrefs.map(([h]) => h.split("#")[0]).filter(Boolean))];
  for (const l of local) ok(`link ${l}`, await p.evaluate(async (u) => (await fetch(u)).status, BASE + l) === 200);
  /* Links to a part of a page land on something */
  for (const l of new Set(hrefs.map(([h]) => h).filter((h) => /^\/.*#/.test(h)))) { await go(p, l); ok(`link ${l} has a target`, await p.$(`[id="${l.split("#")[1]}"]`)); }
  /* Every sample product has all its drawings in every colour */
  const drawings = products.flatMap((x) => x.colours.flatMap((c) => ["front", "back", "neck", "edge", "fabric"].map((v) => `/samples/${x.id}-${c.toLowerCase()}-${v}.svg`)));
  eq("every drawing exists", await p.evaluate(async (all) => { const bad = []; for (let i = 0; i < all.length; i += 20) await Promise.all(all.slice(i, i + 20).map(async (u) => { const r = await fetch(u, { method: "HEAD" }); if (!r.ok || !r.headers.get("content-type").includes("svg")) bad.push(u); })); return bad; }, drawings), []);
  await done(p);

  }

  /* Loading, missing, broken and offline states */
  if (part("states")) {
  const c = await b.newContext({ storageState: process.env.STORAGE_STATE, viewport: { width: 390, height: 844 } });
  p = await c.newPage();
  /* Checkout is closed on a store without a database, and must say so instead of taking an address it cannot save */
  await p.goto(BASE + "/bag"); await p.evaluate(() => localStorage.setItem("bag", JSON.stringify([{ id: "p02", colour: "White", size: "M", qty: 1 }])));
  await p.goto(BASE + "/checkout"); await p.waitForSelector("#checkout, .empty");
  ok("checkout is open, or says it is not", (await p.$("#checkout")) || (await p.textContent(".empty")).includes("Checkout is not open yet"), await p.textContent("main"));
  for (const u of [`/product/nope-${Date.now()}`, "/nothing-here"]) {
    const r = await p.goto(BASE + u);
    eq(`${u} says so and returns 404`, [r.status(), (await p.textContent("h1")).startsWith("We can’t find")], [404, true]);
    eq(`${u} has one bottom bar at most`, await p.$$eval(".bottom-bar", (x) => x.length), 0);
  }
  /* The first bytes of the list already hold the page frame and the loading shapes */
  ok("list sends a loading state first", /Loading products/.test(await p.evaluate(async (u) => { const r = (await fetch(u)).body.getReader(); let t = ""; for (;;) { const { done, value } = await r.read(); if (done) return t; t += new TextDecoder().decode(value); if (t.includes("Loading products")) return t; } }, BASE + "/shop")));
  await go(p, PAGES.product);
  await c.route("**/*", (r) => r.request().method() === "POST" ? r.abort() : r.continue());
  await p.fill("#pincode", "600001"); await p.click("#pin button"); await p.waitForSelector("#pin-result .error");
  ok("failed delivery check explains itself", (await p.textContent("#pin-result")).includes("Try again") || (await p.textContent("#pin-result")).includes("try again"));
  await c.unroute("**/*");
  await p.evaluate(() => { localStorage.setItem("bag", '[{"id":1}]'); localStorage.setItem("wishlist", "{oops"); });
  await go(p, PAGES.product);
  eq("damaged saved data does not break the page", await p.$$eval("[data-count]", (x) => x.length), 0);
  await c.close();

  /* Without JavaScript the page still shows products */
  const plain = await b.newContext({ javaScriptEnabled: false, storageState: process.env.STORAGE_STATE });
  p = await plain.newPage();
  await p.goto(BASE + "/");
  ok("home works before scripts load", (await p.locator(".card").count()) > 8);
  await p.goto(BASE + PAGES.product);
  ok("product works before scripts load", (await p.locator(".details h1").count()) === 1 && (await p.textContent(".price")).includes("₹1,899"));
  await plain.close();

  /* Reduced motion */
  p = await open(PAGES.home, 1440, 900, { reducedMotion: "reduce" });
  ok("reduced motion respected", await p.$eval(".toast", (e) => parseFloat(getComputedStyle(e).transitionDuration) < 0.02));
  const h = (await p.goto(BASE + "/")).headers();
  ok("security headers sent", h["content-security-policy"]?.includes("frame-ancestors 'none'") && h["x-content-type-options"] === "nosniff" && h["referrer-policy"] === "strict-origin-when-cross-origin" && !h["x-powered-by"]);
  await done(p);
  }

  await b.close();
  console.log(`${PART || "all"}: ${pass} passed, ${fails.length} failed`);
  process.exit(fails.length ? 1 : 0);
})();
