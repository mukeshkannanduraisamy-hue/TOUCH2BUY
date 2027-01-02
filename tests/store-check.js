/* Checks the store against the brief, using the sample data.
   npm run build && npm start, then: npm test
   Or: node tests/store-check.js http://localhost:3000 [part]. Parts: layout, layout2, layout3, layout4, home, hero, cards, menu, loader, extras, finds, list, dept, product, play, play2, states, review. The parts do not depend on each other.
   For a site behind a login, set STORAGE_STATE to a saved Playwright session file (never commit that file). */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const { products } = require("../lib/sample-data.ts");
const { sizeFor } = require("../lib/sizes.ts");
const { DEPARTMENTS } = require("../lib/config.ts");
const { departmentOf } = require("../lib/departments.ts");
const { pictureOf, picturesOf } = require("../lib/pictures.ts");
const { listTitle, parseSelection, runFilters } = require("../lib/filters.ts");
const { searchProducts } = require("../lib/search.ts");
const { percentOff, totalStock } = require("../lib/format.ts");
const { skuOf } = require("../lib/stock-code.ts");
const BASE = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const PART = process.argv[3];
const part = (n) => !PART || PART === n;
const ROOT = path.join(__dirname, "..");
const PAGES = { home: "/", list: "/shop", product: `/product/${products[0].slug}` };
const MORE = { bag: "/bag", wishlist: "/wishlist", checkout: "/checkout" };
const INFO = { track: "/track", outfit: "/outfit", categories: "/categories", account: "/account", help: "/help", shipping: "/shipping", returns: "/returns", privacy: "/privacy", terms: "/terms", about: "/about" };
const SAVED = { bag: [{ id: "p02", colour: "White", size: "M", qty: 2 }, { id: "p06", colour: "Rust", size: "Free size", qty: 1 }], wishlist: ["p02", "p05", "p19"] };
const productPath = (id) => `/product/${products.find((x) => x.id === id).slug}`;
let pass = 0; const fails = [];
const ok = (name, cond, info = "") => { if (cond) pass++; else { fails.push(name); console.log("FAIL", name, info); } };
const eq = (name, a, b) => ok(name, JSON.stringify(a) === JSON.stringify(b), `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);

(async () => {
  /* Colours are defined in tokens.css and nowhere else */
  const files = ["app", "components", "lib", "scripts", "styles"].flatMap((d) => fs.readdirSync(path.join(ROOT, d), { recursive: true }).map((f) => path.join(d, String(f)))).filter((f) => /\.(css|tsx?|svg)$/.test(f) && f !== path.join("styles", "tokens.css"));
  const colour = /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(|:\s*(white|black|red|gr[ae]y|green|blue)\b|gradient|box-shadow:(?! var\(--)|backdrop-filter/i;
  /* Scripts may use the word "white" as a name, but not a colour value */
  const value = /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\(|gradient/i;
  const bad = files.flatMap((f) => fs.readFileSync(path.join(ROOT, f), "utf8").split("\n").map((l, i) => [f, i + 1, l]).filter(([, , l]) => (f.startsWith("scripts") ? value : colour).test(l)));
  /* The office's styles stay loaded when someone goes from the office to the shop, so they may not touch the shop's names */
  const rulesOf = (f) => [...fs.readFileSync(f, "utf8").replace(/\/\*[^]*?\*\//g, "").matchAll(/([^{}]+)\{/g)].flatMap((m) => m[1].split(/,(?![^(]*\))/)).map((x) => x.trim());
  const shopNames = new Set(["base", "home", "list", "product", "shop"].flatMap((f) => rulesOf(`styles/${f}.css`)).flatMap((r) => r.match(/\.[a-z][\w-]*/g) ?? []));
  const clash = rulesOf("styles/office.css").filter((r) => r.startsWith(".") && r.match(/\.[a-z][\w-]*/g).every((c) => shopNames.has(c)) && r !== ".toast" && r !== ".field .note");
  ok("office styles leave the shop's names alone", !clash.length, JSON.stringify(clash));
  ok("no colours, gradients or shadows outside tokens.css", !bad.length, JSON.stringify(bad));

  const b = await chromium.launch();
  /* This browser draws WebGL without a graphics chip. The shop shows a still picture there, so the tests ask for the moving cloth, and "plain" is a visitor as they come. */
  const plain = b.newContext.bind(b), soft = () => { const get = HTMLCanvasElement.prototype.getContext, ask = WebGL2RenderingContext.prototype.getParameter; HTMLCanvasElement.prototype.getContext = function (k, o) { return get.call(this, k, k === "webgl2" && o ? { ...o, failIfMajorPerformanceCaveat: false } : o); }; WebGL2RenderingContext.prototype.getParameter = function (k) { return k === 37446 ? "A chip for tests" : ask.call(this, k); }; };
  b.newContext = async (o) => { const c = await plain(o); await c.addInitScript(soft); return c; };
  /** Three pages side by side: each of the jobs on a page of its own. */
  const sideBySide = async (jobs, job) => { const left = [...jobs]; await Promise.all([1, 2, 3].map(async () => { while (left.length) await job(...left.shift()); })); };
  /* Ready = the browser has taken over the server's HTML, so clicks work */
  const ready = (p) => p.waitForFunction(() => ["main", ".product-grid", ".details"].every((s) => { const e = document.querySelector(s); return !e || Object.keys(e).some((k) => k.startsWith("__react")); }) && !document.querySelector("main .bone"));
  const go = async (p, to) => { const r = await p.goto(BASE + to); await ready(p); return r; };
  const open = async (file, w = 1440, h = 900, extra = {}, saved = false, first = false) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800, isMobile: w < 800, storageState: process.env.STORAGE_STATE, ...extra });
    if (saved) await c.addInitScript((s) => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v)); }, SAVED);
    if (!first) await c.addInitScript(() => { try { localStorage.setItem("t2b-loader", String(Date.now())); } catch { /* an empty page keeps nothing */ } }); // the loading screen has its own test
    const p = await c.newPage();
    p.on("pageerror", (e) => ok(`no script error on ${file} at ${w}`, false, e.message));
    p.on("console", (m) => m.type() === "error" && ok(`no console error on ${file} at ${w}`, false, m.text()));
    /* The store itself cancels page preloads and search suggestions it no longer needs */
    /* "Aborted" is the browser itself giving up a request because the page was left. What is missing or broken has another name, or a status, and is still caught. */
    p.on("requestfailed", (r) => { if (!(r.failure()?.errorText === "net::ERR_ABORTED" && /_rsc=|\/api\/search\?|\/_next\/image\?/.test(r.url()))) ok(`request ${r.url()}`, false, r.failure()?.errorText); });
    const r = await go(p, file);
    ok(`${file} loads`, r.status() === 200, r.status());
    await p.evaluate(() => document.fonts.ready);
    return p;
  };
  const done = (p) => p.context().close();

  const WIDTHS = [320, 390, 768, 1024, 1440, 1920], BETWEEN = [360, 375, 430, 1280];
  const sized = [["layout", { ...PAGES, ...MORE }, WIDTHS], ["layout2", INFO, WIDTHS], ["layout3", { ...PAGES, ...MORE }, BETWEEN], ["layout4", INFO, BETWEEN]].filter(([n]) => part(n)).flatMap(([, pages, widths]) => Object.entries(pages).flatMap(([name, file]) => widths.map((w) => [name, file, w])));
  for (const [name, file, w] of sized) {
    const p = await open(file, w, 900, {}, name in MORE);
    const r = await p.evaluate(() => {
      const seen = (e) => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return e.checkVisibility({ visibilityProperty: true }) && b.width > 1 && s.opacity !== "0"; };
      const rgb = (s) => s.match(/[\d.]+/g).map(Number);
      const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const back = (e) => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length < 4 || c[3] > 0) return c; } return [255, 255, 255]; };
      const all = [...document.querySelectorAll("body *")].filter(seen);
      const text = all.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && !e.closest("svg,script"));
      /* The header on the cloth of the first screen is measured on the cloth itself, in the part "hero" */
      const low = text.filter((e) => !e.matches(":disabled") && !e.closest(":disabled") && !e.closest("html[data-stage]:not([data-solid]) .header")).map((e) => { const a = lum(rgb(getComputedStyle(e).color).slice(0, 3)), c = lum(back(e).slice(0, 3)); return [(Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05), e.textContent.trim().slice(0, 40)]; }).filter(([n]) => n < 4.5);
      const sale = lum(rgb("179 38 30"));
      return {
        /* Phones widen the page to fit what sticks out, so innerWidth alone hides the problem. */
        overflow: Math.max(document.documentElement.scrollWidth, innerWidth) - Math.min(innerWidth, screen.width),
        low, small: text.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 13).map((e) => e.textContent),
        red: text.filter((e) => getComputedStyle(e).color === "rgb(179, 38, 30)" && !e.classList.contains("is-sale")).length,
        broken: [...document.images].filter((e) => e.complete && !e.naturalWidth && e.checkVisibility()).map((e) => e.src),
        noAlt: [...document.images].filter((e) => !e.hasAttribute("alt")).length + [...document.querySelectorAll("[role=img]")].filter((e) => !e.closest("[aria-hidden=true]") && !(e.getAttribute("aria-label") || "").trim() ).length,
        noName: all.filter((e) => e.matches("a,button,input,select") && !e.closest("[aria-hidden=true]") && !(e.getAttribute("aria-label") || e.textContent.trim() || e.labels?.length || e.querySelector("img[alt]")?.alt || e.querySelector("svg[role=img]")?.getAttribute("aria-label"))).map((e) => e.outerHTML.slice(0, 80)),
        ratio: all.filter((e) => e.matches(".photo:not(.photo-feature,.occ-photo .photo,.occ-thumb,.cloth-stage .photo,.panels .photo,.fabric .photo,.band .photo)")).filter((e) => Math.abs(e.offsetWidth / e.offsetHeight - 0.75) > 0.012).map((e) => `${e.className} in ${e.parentElement.className} ${e.offsetWidth}x${e.offsetHeight}`),
        ids: [...document.querySelectorAll("[id]")].map((e) => e.id).filter((x, i, a) => a.indexOf(x) !== i),
        closed: location.pathname === "/checkout" && !document.querySelector("#checkout"),
        h1: document.querySelectorAll("h1").length,
        bars: [...document.querySelectorAll(".bottom-bar")].filter(seen).length,
        fonts: ["kalnia", "Anek Latin", "rupee"].map((n) => [...document.fonts].some((f) => f.status === "loaded" && f.family.replace(/"/g, "") === n)),
        /* A target may be the element itself or its ::after (card links cover the whole card). Links inside sentences are exempt, as in WCAG 2.5.8. */
        touch: innerWidth < 800 ? all.filter((e) => e.matches("a,button,select,input:not([type=checkbox],[type=radio]),.opt,.swatch,.dots label,summary") && !e.closest(".card h3, p, .short, .info-steps") && !e.matches(".logo,.skip")).map((e) => [e.closest(".flow, .panels") ? { width: e.offsetWidth, height: e.offsetHeight } : e.getBoundingClientRect(), e.textContent.trim() || e.getAttribute("aria-label")]).filter(([r]) => r.height < 44 || r.width < 44).map(([r, t]) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`) : [],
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
    eq(at + "product photos are 3:4", r.ratio, []);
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
  /* Between the usual sizes, where things break without making the page too wide */
  for (const w of [360, 390, 430, 768, 1024, 1100, 1200, 1280, 1366, 1440, 1920]) {
    const q = await open(PAGES.home, w);
    const seen = await q.evaluate(() => {
      const box = (e) => e.getBoundingClientRect(), text = document.createRange(); text.selectNodeContents(document.querySelector(".banner h2")); const t = text.getBoundingClientRect();
      const cloth = [...document.querySelectorAll("[data-saree]")].map(box), rail = box(document.querySelector(".saree-rail")), picture = box(document.querySelector(".saree-photo"));
      const panels = [...document.querySelectorAll(".panels > li > a")];
      const big = box(document.querySelector(".card-big"));
      return { over: cloth.filter((c) => c.left < t.right && c.right > t.left && Math.min(c.bottom, rail.bottom) > t.top + 8 && c.top < t.bottom).length, gap: picture.left > rail.left || picture.right < innerWidth - 1 || picture.top > rail.top || picture.bottom < rail.bottom - 1, rows: new Set(panels.map((e) => `${e.offsetTop} ${e.offsetHeight}`)).size, tall: innerWidth < 1024 && big.height > innerHeight };
    });
    eq(`home at ${w}: headline clear of the sarees, the picture fills its space, one even row of categories, best seller not taller than a phone or tablet`, seen, { over: 0, gap: false, rows: 1, tall: false });
    await go(q, PAGES.product);
    eq(`product at ${w}: every button and size on one line`, await q.evaluate(() => [...document.querySelectorAll(".details .btn, .buy .btn")].filter((e) => e.checkVisibility() && e.getBoundingClientRect().height > 52).map((e) => e.textContent).concat(new Set([...document.querySelectorAll(".details .sizes .size")].map((e) => Math.round(e.getBoundingClientRect().top))).size > 1 ? ["sizes"] : [])), []);
    await q.waitForFunction(() => (localStorage.getItem("recent") ?? "[]") !== "[]"); await go(q, "/bag"); await q.waitForSelector(".recent");
    eq(`bag at ${w}: recently viewed starts where the page starts`, await q.evaluate(() => Math.round(document.querySelector(".recent h2").getBoundingClientRect().left - document.querySelector("h1").getBoundingClientRect().left)), 0);
    await go(q, "/categories");
    ok(`categories at ${w}: one category is no taller than the screen`, await q.$eval(".cat-grid li", (e) => e.getBoundingClientRect().height < innerHeight * 0.6));
    if (w >= 1024) { await q.fill(".search-desk input", "lin"); await q.waitForSelector(".suggest li"); ok(`search at ${w}: names in the list have room`, await q.$$eval(".search-desk .suggest li", (l) => l.every((e) => e.getBoundingClientRect().height < 90))); }
    await q.context().close();
  }
  /* Trending is there once enough was ordered: tests/shop-check.js compares it with the orders */
  eq("home sections in order", await p.$$eval("main > section", (s) => s.map((x) => x.id)), ["hero", "categories", "arrivals", "banner", "occasions", "offers", "featured", ...(await p.$("#trending") ? ["trending"] : []), "cloth", "best", "reviews", "trust"]);
  ok("the first button is on the first screen, desktop", await p.$eval(".hero .btn", (e) => e.getBoundingClientRect().bottom <= innerHeight));
  await p.click('[data-move="1"]'); await p.waitForTimeout(600);
  ok("arrivals arrow scrolls", await p.$eval(".rail", (e) => e.scrollLeft > 200));
  await p.hover('[data-occ="Office"]');
  ok("occasion photo follows pointer", (await p.textContent(".occ-photo")).includes("Straight tailored trousers"));
  /* A menu for each department. The row with them has folded away on the way down here, and is back at the first move up. */
  await p.mouse.wheel(0, -120); await p.waitForSelector("[data-menu]");
  await p.click("[data-menu]");
  eq("a menu for each department", await p.$$eval("[data-menu]", (x) => x.map((e) => e.dataset.menu)), ["Women", "Men", "Kids", "Accessories"]);
  eq("the women’s menu lists every women’s category", await p.$$eval(".menu-names a", (x) => x.map((e) => e.textContent)), DEPARTMENTS[0].categories);
  await p.keyboard.press("Escape");
  ok("Esc closes the menu and focus returns", !(await p.$("#menu")) && await p.evaluate(() => "menu" in document.activeElement.dataset));
  await p.keyboard.press("Enter"); await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); await p.keyboard.press("Tab");
  ok("menu opens with the keyboard", await p.isVisible("#menu"));
  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await p.mouse.click(10, 850);
  ok("clicking elsewhere closes the menu", !(await p.$("#menu")));
  await p.click("[data-menu]"); await p.click('.menu-names a:has-text("Sarees")'); await p.waitForURL(/category=sarees/); await p.waitForSelector(".product-grid .card");
  eq("menu link opens the list, closes the menu and marks the page", [await p.$$eval("#menu", (x) => x.length), await p.textContent(".nav [aria-current]")], [0, "Sarees"]);
  await p.fill("#q-desk", "linen"); await p.waitForSelector(".suggest img");
  eq("every suggested product has a picture", await p.$$eval('.suggest a[href^="/product/"]', (x) => x.filter((e) => !e.querySelector("img")).length), 0);
  await go(p, "/");
  await p.click('[data-occ="Office"]'); await p.waitForURL(/occasion=office/); await p.waitForSelector(".product-grid .card");
  eq("occasion opens filtered list", await p.textContent("h1"), "Office wear");
  await done(p);
  p = await open(PAGES.home, 390, 844);
  ok("the first button is clear of the bottom bar, mobile", await p.evaluate(() => document.querySelector(".hero .btn").getBoundingClientRect().bottom <= document.querySelector(".bottom-bar").getBoundingClientRect().top));
  eq("mobile tabs", await p.$$eval(".tabs :is(a, button)", (a) => a.map((x) => x.textContent.trim())), ["Home", "Categories", "Search", "Wishlist", "Account"]);
  await p.tap('.tabs a:has-text("Categories")'); await p.waitForSelector(".cat-grid");
  eq("Categories tab opens all categories", [new URL(p.url()).pathname, await p.$$eval(".cat-grid li", (x) => x.length), (await p.textContent('.tabs [aria-current="page"]')).trim()], ["/categories", new Set(products.map((x) => x.category)).size, "Categories"]);
  await p.tap('.tabs a:has-text("Account")'); await p.waitForSelector(".rows");
  eq("Account tab opens a page", await p.textContent("h1"), "Account");
  await go(p, "/");
  await p.click("[data-focus-search]"); await p.keyboard.type("linen"); await p.keyboard.press("Enter"); await p.waitForURL(/q=linen/); await p.waitForSelector(".product-grid .card");
  ok("search finds linen", (await p.textContent(".count")).startsWith("7 items"), await p.textContent(".count"));
  await done(p);

  }

  /* List */
  if (part("list")) {
  p = await open(PAGES.list);
  eq("desktop shows 4 columns", await p.$eval(".product-grid", (g) => getComputedStyle(g).gridTemplateColumns.split(" ").length), 4);
  eq("filter groups", await p.$$eval(".fgroup summary", (s) => s.map((x) => x.textContent.trim())), ["Department", "Colour", "Price", "Fabric", "Occasion", "Discount", "Availability"]);
  await go(p, "/shop?department=women");
  eq("with a department chosen there are categories and sizes too", await p.$$eval(".fgroup summary", (s) => s.map((x) => x.textContent.trim())), ["Department", "Category", "Size", "Colour", "Price", "Fabric", "Occasion", "Discount", "Availability"]);
  await go(p, "/shop?show=1000");
  const stock = (x) => Object.values(x.stock).flatMap(Object.values).reduce((a, b) => a + b, 0);
  const flags = (await p.$$eval(".product-grid .card", (c) => c.map((x) => [x.dataset.id, x.querySelectorAll(".flag").length, x.querySelector(".flag")?.textContent || ""]))).filter(([id]) => products.some((x) => x.id === id) /* the office test may have just added one */).map(([id, n, t]) => [n, t, stock(products.find((x) => x.id === id))]);
  eq("every product is listed", flags.length, products.length);
  ok("at most one label per card", flags.every(([n]) => n <= 1));
  ok("'Only N left' always equals stock, and only at 1 or 2", flags.every(([, t, n]) => (/^Only/.test(t) ? t === `Only ${n} left` && n <= 2 : n > 2 || n === 0)));
  await go(p, "/shop?department=women");
  /* The list has caught up when the address and the results agree */
  const settled = async (part) => { await p.waitForURL((u) => part instanceof RegExp ? part.test(u.search) : u.search === part); await p.waitForSelector('.results[aria-busy="false"]'); };
  await p.check('[name=category][value=kurtas]'); await p.check('[name=category][value=sarees]'); await p.check('[name=colour][value=teal]');
  await settled("?department=women&category=kurtas&category=sarees&colour=teal");
  const want = products.filter((x) => ["Kurtas", "Sarees"].includes(x.category) && x.colours.includes("Teal")).map((x) => x.id).sort();
  eq("filters combine correctly", (await p.$$eval(".product-grid .card", (c) => c.map((x) => x.dataset.id))).sort(), want);
  eq("chips shown", await p.$$eval(".chip", (c) => c.map((x) => x.textContent.trim())), ["Women", "Kurtas", "Sarees", "Teal"]);
  await p.reload(); await ready(p);
  eq("filters survive reload", await p.$$eval(".chip", (c) => c.length), 4);
  await p.click(".chip >> nth=3"); await settled("?department=women&category=kurtas&category=sarees");
  ok("removing a chip widens the list", (await p.textContent(".count")).startsWith("13 items"), await p.textContent(".count"));
  await p.click("[data-clear]"); await settled("");
  await p.selectOption("#sort", "low"); await settled("?sort=low");
  await p.click("[data-more]"); await settled(/show=32/); await p.waitForTimeout(100);
  eq("focus moves to the first new product", await p.evaluate(() => [...document.querySelectorAll(".product-grid .card h3 a")].indexOf(document.activeElement)), 16);
  await p.click("[data-more]"); await settled(/show=48/);
  eq("show more loads all", await p.$$eval(".product-grid .card", (c) => c.length), products.length);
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
  await p.waitForTimeout(250);
  await p.waitForFunction(() => !document.getAnimations().some((a) => a instanceof CSSTransition && a.playState === "running")); eq("second photo on hover", await p.$eval('.card[data-id="p05"] .photo-alt', (e) => getComputedStyle(e).opacity), "1");
  await go(p, PAGES.list + "?q=" + encodeURIComponent('<img src=x onerror="window.hacked=1">') + "&category=<b>x</b>");
  ok("search text cannot inject code", !(await p.evaluate(() => window.hacked)) && !(await p.$('img[src="x"]')) && (await p.textContent("h1")).includes("<img src=x"));
  ok("no results state offers somewhere to go", await p.isVisible(".empty") && (await p.$$(".popular .card")).length === 4 && (await p.$$(".popular-links a")).length === DEPARTMENTS.length);
  await go(p, "/shop?category=nope&category=sarees&category=sarees&sort=zzz&show=-5&price=1&q=" + "a".repeat(500));
  eq("bad address values are dropped", [await p.$$eval(".chip", (c) => c.map((x) => x.textContent.trim())), await p.inputValue("#sort")], [["Sarees"], "best"]);
  await go(p, "/shop?category=tops&stock=in");
  ok("in stock only hides what is sold out", !(await p.$('.card[data-id="p19"]')) && (await p.$$(".product-grid .card")).length === 3);
  /* Back returns to the filtered list, not a fresh one */
  await go(p, "/shop?category=sarees&sort=low");
  await p.click(".product-grid .card h3 a"); await p.waitForURL(/\/product\//); await p.waitForSelector(".details");
  await p.goBack(); await p.waitForSelector(".product-grid .card");
  eq("browser Back keeps filters", [new URL(p.url()).search, await p.textContent("h1")], ["?category=sarees&sort=low", "Sarees"]);
  await done(p);

  p = await open(PAGES.list, 390, 844);
  eq("mobile shows 2 columns", await p.$eval(".product-grid", (g) => getComputedStyle(g).gridTemplateColumns.split(" ").length), 2);
  ok("no second photo beside the first on mobile", await p.$eval(".card", (c) => { const row = c.querySelector(".card-pics"), x = c.querySelector(".photo-alt"), m = new DOMMatrix(getComputedStyle(x).transform); /* One width further on, outside the window */ return x.offsetLeft - row.firstElementChild.offsetLeft >= row.clientWidth - 1 && m.is2D; }));
  await p.tap('[data-quick="p03"]'); await p.waitForTimeout(300);
  ok("mobile quick add is a bottom sheet", await p.evaluate(() => { const r = document.querySelector("dialog.sheet[open]").getBoundingClientRect(); return Math.round(r.bottom) === innerHeight && r.width === innerWidth; }));
  await p.tap('dialog [data-size="M"]'); await p.waitForTimeout(100);
  eq("sheet adds to bag and closes", [await p.textContent('[data-count="bag"]'), await p.$$eval("dialog", (d) => d.length)], ["1", 0]);
  await p.tap("[data-open=filter]");
  ok("filter panel is full screen", await p.evaluate(() => { const r = document.querySelector("dialog.full").getBoundingClientRect(); return r.width === innerWidth && Math.round(r.height) === innerHeight; }));
  const small = await p.$$eval("dialog.full .opt, dialog.full button, dialog.full summary", (e) => e.map((x) => x.getBoundingClientRect()).map((r) => [Math.round(r.width), Math.round(r.height)]).filter(([w, h]) => h && (h < 44 || w < 44)));
  eq("filter touch areas", small, []);
  await p.tap('dialog [name=department][value=women]'); await p.waitForSelector("dialog [name=category]");
  await p.tap('dialog [name=category][value=dresses]');
  ok("panel title and buttons stay put while filters scroll", await p.evaluate(() => { const d = document.querySelector("dialog.full"); document.querySelector(".full-body").scrollTop = 400; d.scrollTop = 400; return d.scrollTop === 0 && d.querySelector("h2").getBoundingClientRect().top >= 0 && Math.round(d.querySelector(".full-foot").getBoundingClientRect().bottom) === innerHeight; }));
  await p.waitForSelector('[data-show][aria-busy="false"]:has-text("Show 4 items")');
  eq("panel button counts items", await p.textContent("[data-show]"), "Show 4 items");
  await p.tap("dialog [data-clear]"); await p.waitForSelector('[data-show][aria-busy="false"]:has-text("45")');
  eq("Clear resets the count", await p.textContent("[data-show]"), "Show 45 items");
  await p.tap('dialog [name=department][value=women]'); await p.waitForSelector("dialog [name=category]");
  await p.tap('dialog [name=category][value=dresses]'); await p.waitForSelector('[data-show]:has-text("4 items")'); await p.tap("[data-show]");
  eq("panel applies filters", [await p.textContent("h1"), (await p.textContent("[data-open=filter]")).trim()], ["Dresses", "Filter (2)"]);
  await go(p, "/categories"); await p.tap(".cat-grid a >> nth=0"); await p.waitForURL(/\/shop\?category=/); await p.tap("header .back"); await p.waitForURL(/\/categories$/); ok("Back in the header returns to the categories", true);
  await go(p, "/shop?category=dresses"); await p.tap("[data-open=sort]"); await p.focus("dialog input:checked"); await p.keyboard.press("ArrowDown"); await p.waitForURL(/sort=/); ok("arrow keys can go through the ways to sort: the sheet stays open", await p.isVisible("dialog input:checked")); await p.keyboard.press("Escape"); await p.waitForFunction(() => !document.querySelector("dialog[open]"));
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
  await p.click(".details [data-more-of]"); await p.click("[data-add]");
  eq("quantity is added together", await p.textContent('[data-count="bag"]'), "3");
  await p.click(".swatch >> nth=1");
  ok("colour change updates photos", (await p.getAttribute(".gallery .photo img", "alt")).includes("in rust") && /-rust\b/.test(await p.getAttribute(".gallery .photo img", "src")));
  const pin = async (v) => { await p.fill("#pincode", v); await p.click("#pin button"); await p.waitForFunction(() => !document.querySelector("#pin [aria-busy=true]")); return (await p.textContent("#pin-result")).replace(/\s+/g, " ").trim(); };
  ok("pincode Chennai: date and COD", /^Delivery by (Mon|Tue|Wed|Thu|Fri|Sat), \d{1,2} [A-Z][a-z]{2,3} to Chennai 600001\s?Cash on Delivery available/.test(await pin("600001")), await pin("600001"));
  ok("pincode Guwahati: no COD", /to Guwahati 781001.*not available/.test(await pin("781001")));
  await p.fill("#pincode", "60000"); eq("typing another pincode takes the old date away", (await p.textContent("#pin-result")).trim(), "");
  ok("pincode not served", (await pin("744101")).startsWith("Not delivered here yet"));
  for (const x of ["12345", "012345", ""]) ok(`pincode "${x}" rejected`, (await pin(x)).startsWith("Enter a 6-digit"));
  /* A piece with more pictures, which reach further down than its details. No sample has that many, so the gallery is made longer. */
  const q = await open(productPath("p34")); await q.evaluate(() => { document.querySelector(".gallery").style.minHeight = "1700px"; scrollTo(0, 500); }); await q.waitForTimeout(100);
  ok("details stay in view while scrolling", await q.$eval(".details h1", (e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < 200; })); await done(q);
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
  await p.tap(".buy .btn:not(.btn-line)");
  ok("mobile Add to Bag asks for size", await p.isVisible("dialog.sheet"));
  await p.tap('dialog [data-size="L"]');
  eq("mobile add works", await p.textContent('[data-count="bag"]'), "1");
  await p.tap(".buy .btn-line"); await p.waitForURL(/\/checkout/).catch(() => {}); await p.waitForSelector("dialog.sheet, main h1");
  if (await p.$("dialog.sheet")) await p.tap('dialog [data-size="L"]');
  await p.waitForURL(/\/checkout/); eq("Buy now goes to checkout and does not add it twice", await p.textContent('[data-count="bag"]'), "1");
  await p.goBack(); await p.waitForSelector(".details");
  await p.tap("[data-search]");
  ok("mobile search opens", await p.isVisible("#q-mob"));
  await done(p);

  }

  /* Departments: women, men, kids and accessories */
  if (part("dept")) {
  const inside = (name) => products.filter((x) => departmentOf(x.category).name === name);
  for (const d of DEPARTMENTS) ok(`${d.name} has something in every category`, d.categories.every((c) => products.some((x) => x.category === c)));
  /* The rules, without a browser */
  const pick = (q) => parseSelection(Object.fromEntries([...new Set(new URLSearchParams(q).keys())].map((k) => [k, new URLSearchParams(q).getAll(k)])));
  const list = (q) => runFilters(products, pick(q));
  const names = (q, key) => list(q).groups.find((g) => g.key === key)?.options.map((o) => o.label);
  eq("titles", ["department=men", "department=women&occasion=wedding", "department=accessories&occasion=wedding", "category=sarees", "occasion=office", "discount=20", "", "department=kids&colour=teal"].map((q) => listTitle(pick(q), products)), ["Men’s clothing", "Women’s wedding wear", "Accessories", "Sarees", "Office wear", "On sale", "All products", "Children’s clothing"]);
  eq("a shop with only women’s clothing needs no departments", [listTitle(pick(""), inside("Women")), runFilters(inside("Women"), pick("")).groups.map((g) => g.key).slice(0, 2)], ["Women’s clothing", ["category", "size"]]);
  eq("changing the department drops what is not in it", [pick("department=men&category=sarees&category=men-s-shirts&size=m").chosen, pick("department=kids&category=mens-shirts&size=m&size=4-5-years").chosen].map((c) => [c.department, c.category, c.size]), [[["men"], [], ["m"]], [["kids"], [], ["4-5-years"]]]);
  eq("sizes belong to a department", [names("", "size"), names("department=kids", "size"), names("department=accessories", "size"), names("category=sarees", "size")], [undefined, ["2-3 years", "4-5 years", "6-7 years", "8-9 years", "10-11 years"], ["Free size"], ["XS", "S", "M", "L", "XL", "XXL", "Free size"]]);
  ok("no filter choice belongs to another department", DEPARTMENTS.every((d) => names(`department=${d.name.toLowerCase()}`, "category").every((c) => d.categories.includes(c))));
  const find = (q) => [...new Set(searchProducts(products, q).map((x) => departmentOf(x.category).name))];
  eq("search knows who a piece is for", ["men kurta", "mens shirt", "gents kurta", "kids", "boys kurta", "girls lehenga", "womens kurta", "ladies kurta"].map((q) => find(q).join()), ["Men", "Men", "Men", "Kids", "Kids", "Kids", "Women", "Women"]);
  eq("search knows other names for things", ["jhumki", "purse", "tshirt", "jewelry"].map((q) => searchProducts(products, q).length > 0), [true, true, true, true]);
  ok("a girls’ search does not bring boys’ clothes", searchProducts(products, "girls").every((x) => !/boy/i.test(x.name)));

  for (const w of [390, 1440]) {
    p = await open("/", w);
    if (w > 1000) for (const d of DEPARTMENTS) {
      await p.click(`[data-menu="${d.name}"]`);
      eq(`${d.name} menu`, [await p.$$eval(".menu-names a", (x) => x.map((e) => e.textContent)), await p.$$eval("#menu", (x) => x.length)], [d.categories, 1]);
      ok(`${d.name} menu fits`, await p.$eval("#menu", (e) => e.getBoundingClientRect().bottom < innerHeight && [...e.querySelectorAll("a, h2")].every((x) => x.getBoundingClientRect().right <= innerWidth)));
      await p.click("#menu .menu-more a"); await p.waitForURL(new RegExp(`department=${d.name.toLowerCase()}$`)); await p.waitForSelector(".product-grid .card");
      eq(`${d.name}: the list has all of it and nothing else`, [(await p.$$eval(".product-grid .card", (x) => x.map((e) => e.dataset.id))).every((id) => inside(d.name).some((x) => x.id === id)), (await p.textContent(".count")).startsWith(`${inside(d.name).length} items`), await p.textContent(".nav [aria-current]")], [true, true, d.name]);
    }
    await go(p, "/categories");
    eq(`categories at ${w}: a part for each department`, await p.$$eval(".cat-part h2", (x) => x.map((e) => e.textContent)), DEPARTMENTS.map((d) => d.name));
    await p.click('.cat-jump a:has-text("Kids")'); await p.waitForTimeout(400);
    ok(`categories at ${w}: the link goes to that part, clear of the header`, await p.$eval("#kids h2", (e) => { const r = e.getBoundingClientRect(); return r.top >= document.querySelector("header").getBoundingClientRect().bottom - 1 && r.bottom < innerHeight; }));

    /* A piece from each department, with its own sizes, size guide and way back */
    for (const [id, category, sizes, guide] of [["p34", "Men’s kurtas", "XS|S|M|L|XL|XXL", "Men"], ["p40", "Kids’ festive wear", "2-3 years|4-5 years|6-7 years|8-9 years|10-11 years", "Kids"], ["p43", "Jewellery", "Free size", null]]) {
      const x = products.find((y) => y.id === id);
      await go(p, productPath(id));
      const seen = await p.evaluate(() => ({ crumbs: [...document.querySelectorAll(".crumbs a, .crumbs [aria-current]")].map((e) => e.textContent.trim()), sizes: [...document.querySelectorAll(".details [data-size]")].map((e) => e.dataset.size).join("|") }));
      ok(`${id} at ${w}: the path names its department and category`, seen.crumbs.includes(departmentOf(category).name) && seen.crumbs.includes(category), JSON.stringify(seen.crumbs));
      ok(`${id} at ${w}: only sizes of its own kind`, seen.sizes.split("|").every((s) => sizes.split("|").includes(s)), seen.sizes);
      ok(`${id} at ${w}: says its pictures are stock photos`, /Stock photos from Pexels, standing in for the product/.test(await p.textContent("main")));
      if (guide) { await p.click(".details [data-guide]"); await p.waitForSelector("dialog table"); eq(`${id} at ${w}: opens the ${guide} size guide, without the women’s size finder`, [(await p.textContent("dialog caption")).split(":")[0], await p.$$eval("dialog .finder", (x) => x.length)], [guide, 0]); await p.keyboard.press("Escape"); }
      else eq(`${id} at ${w}: no size guide for earrings`, await p.$$eval(".details [data-guide]", (e) => e.length), 0);
      ok(`${id} at ${w}: nothing untrue about its size`, !/2\.3 m long/.test(await p.textContent(".details")));
      const buy = Object.entries(Object.values(x.stock)[0]).find(([, n]) => n > 0)[0];
      if (sizes !== "Free size") await p.click(`.details [data-size="${buy}"]`);
      await p.click(w > 1000 ? "[data-add]" : ".buy .btn:not(.btn-line)");
      await p.waitForFunction((n) => JSON.parse(localStorage.getItem("bag") || "[]").some((l) => l.id === n), id);
    }
    await go(p, "/bag"); await p.waitForSelector(".bag-line, [data-line]");
    ok(`bag at ${w}: a child’s size is an age`, /age \d+-\d+ years|\d+-\d+ years/i.test(await p.textContent("main")));
    /* A woman's saved size says nothing about a man's */
    await p.evaluate(() => localStorage.setItem("fit", JSON.stringify({ bust: 36, waist: 30, hip: 39 })));
    await go(p, productPath("p34")); eq(`a saved size at ${w} is not shown on men’s clothing`, await p.$$eval(".details .is-mine, .details [data-mine]", (x) => x.length), 0);
    await done(p);
  }
  }

  /* The cards: what answers the mouse, what answers a finger, the quick view, and the way into the bag */
  if (part("cards")) {
  const list = "/shop?category=sarees", inBag = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("bag") || "[]")), style = (p, s, k) => p.$eval(s, (e, k) => getComputedStyle(e)[k], k);
  p = await open(list); const one = '.card[data-id="p05"]'; let r = await p.locator(`${one} .card-media`).boundingBox();
  eq("the quick view button waits for the mouse", await style(p, `${one} [data-peek]`, "opacity"), "0");
  const done3d = async (q = p) => { await q.waitForTimeout(60); await q.waitForFunction(() => !document.getAnimations().some((a) => a instanceof CSSTransition && a.playState === "running")); };
  /* A box in space, also when nobody points at it: the front is turned, its back lies behind it, its side has the colour of the garment */
  const box = (at = one) => p.$eval(at, (c) => { const m = (s) => new DOMMatrix(getComputedStyle(c.querySelector(s)).transform), b = getComputedStyle(c.querySelector(".card-box")); return { turned: Math.round(Math.asin(-m(".card-tilt").m13) * 180 / Math.PI), deep: Math.round(-m(".card-box").m43), space: getComputedStyle(c.querySelector(".card-tilt")).transformStyle, side: b.backgroundColor, dot: getComputedStyle(c.querySelector(".dots :checked + .dot") ?? c.querySelector(".dots .dot")).backgroundColor, front: [".flag", "[data-peek]", "[data-quick]"].map((s) => c.querySelector(s) && Math.round(m(s).m43)).filter((z) => z !== null).every((z) => z >= 20) }; });
  const still = await box(); ok("at rest the card is a box: turned, with depth, its label and buttons in front", still.turned >= 10 && still.deep >= 30 && still.space === "preserve-3d" && still.front, JSON.stringify(still));
  eq("its side has the colour of the garment", still.side, still.dot);
  await p.locator(`${one} .dots label`).nth(1).click(); await p.mouse.move(5, 5); await done3d(); const other = await box(); ok("another colour changes the side too", other.side === other.dot && other.side !== still.side, JSON.stringify([still.side, other.side]));
  await p.locator(`${one} .dots label`).nth(0).click(); await p.mouse.move(5, 5); await done3d(); /* The page has moved for the click */ r = await p.locator(`${one} .card-media`).boundingBox();
  const sides = () => p.$eval(one, (c) => { const w = c.querySelector(".card-pics").getBoundingClientRect(); return [".card-pics > .photo:first-child", ".photo-alt"].map((s) => { const r = c.querySelector(s).getBoundingClientRect(); return Math.round(Math.max(0, Math.min(r.right, w.right) - Math.max(r.left, w.left)) / w.width * 100) / 100; }); });
  await p.mouse.move(r.x + r.width * 0.5, r.y + r.height * 0.5, { steps: 3 }); await p.waitForTimeout(40); await p.mouse.move(5, 5); await p.waitForTimeout(120); ok("a mouse that only passes does not turn the picture", (await sides())[0] > 0.95, JSON.stringify(await sides()));
  await done3d(); await p.mouse.move(r.x + r.width * 0.9, r.y + r.height * 0.15, { steps: 4 });
  const angles = () => p.$eval(one, (c) => [".card-pics > .photo:first-child", ".photo-alt"].map((s) => new DOMMatrix(getComputedStyle(c.querySelector(s)).transform)).map((m) => Math.round(Math.atan2(-m.m13, m.m11) * 180 / Math.PI)));
  let half = [0, 90]; for (let i = 0; i < 200 && (half[0] > -4 || half[0] < -86); i++) { await p.waitForTimeout(8); half = await angles(); }
  ok("the picture turns like the side of a cube: both sides at a right angle on the way", half[0] < -3 && half[1] > 3 && Math.abs(half[1] - half[0] - 90) <= 2, JSON.stringify(half));
  await done3d(); eq("and the second one is in front at the end, the first one turned away", [await angles(), await style(p, `${one} .card-pics > .photo:first-child`, "backfaceVisibility")], [[-90, 0], "hidden"]);
  eq("the mouse reaches the link through the box, and the buttons on it", await p.$eval(one, (c) => { const at = (s, x = 0.5, y = 0.5) => { const r = c.querySelector(s).getBoundingClientRect(); return document.elementFromPoint(r.left + r.width * x, r.top + r.height * y); }; return [at(".card-pics", 0.5, 0.45).closest("h3 a") !== null, at("[data-peek]").closest("[data-peek]") !== null, at("[data-quick]").closest("[data-quick]") !== null]; }), [true, true, true]);
  const turn = async (x, y) => { await p.mouse.move(r.x + r.width * x, r.y + r.height * y, { steps: 3 }); await done3d(); return p.$eval(`${one} .card-tilt`, (e) => { const m = new DOMMatrix(getComputedStyle(e).transform); return [Math.sign(Math.round(m.m13 * 100)), Math.sign(Math.round(m.m23 * 100))]; }); };
  eq("the box turns to where the mouse is: left and up, then right and down", [await turn(0.1, 0.35), await turn(0.9, 0.85)], [[1, 1], [-1, -1]]);
  await p.mouse.move(r.x + r.width * 0.9, r.y + r.height * 0.15, { steps: 4 }); await done3d();
  const lean = await style(p, `${one} .card-tilt`, "transform"), near = await style(p, `${one} .card-pics .photo img`, "scale");
  ok("the photo leans towards the mouse and comes closer", /^matrix3d/.test(lean) && near === "1.05", `${lean} ${near}`);
  eq("the second picture and the quick view button show", [await style(p, `${one} .photo-alt`, "opacity"), await style(p, `${one} [data-peek]`, "opacity")], ["1", "1"]);
  await p.mouse.move(5, 5); await done3d(); eq("it goes back when the mouse leaves", [await style(p, `${one} .card-pics .photo img`, "scale"), await p.$eval(`${one} .card-media`, (e) => e.style.cssText)], ["1", ""].map((x, i) => (i ? x : "none")));
  await p.click(`${one} [data-wish]`); ok("the heart beats when it is pressed", await p.$eval(`${one} [data-wish] b`, (e) => e.classList.contains("is-beat"))); await p.waitForTimeout(700);
  eq("then it is still, and the piece is saved", [await p.$eval(`${one} [data-wish] b`, (e) => e.classList.contains("is-beat")), await p.getAttribute(`${one} [data-wish]`, "aria-pressed")], [false, "true"]);

  /* Quick view: another colour, a sold-out size, no size chosen, then into the bag */
  await go(p, "/shop?category=kurtas"); await p.focus('[data-peek="p01"]'); eq("the button can be reached with the keyboard", await p.waitForTimeout(300).then(() => style(p, '[data-peek="p01"]', "opacity")), "1"); await p.keyboard.press("Enter"); await p.waitForSelector(".peek-in");
  const first = products.find((x) => x.id === "p01");
  eq("quick view shows the same name and price as the shop", [await p.textContent(".peek-text h3"), (await p.textContent(".peek-text .price")).includes(first.price.toLocaleString("en-IN"))], [first.name, true]);
  await p.click(`.peek-text .swatch:has-text("${first.colours[1]}")`); await p.waitForTimeout(300);
  ok("another colour changes its pictures and its link", (await p.getAttribute(".peek-pics img", "src")).includes(first.colours[1].toLowerCase()) && (await p.getAttribute(".peek-text > .link", "href")).includes(`colour=${first.colours[1].toLowerCase()}`));
  eq("sizes that are sold out cannot be chosen", await p.$$eval(".peek-text .size", (x) => x.filter((e) => e.disabled).map((e) => e.dataset.size)), Object.entries(first.stock?.[first.colours[1]] ?? first.sizes).filter(([, n]) => !n).map(([s]) => s));
  await p.click("[data-peek-add]"); eq("it asks for a size first", [(await p.textContent(".peek-text .error")).trim(), (await inBag(p)).length], ["Choose a size first", 0]);
  /* Only a picture that has arrived can fly */ await p.waitForFunction(() => document.querySelector(".peek-pics img").naturalWidth > 0); await p.locator(".peek-text .size:not(:disabled)").first().click(); await p.click("[data-peek-add]"); const flew = await p.waitForSelector(".flyer", { state: "attached", timeout: 1000 }).then(() => true, () => false); ok("the picture flies to the bag", flew);
  await p.waitForSelector(".flyer", { state: "detached" }); const b1 = await inBag(p); eq("it is in the bag in that colour, once, and the quick view has closed", [b1.length, b1[0].id, b1[0].colour, b1[0].qty, await p.$$eval("dialog[open]", (x) => x.length)], [1, "p01", first.colours[1], 1, 0]);
  eq("the number on the bag follows", await p.textContent('.header [data-count="bag"]'), "1");
  await p.focus('[data-peek="p02"]'); await p.keyboard.press("Enter"); await p.waitForSelector(".peek-in"); await p.keyboard.press("Escape"); await p.waitForTimeout(200); eq("Escape closes it and the focus returns", [await p.$$eval("dialog[open]", (x) => x.length), await p.evaluate(() => document.activeElement.dataset.peek)], [0, "p02"]);
  await done(p);
  p = await open("/shop?q=schiffli"); await p.hover('.card[data-id="p19"]'); await p.click('[data-peek="p19"]'); await p.waitForSelector(".peek-in"); eq("a sold-out piece has no button in the quick view", [await p.$$eval("[data-peek-add]", (x) => x.length), /Sold out/.test(await p.textContent(".peek-text"))], [0, true]); await done(p);

  /* From the card to its page */
  { const c = await b.newContext({ viewport: { width: 1440, height: 900 }, storageState: process.env.STORAGE_STATE }); await c.addInitScript(() => { localStorage.setItem("t2b-loader", String(Date.now())); window.moves = []; window.flat = []; const start = document.startViewTransition?.bind(document); if (start) document.startViewTransition = (x) => { const t = start(x); t.ready.then(() => window.flat.push(...document.getAnimations().filter((a) => /group\(photo/.test(a.effect.pseudoElement ?? "")).map((a) => a.effect.getKeyframes()[0].transform).filter((m) => m && m !== "none").map((m) => new DOMMatrix(m).is2D && Math.abs(new DOMMatrix(m).b) < 0.001)), () => {}); t.ready.then(() => window.moves.push([...new Set(document.getAnimations().map((a) => a.effect.pseudoElement).filter(Boolean))].filter((s) => /group\(/.test(s))), () => {}); return t; }; });
    p = await c.newPage(); /* The delay of a normal connection. With none at all, the page is sometimes there before the browser can start the movement. */ const line = await c.newCDPSession(p); await line.send("Network.enable"); await line.send("Network.emulateNetworkConditions", { offline: false, latency: 40, downloadThroughput: 1.25e6, uploadThroughput: 625e3 }); const wrong = []; p.on("pageerror", (e) => wrong.push(e.message)); p.on("console", (m) => m.type() === "error" && wrong.push(m.text())); await go(p, list); await p.waitForLoadState("networkidle"); /* Made once before: right after a change in the office the page is made anew, comes later, and the photo does not travel */ await p.evaluate((u) => fetch(u).then((x) => x.text()), await p.getAttribute(`${one} h3 a`, "href")); await p.click(`${one} h3 a`); await p.waitForURL(/\/product\//); await ready(p); await p.waitForTimeout(700);
    ok("the photo of the card travels to its page", (await p.evaluate(() => window.moves.flat())).some((s) => s.includes("photo-p05")) && !wrong.length, JSON.stringify([await p.evaluate(() => window.moves), wrong])); const even = await p.evaluate(() => window.flat); ok("it sets off flat, although the card was turned under the mouse", even.length > 0 && even.every(Boolean), JSON.stringify(even)); await p.goBack(); await p.waitForSelector(one); ok("back returns to the list", /category=sarees/.test(p.url()));
    await p.waitForTimeout(600); await p.mouse.move(5, 5); await p.hover(one); await p.waitForTimeout(1300); eq("and the card still turns there", await p.$eval(`${one} .card-pics > .photo:first-child`, (e) => Math.round(new DOMMatrix(getComputedStyle(e).transform).m13)), 1); await done(p); }

  /* A finger instead of a mouse */
  for (const w of [360, 390, 768]) {
    p = await open(list, w, 844); await p.waitForTimeout(300);
    const t = await p.$eval(one, (c) => { const m = c.querySelector(".card-media").getBoundingClientRect(), b = [...c.querySelectorAll(".card-media button")].map((x) => x.getBoundingClientRect()); return { seen: [...c.querySelectorAll(".card-media button")].every((x) => x.checkVisibility() && getComputedStyle(x).opacity === "1"), big: b.every((x) => x.width >= 44 && x.height >= 44), apart: b.every((x, i) => b.every((y, j) => i === j || x.right <= y.left + 0.5 || y.right <= x.left + 0.5 || x.bottom <= y.top + 0.5 || y.bottom <= x.top + 0.5)), inside: b.every((x) => x.left >= m.left - 1 && x.right <= m.right + 4) }; });
    eq(`touch at ${w}: the buttons are always there, large enough and apart`, t, { seen: true, big: true, apart: true, inside: true });
    /* Half way through a swipe the two pictures stand like two sides of a cube. Further up and down the page the box leans. */
    const mid = await p.$eval(`${one} .card-pics`, async (e) => { e.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); e.style.scrollSnapType = "none"; e.scrollLeft = e.clientWidth / 2; await new Promise((r) => setTimeout(r, 200)); const a = [...e.children].slice(0, 2).map((x) => new DOMMatrix(getComputedStyle(x).transform)).map((m) => Math.round(Math.atan2(-m.m13, m.m11) * 180 / Math.PI)); e.style.scrollSnapType = ""; return a; }); ok(`touch at ${w}: a swipe turns the front like a cube`, Math.abs(mid[0] + 45) <= 3 && Math.abs(mid[1] - 45) <= 3, JSON.stringify(mid));
    const leans = await p.evaluate(async (s) => { const m = document.querySelector(s), top = m.getBoundingClientRect().top + scrollY, h = m.offsetHeight, out = []; for (const at of [0.9, 0.45, 0.02]) { scrollTo({ top: Math.max(0, top + h / 2 - innerHeight * at), behavior: "instant" }); await new Promise((r) => setTimeout(r, 150)); out.push(new DOMMatrix(getComputedStyle(m).transform)); } scrollTo({ top: 0, behavior: "instant" }); return out.map((m) => Math.sign(Math.round(m.m23 * 50))); }, `.product-grid .card:nth-child(5) .card-media`); eq(`touch at ${w}: the box leans back from below, stands upright in the middle, leans on at the top`, leans, [1, 0, -1]);
    await p.$eval(one, (e) => e.scrollIntoView({ block: "center" })); await p.$eval(`${one} .card-pics`, (e) => e.scrollTo({ left: e.clientWidth })); await p.waitForTimeout(500); eq(`touch at ${w}: a swipe shows the second picture`, await p.$eval(one, (c) => [[...c.querySelectorAll(".card-at i")].findIndex((i) => i.classList.contains("is-on")), c.querySelectorAll(".card-pics img")[1].naturalWidth > 0]), [1, true]);
    if (w === 390) { await p.tap(`${one} [data-peek]`); await p.waitForSelector(".peek-in"); await p.waitForTimeout(300); ok("quick view on a phone: the button is in view", await p.$eval("[data-peek-add]", (e) => { const r = e.getBoundingClientRect(); return r.bottom <= innerHeight && r.height >= 44; })); await p.tap("[data-peek-add]"); await p.waitForTimeout(900); eq("and it adds", (await inBag(p)).map((x) => x.id), ["p05"]); }
    await p.locator(`${one} .card-pics`).tap({ position: { x: 60, y: 90 } }); await p.waitForURL(/\/product\/kanchipuram/); ok(`touch at ${w}: a tap on the picture opens the piece`, true); await done(p);
  }
  p = await open(PAGES.home, 390, 844); ok("a row that is swiped itself keeps one picture on each card", await p.$eval(".rail .card-pics", (e) => getComputedStyle(e).overflowX === "hidden")); await done(p);
  p = await open(list, 1440, 900, { reducedMotion: "reduce" }); await p.hover(one); await p.waitForTimeout(200); const flat = await p.$eval(one, (c) => [".card-media", ".card-tilt"].map((s) => getComputedStyle(c.querySelector(s)).transform).concat(getComputedStyle(c.querySelector(".card-box")).display).every((x) => x === "none") ? "none" : "3D"); await p.click(`${one} [data-quick]`); await p.click(".popover .size:not(:disabled)"); await p.waitForTimeout(100);
  eq("less motion: no leaning, no flight, and it is still added", [flat, await p.$$eval(".flyer", (x) => x.length), (await inBag(p)).length], ["none", 0, 1]); await done(p);
  }

  /* The menu on phones and tablets, and the story of the cloth */
  if (part("menu")) {
  for (const w of [320, 360, 390, 768]) {
    p = await open("/shop?category=sarees", w, 800);
    const top = await p.$eval(".header-in", (e) => { const x = [...e.querySelectorAll(".back, .logo, .tools > *")].filter((x) => x.checkVisibility()).map((x) => x.getBoundingClientRect()).sort((a, b) => a.left - b.left); return { apart: x.every((r, i) => !i || r.left >= x[i - 1].right - 0.5), inside: x.at(-1).right <= innerWidth, menu: x.length }; });
    ok(`menu at ${w}: nothing in the header touches`, top.apart && top.inside, JSON.stringify(top));
    await p.tap("[data-drawer]"); await p.waitForTimeout(450); const r = await p.$eval(".drawer", (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.right), innerWidth < 640 ? r.width === innerWidth : r.width <= innerWidth - 40, Math.round(r.height), e.scrollWidth <= e.clientWidth]; });
    eq(`menu at ${w}: it fills a phone, and on a tablet a strip of the page stays in view`, r, [w, true, 800, true]);
    await p.locator(".drawer summary").first().tap(); await p.waitForTimeout(300);
    const kinds = DEPARTMENTS[0].categories, shown = await p.$$eval(".drawer details[open] li a", (x) => x.map((a) => [a.textContent, a.getBoundingClientRect().height >= 44]));
    ok(`menu at ${w}: a department opens to its categories`, shown.length > 5 && shown.every(([n, big]) => kinds.includes(n) && big), JSON.stringify(shown));
    await p.locator(".drawer summary").nth(1).tap(); await p.waitForTimeout(200); eq(`menu at ${w}: only one is open at a time`, await p.$$eval(".drawer details[open]", (x) => x.length), 1);
    await p.locator(".drawer details[open] li a").first().tap(); await p.waitForURL((u) => /category=/.test(u.search) && !/sarees/.test(u.search)); await p.waitForTimeout(300); eq(`menu at ${w}: a link goes there and the menu closes`, await p.$$eval("dialog[open]", (x) => x.length), 0); await done(p);
  }
  p = await open("/shop", 390, 844); const before = await p.evaluate(() => scrollY); await p.focus("[data-drawer]"); await p.keyboard.press("Enter"); await p.waitForTimeout(400);
  ok("the focus is inside the menu", await p.evaluate(() => Boolean(document.activeElement.closest(".drawer")))); for (let i = 0; i < 25; i++) await p.keyboard.press("Tab"); ok("and stays there", await p.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement.closest(".drawer"))));
  await p.keyboard.press("Escape"); await p.waitForTimeout(350); eq("Escape closes it, and the focus and the page are where they were", [await p.$$eval("dialog[open]", (x) => x.length), await p.evaluate(() => document.activeElement.matches("[data-drawer]")), await p.evaluate(() => scrollY)], [0, true, before]);
  await p.tap("[data-drawer]"); await p.waitForTimeout(400); for (const href of [...new Set(await p.$$eval(".drawer a", (x) => x.map((a) => a.getAttribute("href"))))]) ok(`the menu's link ${href} works`, (await p.request.get(BASE + href)).ok());
  await p.tap(".drawer [aria-label='Close menu']"); await p.waitForTimeout(350); eq("its button closes it", [await p.$$eval("dialog[open]", (x) => x.length), new URL(p.url()).pathname], [0, "/shop"]); await done(p);
  p = await open("/shop", 768, 844); await p.tap("[data-drawer]"); await p.waitForTimeout(400); await p.touchscreen.tap(12, 400); await p.waitForTimeout(350); eq("a tap beside it closes it", [await p.$$eval("dialog[open]", (x) => x.length), new URL(p.url()).pathname], [0, "/shop"]); await done(p);
  p = await open("/", 1440); ok("wide screens keep the menu bar instead", !(await p.isVisible("[data-drawer]")) && await p.isVisible('.header a:has-text("New in")'));

  const cloth = async (f) => products.filter((x) => x.fabric === f);
  await p.locator("#cloth").scrollIntoViewIfNeeded(); const told = await p.$$eval(".cloth-list li", (x) => x.map((e) => [e.querySelector("h3").textContent, e.querySelector("a").textContent, e.querySelector("a").getAttribute("href")]));
  eq("each cloth tells how many pieces there are and what they start at", told, await Promise.all(["Silk", "Cotton", "Linen"].map(async (f) => { const l = await cloth(f); return [f, `${l.length} styles in ${f.toLowerCase()}, from ₹${Math.min(...l.map((x) => x.price)).toLocaleString("en-IN")}`, `/shop?fabric=${f.toLowerCase()}`]; })));
  for (const i of [0, 1, 2, 1]) { await p.$$eval(".cloth-list li", (x, i) => x[i].scrollIntoView({ block: "center", behavior: "instant" }), i); await p.waitForFunction((i) => getComputedStyle(document.querySelectorAll(".cloth-frame .photo")[i]).clipPath === "inset(0px)" && [...document.querySelectorAll(".cloth-frame .photo")].slice(i + 1).every((e) => getComputedStyle(e).clipPath !== "inset(0px)") && document.querySelectorAll(".cloth-frame img")[i].naturalWidth > 300, i, { timeout: 6000 }).catch(() => {}); const s = await p.$$eval(".cloth-frame .photo", (x) => x.map((e) => getComputedStyle(e).clipPath === "inset(0px)")), r = await p.$eval(".cloth-frame", (e) => { const r = e.getBoundingClientRect(); return r.bottom > innerHeight / 2 && r.top < innerHeight / 2; }); eq(`the picture follows the words: ${told[i][0]}`, [s.lastIndexOf(true), r, await p.$$eval(".cloth-frame img", (x, i) => x[i].naturalWidth > 300, i)], [i, true, true]); }
  await p.locator(".cloth-list a").nth(2).click(); await p.waitForURL(/fabric=linen/); await p.waitForSelector("#cloth", { state: "hidden" }); await p.waitForSelector(".card >> visible=true"); eq("and its button opens those pieces", await p.$$eval(".card", (x) => x.filter((e) => e.checkVisibility()).length), (await cloth("Linen")).length); await done(p);
  p = await open("/", 390, 844); await p.$eval("#cloth", (e) => e.scrollIntoView({ behavior: "instant" })); eq("on a phone the cloths are a row to swipe, with nothing hidden", await p.$eval(".cloth-list", (e) => [e.scrollWidth > e.clientWidth + 100, getComputedStyle(e).scrollSnapType, document.querySelector(".cloth-frame").checkVisibility()]), [true, "x mandatory", false]); await done(p);
  }

  /* The first screen: a wall, the headline, the saree in front of it, and the words */
  if (part("hero")) {
  for (const [w, h] of [[360, 740], [375, 667], [390, 844], [430, 932], [768, 1024], [1024, 768], [1100, 800], [1200, 800], [1280, 720], [1366, 768], [1440, 900], [1920, 1080]]) {
    p = await open(PAGES.home, w, h); await p.evaluate(() => Promise.allSettled(document.querySelector(".hero").getAnimations({ subtree: true }).filter((a) => a.timeline === document.timeline && Number.isFinite(a.effect.getComputedTiming().endTime)).map((a) => a.finished))); await p.waitForTimeout(100);
    const r = await p.evaluate(() => {
      const box = (e) => e.getBoundingClientRect(), hero = box(document.querySelector(".hero")), fig = box(document.querySelector(".hero-figure"));
      const words = [...document.querySelectorAll(".hero-word > span")].map((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); });
      /* The saree is cut out, so what counts is where the picture is solid: it may touch a letter, not take it away */
      const img = document.querySelector(".hero-look.is-now img"), at = box(img), c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight; const pen = c.getContext("2d"); pen.drawImage(img, 0, 0); const dots = pen.getImageData(0, 0, c.width, c.height).data;
      const k = Math.min(at.width / c.width, at.height / c.height), left = at.left + (at.width - c.width * k) / 2, solid = (x, y) => { const i = Math.round((x - left) / k), j = Math.round((y - at.top) / k); return i >= 0 && j >= 0 && i < c.width && j < c.height && dots[(j * c.width + i) * 4 + 3] > 128; };
      const hidden = [...document.querySelectorAll(".hero-word > span")].flatMap((e) => [...e.textContent].map((_, i) => { const r = document.createRange(); r.setStart(e.firstChild, i); r.setEnd(e.firstChild, i + 1); const q = r.getBoundingClientRect(); let n = 0, hit = 0; for (let a = 0.1; a < 1; a += 0.1) for (let b = 0.3; b < 0.85; b += 0.05) { n += 1; if (solid(q.left + q.width * a, q.top + q.height * b)) hit += 1; } return hit / n; }));
      const bar = document.querySelector(".bottom-bar"), low = bar?.checkVisibility() ? box(bar).top : innerHeight, btn = box(document.querySelector(".hero .btn"));
      const both = [...document.querySelectorAll(".hero-go .btn")], last = words.at(-1), /* "of silk" stands on its line, with nothing below it */ under = (() => { pen.font = getComputedStyle(document.querySelector(".hero-word > span")).font; const m = pen.measureText("k"); return m.fontBoundingBoxDescent / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent); })(), parts = [...[".hero-line", ".hero-piece"].map((s) => box(document.querySelector(s))), ...both.map(box), { left: last.left, right: last.right, top: last.top, bottom: last.bottom - last.height * under }];
      const lines = Math.max(...both.map((e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size; }));
      const cross = parts.some((a, i) => parts.some((b, j) => j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom));
      return { hidden: Math.max(...hidden) < 0.3, inside: words.every((r) => r.left >= 0 && r.right <= innerWidth), button: btn.bottom <= low && btn.height >= 44, lines, cross, floor: fig.bottom >= hero.bottom };
    });
    eq(`first screen at ${w} by ${h}: no letter of the headline is lost behind the saree, the button is on it, nothing overlaps`, r, { hidden: true, inside: true, button: true, lines: 1, cross: false, floor: true });
    await done(p);
  }
  }
  if (part("reads")) {
  /* Nothing that can be pressed lies under something else */
  await sideBySide([[390, 844], [768, 1024], [1024, 768], [1440, 900]].flatMap((size) => [PAGES.home, PAGES.list, PAGES.product].map((path) => [path, ...size])), async (path, w, h) => {
    const p = await open(path, w, h); await p.waitForTimeout(1500);
    eq(`${path} at ${w}: nothing lies over a link or button`, await p.evaluate(() => [...document.querySelectorAll("a, button, input, select, summary")].filter((e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !e.closest("[inert]")).map((e) => {
      const q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; if (!q.width || x < 0 || y < 0 || x > innerWidth || y > innerHeight) return null;
      const at = document.elementFromPoint(x, y); return at && !e.contains(at) && !at.contains(e) && !e.closest("label")?.contains(at) && !at.closest(".bottom-bar") ? `${e.textContent.trim().slice(0, 30) || e.getAttribute("aria-label")} under ${at.className?.baseVal ?? at.className}` : null; }).filter(Boolean)), []); await done(p);
  });
  /* No letter lies on the saree, also not when she has followed the mouse as far as she goes. A few letters are too little for the check of a whole line below. */
  await sideBySide([[360, 740], [390, 844], [430, 932], [1024, 768], [1280, 720], [1440, 900], [1920, 1080]], async (w, h) => {
    const p = await open(PAGES.home, w, h); await p.waitForSelector(".hero-look.is-now img");
    if (w > 800) { await p.mouse.move(w / 2, 400); await p.mouse.move(w - 1, 400, { steps: 4 }); await p.waitForFunction(() => parseFloat(document.querySelector(".hero").style.getPropertyValue("--px")) > 0.98); } else await p.waitForTimeout(1600);
    const gap = await p.evaluate(async () => {
      const im = new Image(); im.src = "/sample-photos/hero-saree-maroon.webp"; await im.decode(); const c = new OffscreenCanvas(im.naturalWidth, im.naturalHeight), x = c.getContext("2d"); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height).data, f = document.querySelector(".hero-figure").getBoundingClientRect(), k = f.width / c.width, all = [];
      const walk = document.createTreeWalker(document.querySelector(".hero-words"), NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) { const n = walk.currentNode; if (!n.data.trim() || n.parentElement.closest(".sr, .btn") || !n.parentElement.checkVisibility()) continue; const g = document.createRange(); g.selectNodeContents(n);
        for (const r of g.getClientRects()) { let left = Infinity, right = -Infinity; for (let y = Math.max(0, Math.floor((r.top - f.top) / k)); y < Math.min(c.height, (r.bottom - f.top) / k); y++) for (let q = 0; q < c.width; q++) if (d[(y * c.width + q) * 4 + 3] > 40) { left = Math.min(left, f.left + q * k); right = Math.max(right, f.left + (q + 1) * k); } all.push(Math.round(Math.max(r.left - right, left - r.right))); } }
      return [all.length, Math.min(...all)];
    });
    ok(`first screen at ${w}x${h}: the small words stand free of the saree`, gap[0] > 2 && gap[1] >= 12, `${gap[0]} lines, smallest gap ${gap[1]} px`);
    await done(p);
  });
  /* The words lie on a picture that moves, so their contrast is measured on what is really drawn under them */
  const blank = await b.newPage(); /* The shop's own pages may not read a picture from text */
  await sideBySide([[360, 740], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080], [390, 844, "still"], [1440, 900, "still"]], async (w, h, still) => {
    const p = still ? await plain({ viewport: { width: w, height: h } }).then((c) => c.newPage()) : await open(PAGES.home, w, h);
    if (still) { await p.addInitScript(() => localStorage.setItem("t2b-loader", String(Date.now()))); await p.goto(BASE + PAGES.home); } await p.waitForTimeout(3200);
    for (const colour of await p.$$eval("[data-hero-colour]", (x) => x.map((e) => e.dataset.heroColour))) {
      await p.$eval(`[data-hero-colour="${colour}"] input`, (e) => e.click()); await p.waitForTimeout(1500);
      const words = await p.evaluate(() => { const list = [], walk = document.createTreeWalker(document.querySelector(".page-top") ?? document.body, NodeFilter.SHOW_TEXT); while (walk.nextNode()) { const n = walk.currentNode, e = n.parentElement; if (!n.data.trim() || !e.closest(".hero, .header") || e.closest(".sr, script, svg, [hidden]") || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue; const r = document.createRange(); r.selectNodeContents(n); const s = getComputedStyle(e); for (const b of r.getClientRects()) if (b.width > 2 && b.bottom < innerHeight && b.top > 0) list.push({ t: n.data.trim(), x: b.left, y: b.top, w: b.width, h: b.height, c: s.color, big: parseFloat(s.fontSize) >= 24 }); } return list; });
      const hide = await p.addStyleTag({ content: ".hero *, .header * { color: transparent !important; transition: none !important; }" }); await p.waitForTimeout(250); const shot = (await p.screenshot({ scale: "css" })).toString("base64"); await hide.evaluate((e) => e.remove());
      const faint = await blank.evaluate(async ([shot, words]) => {
        const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${shot}`)).blob()), c = new OffscreenCanvas(img.width, img.height), x = c.getContext("2d"); x.drawImage(img, 0, 0);
        const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        return words.map((w) => { const d = x.getImageData(Math.max(0, Math.round(w.x)), Math.round(w.y), Math.max(1, Math.round(w.w)), Math.max(1, Math.round(w.h))).data, mine = lum(...w.c.match(/[\d.]+/g).map(Number)), all = []; for (let i = 0; i < d.length; i += 12 * 4) { const u = lum(d[i], d[i + 1], d[i + 2]); all.push((Math.max(mine, u) + 0.05) / (Math.min(mine, u) + 0.05)); } all.sort((a, b) => a - b); return [w.t.slice(0, 24), +all[Math.floor(all.length * 0.05)].toFixed(2), w.big ? 3 : 4.5]; }).filter(([, got, want]) => got < want);
      }, [shot, words]).catch((e) => [String(e)]);
      ok(`first screen at ${w}${still ? ", still picture" : ""} in ${colour.toLowerCase()}: the words can be read on the cloth under them`, words.length > 4 && !faint.length, JSON.stringify(faint));
    }
    await done(p);
  });
  { const p = await open(PAGES.home); await p.waitForSelector(".hero-cloth.is-live", { timeout: 15000 }); const how = () => p.evaluate(() => [document.querySelectorAll(".hero-cloth.is-live").length, getComputedStyle(document.querySelector(".petal")).animationPlayState, document.querySelector(".petals").checkVisibility({ visibilityProperty: true }), document.querySelector(".hero-stop").getAttribute("aria-label")]);
    const moving = await how(); await p.click(".hero-stop"); await p.waitForTimeout(600); const stopped = await how(); await p.$eval("[data-hero-colour=\"Maroon\"] input", (e) => e.click()); await p.waitForTimeout(1300); const maroon = await p.$eval(".hero-still.is-now", (e) => e.src.includes("blush")); await p.click(".hero-stop"); await p.waitForTimeout(600);
    eq("the petals and the silk can be stopped and started, and a colour can be chosen meanwhile", [moving, stopped, maroon, await how()], [[1, "running", true, "Stop the petals and the silk"], [0, "paused", false, "Let the petals and the silk move"], true, [1, "running", true, "Stop the petals and the silk"]]); await done(p); }
  { const c = await plain({ viewport: { width: 1440, height: 900 } }); await c.addInitScript(() => localStorage.setItem("t2b-loader", String(Date.now()))); const q = await c.newPage(), wrong = []; q.on("pageerror", (e) => wrong.push(e.message)); q.on("console", (m) => m.type() === "error" && wrong.push(m.text())); await q.goto(BASE + "/"); await q.waitForTimeout(3500);
    ok("without a graphics chip the satin is a still picture, and choosing a colour changes it", (await q.$$eval(".hero .is-live", (x) => x.length)) === 0 && (await q.$eval(".hero-still.is-now", (e) => e.checkVisibility())) && await (async () => { const src = () => q.$eval(".hero-still.is-now", (e) => e.src), before = await src(); await q.$eval("[data-hero-colour=\"Maroon\"] input", (e) => e.click()); await q.waitForTimeout(900); return (await src()) !== before; })() && !wrong.length, JSON.stringify(wrong)); await c.close(); }
  }
  if (part("hero")) {
  p = await open(PAGES.home); const hero = () => p.evaluate(() => [document.querySelector(".hero-look.is-now").dataset.look, document.querySelector(".hero-link > span:last-child").textContent, new URL(document.querySelector(".hero-link").href).search]);
  eq("the first screen shows a saree from the shop, with its price", [await p.textContent(".hero-link > span:first-child"), ...await hero()], ["Kanchipuram silk saree with temple border", "Mustard", "₹8,499 in mustard", "?colour=mustard"]);
  await p.click('[data-hero-colour="Maroon"]'); await p.waitForTimeout(1200); eq("another colour changes the picture, the words and the link", await hero(), ["Maroon", "₹8,499 in maroon", ""]);
  ok("its picture is there", await p.$eval(".hero-look.is-now img", (i) => i.complete && i.naturalWidth > 0 && i.alt.includes("maroon") && i.alt.includes("made with AI")));
  await p.keyboard.press("ArrowLeft"); await p.waitForTimeout(300); const back = (await hero())[0]; await p.keyboard.press("ArrowRight"); await p.waitForTimeout(300); eq("the arrow keys work too", [back, (await hero())[0]], ["Mustard", "Maroon"]);
  { const offered = await p.$$eval("[data-hero-colour]", (x) => x.map((e) => e.dataset.heroColour.toLowerCase())), q = await open(`${PAGES.product.replace(/[^/]+$/, "")}kanchipuram-silk-saree-with-temple-border`), gone = []; for (const colour of offered) { await go(q, `/product/kanchipuram-silk-saree-with-temple-border?colour=${colour}`); if (!(await q.isVisible(".details .btn:has-text('Add to Bag'):not(:disabled)"))) gone.push(colour); } eq("every colour on the first screen can be bought", [offered.length > 0, gone], [true, []]); await done(q); }
  await p.mouse.move(1300, 700); await p.waitForTimeout(900); const drift = await p.evaluate(() => [".hero-title", ".hero-figure"].map((s) => parseFloat(getComputedStyle(document.querySelector(s)).translate))); ok("the layers move apart with the mouse", drift[0] < -4 && drift[1] > 6, JSON.stringify(drift));
  await p.evaluate(() => scrollTo(0, 1600)); await p.waitForTimeout(300); const still = await p.evaluate(async () => { const s = document.querySelector(".hero").style, a = s.cssText; await new Promise((f) => setTimeout(f, 200)); return a === s.cssText; }); ok("off the screen it stands still", still);
  await p.evaluate(() => scrollTo(0, 0)); await p.click(".hero-link"); await p.waitForURL(/\/product\/kanchipuram/); await ready(p); await p.waitForFunction(() => document.querySelector(".pick-label b").textContent === "Maroon"); ok("it opens the saree in that colour", true); await done(p);
  p = await open(PAGES.home, 1440, 900, { reducedMotion: "reduce" }); await p.mouse.move(1300, 700); await p.waitForTimeout(300);
  eq("less motion: the first screen is complete at once and nothing moves", await p.evaluate(() => [document.querySelector(".hero").getAnimations({ subtree: true }).length, getComputedStyle(document.querySelector(".hero-figure")).translate, getComputedStyle(document.querySelector(".hero-word > span")).transform]), [0, "0px", "none"]); await done(p);
  /* Without the intro as well: nothing may move while the page arrives */
  for (const w of [360, 390, 768, 1440]) { const c = await b.newContext({ viewport: { width: w, height: 844 }, isMobile: w < 800, hasTouch: w < 800, storageState: process.env.STORAGE_STATE }); await c.addInitScript(() => { localStorage.setItem("t2b-loader", String(Date.now())); window.moved = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.moved += e.value; })).observe({ type: "layout-shift", buffered: true }); }); p = await c.newPage(); await go(p, "/"); await p.waitForTimeout(1500); const m = await p.evaluate(() => window.moved); ok(`first screen at ${w}: nothing moves while it loads`, m < 0.002, m); await done(p); }
  { const c = await b.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false, storageState: process.env.STORAGE_STATE }); p = await c.newPage(); await p.goto(BASE + "/"); await p.waitForTimeout(1800); eq("without scripts every part of the home page is there", await p.$$eval("main section[id]", (x) => [x.length > 8, x.filter((e) => !e.checkVisibility() || e.getBoundingClientRect().height < 40).map((e) => e.id)]), [true, []]); eq("without scripts the first screen is there", await p.locator(".hero-figure").evaluate((e) => [getComputedStyle(e.querySelector(".hero-stand")).opacity, e.querySelector("img").naturalWidth > 0]), ["1", true]); await done(p); }
  }

  /* The parts of the store people play with: the saree rail, shop the photo, colours on cards, and the bag message */
  const bag = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("bag") || "[]"));
  const calm = (p) => p.waitForTimeout(350);
  if (part("play")) {
  p = await open(PAGES.home);
  eq("seven sarees on the rail, each one a product", await p.$$eval("[data-saree]", (a) => [a.length, a.every((x) => /₹[\d,]+$/.test(x.getAttribute("aria-label")))]), [7, true]);
  const tag = (k) => p.$eval(`[data-saree="${k}"] .swing`, (e) => [getComputedStyle(e).opacity, e.textContent]);
  await p.hover('[data-saree="p08-indigo"]', { position: { x: 30, y: 400 } }); await calm(p);
  eq("pointing anywhere on a saree shows its price", await tag("p08-indigo"), ["1", "Banarasi silk blend₹3,499"]);
  eq("only that one", (await tag("p05-maroon"))[0], "0");
  await p.focus('[data-saree="p06-rust"]'); await p.keyboard.press("Shift+Tab"); await p.keyboard.press("Tab"); await calm(p);
  eq("the rail works from the keyboard", await tag("p06-rust"), ["1", "Chettinad checks₹1,299"]);
  /* The banner says from which price: it must be the lowest saree price there is */
  ok("the price in the banner is right", (await p.textContent(".banner p")).includes(`₹${Math.min(...products.filter((x) => x.category === "Sarees").map((x) => x.price)).toLocaleString("en-IN")}`));
  for (const [id, colour] of [["p25", "indigo"], ["p15", "rust"]]) {
    await p.hover(`[data-spot="${id}"]`); await calm(p);
    eq(`photo spot ${id} shows its name and price`, await p.$eval(`[data-spot="${id}"] span`, (e) => [getComputedStyle(e).opacity, /₹/.test(e.textContent)]), ["1", true]);
    ok(`photo spot ${id} opens that colour`, new URLSearchParams((await p.getAttribute(`[data-spot="${id}"]`, "href")).split("?")[1]).get("colour") === colour || products.find((x) => x.id === id).colours[0].toLowerCase() === colour);
  }
  await p.click('[data-saree="p05-maroon"]'); await p.waitForURL(/\/product\//); await ready(p);
  eq("a click opens the saree in that colour", [await p.textContent("h1"), await p.textContent(".pick-label b")], ["Kanchipuram silk saree with temple border", "Maroon"]);
  await done(p);

  p = await open(PAGES.home, 390, 844);
  await p.tap('[data-saree="p05-mustard"]'); await calm(p);
  eq("first tap on a phone shows the price", [new URL(p.url()).pathname, await tag("p05-mustard")], ["/", ["1", "Kanchipuram silk₹8,499"]]);
  await p.tap('[data-saree="p05-mustard"]'); await p.waitForURL(/colour=mustard/); await ready(p);
  await p.waitForFunction(() => document.querySelector(".pick-label b").textContent === "Mustard");
  ok("second tap opens it in that colour", (await p.getAttribute(".gallery .photo img", "src")).includes("p05-mustard"));
  await done(p);

  p = await open("/shop?category=mens-kurtas");
  const card = p.locator('.card[data-id="p33"]');
  const shown = async () => [decodeURIComponent((await card.locator(".photo img").first().getAttribute("src")).replace(/.*url=|&.*/g, "")), await card.locator("h3 a").getAttribute("href")];
  const [, lead] = await shown();
  await card.locator('[data-colour="Beige"]').hover();
  eq("pointing at a colour changes the picture and the link", await shown(), [pictureOf({ ...products.find((x) => x.id === "p33"), sample: ["Beige"] }, "Beige").src, `${lead.split("?")[0]}?colour=beige`]);
  await p.waitForTimeout(250);
  eq("the front stays on show while choosing", await card.locator(".photo-alt").first().evaluate((e) => getComputedStyle(e).opacity), "0");
  await card.locator('[data-colour="Indigo"] input').focus(); await p.keyboard.press("ArrowLeft");
  ok("arrow keys change the colour", /colour=white|band-collar$/.test((await shown())[1]));
  await card.locator('[data-colour="Black"]').click();
  await card.locator("[data-quick]").click();
  await p.click(".popover [data-size]:not([disabled])");
  eq("quick add takes the colour on the card", (await bag(p)).map((l) => [l.id, l.colour]), [["p33", "Black"]]);
  await calm(p);
  ok("the message shows what was added", await p.isVisible(".toast .photo img") && /^Added to bag: Men’s cotton kurta with band collar, black, size /.test(await p.textContent(".toast [role=status]")));
  await p.hover(".toast"); await p.waitForTimeout(6300);
  ok("the message waits while pointed at", await p.$eval(".toast", (e) => e.classList.contains("is-on")));
  await p.click(".toast a"); await p.waitForURL(/\/bag$/);
  await p.waitForSelector(".bag-line, [data-line], main h2");
  await done(p);

  p = await open(PAGES.list, 390, 844);
  await p.locator('.card[data-id="p02"] [data-colour="Black"]').tap();
  ok("a tap on a colour stays on the list", new URL(p.url()).pathname === "/shop");
  await p.tap('[data-quick="p02"]'); await p.waitForSelector("dialog .swatches");
  eq("the sheet opens in that colour", await p.textContent("dialog h2"), "Choose a size in black");
  await p.locator('dialog .swatch:has-text("Indigo")').tap();
  eq("the colour can change in the sheet", await p.textContent("dialog h2"), "Choose a size in indigo");
  await p.tap("dialog [data-size]:not([disabled])");
  eq("the sheet adds that colour", (await bag(p)).map((l) => [l.id, l.colour]), [["p02", "Indigo"]]);
  await done(p);
  }

  /* Photo viewer, size finder, outfit builder, recently viewed */
  if (part("play2")) {
  eq("size finder: exact, between, largest part decides, too large", [sizeFor({ bust: 36, waist: 30, hip: 39 }), sizeFor({ bust: 36.5, waist: 30, hip: 39 }), sizeFor({ bust: 32, waist: 26, hip: 43 }), sizeFor({ bust: 46, waist: 26, hip: 35 }), sizeFor({ bust: 28, waist: 22, hip: 30 })].map((x) => [x.size, x.by]), [["M", "bust"], ["L", "bust"], ["XL", "hip"], [null, "bust"], ["XS", "bust"]]);
  p = await open(PAGES.product);
  await p.click('[data-shot="1"]'); await p.waitForSelector("dialog.viewer[open]"); await calm(p);
  const at = () => p.textContent(".viewer-foot p");
  eq("viewer opens at the photo that was clicked", await at(), "2 of 3");
  await p.keyboard.press("ArrowRight"); await p.waitForFunction(() => document.querySelector(".viewer-foot p").textContent === "3 of 3");
  await p.click('[data-photo="-1"]'); await p.waitForFunction(() => document.querySelector(".viewer-foot p").textContent === "2 of 3");
  await p.click('.viewer-foot li:nth-child(3) button'); await p.waitForFunction(() => document.querySelector(".viewer-foot p").textContent === "3 of 3");
  ok("no next photo after the last", !(await p.isVisible('[data-photo="1"]')));
  await calm(p);
  const page = p.locator(".viewer-page:not([inert])");
  const w0 = (await page.locator(".photo").boundingBox()).width;
  await page.locator("button").click(); await calm(p);
  eq("a click zooms in 2.5 times", Math.round((await page.locator(".photo").boundingBox()).width / w0 * 10) / 10, 2.5);
  const vp = await page.boundingBox();
  await p.mouse.move(vp.x + 4, vp.y + 4); await p.waitForTimeout(80); const s1 = await page.evaluate((e) => [e.scrollLeft, e.scrollTop]);
  await p.mouse.move(vp.x + vp.width - 60, vp.y + vp.height - 4); await p.waitForTimeout(80); const s2 = await page.evaluate((e) => [e.scrollLeft, e.scrollTop]);
  ok("moving the mouse looks around", s2[0] > s1[0] && s2[1] > s1[1], JSON.stringify([s1, s2]));
  await p.click("[data-zoom]"); await calm(p);
  eq("the zoom button zooms out", Math.round((await page.locator(".photo").boundingBox()).width), Math.round(w0));
  await p.keyboard.press("Escape"); await p.waitForTimeout(150);
  ok("Esc closes the viewer and focus returns", !(await p.$("dialog")) && await p.evaluate(() => document.activeElement.dataset.shot === "1"));

  await p.click(".details [data-guide]");
  ok("no size suggested before measuring", (await p.textContent(".finder-answer")).startsWith("Move the sliders"));
  await p.locator('[data-fit="waist"]').fill("31.5");
  ok("size finder answers", /^Take L\..*waist decides/.test((await p.textContent(".finder-answer")).trim()), await p.textContent(".finder-answer"));
  await p.keyboard.press("Escape");
  ok("her size is marked but not chosen", await p.evaluate(() => { const s = document.querySelector('.details [data-size="L"]'); return s.classList.contains("is-mine") && s.getAttribute("aria-pressed") === "false" && document.querySelector(".mine").textContent.startsWith("Your size is L"); }));
  await p.click(".details [data-guide]"); await p.click(".finder-answer .link"); await p.keyboard.press("Escape"); await p.waitForTimeout(100);
  eq("measurements can be forgotten", [await p.$(".mine"), await p.evaluate(() => localStorage.getItem("fit"))], [null, "null"]);

  await p.click('.swatch:has-text("Sage")');
  eq("the address follows the colour", new URL(p.url()).search, "?colour=sage");
  await p.reload(); await ready(p); await p.waitForFunction(() => document.querySelector(".pick-label b").textContent === "Sage");
  await go(p, PAGES.product + "?colour=%3Cscript%3E");
  eq("an unknown colour is ignored", await p.textContent(".pick-label b"), "Indigo");
  await go(p, productPath("p17")); await p.waitForSelector(".recent");
  eq("recently viewed shows the other product only", await p.$$eval(".recent li a", (a) => a.map((x) => x.getAttribute("href"))), [productPath("p01")]);
  await done(p);

  for (const [w, h] of [[1440, 900], [390, 844]]) {
    p = await open("/outfit", w, h);
    const names = () => p.$$eval(".outfit-side h2", (x) => x.map((y) => y.textContent));
    const inView = (k) => p.$eval(`.reel-${k} .reel-row`, (e) => Math.round(e.scrollLeft / e.clientWidth * 100) / 100);
    const centre = async (k, i) => { await p.waitForFunction(([k, i]) => { const e = document.querySelector(`.reel-${k} .reel-row`); return Math.abs(e.scrollLeft / e.clientWidth - i) < 0.02; }, [k, i]); };
    const first = await names();
    eq(`outfit starts with three pieces at ${w}`, first.length, 3);
    const i0 = await inView("top");
    await p.click('.reel-top [data-reel="1"]'); await centre("top", i0 + 1); await p.waitForTimeout(250);
    const second = await names();
    ok(`next changes only the top at ${w}`, second[0] !== first[0] && second[1] === first[1] && second[2] === first[2]);
    await p.$eval(".reel-bottom .reel-row", (e) => { e.scrollLeft = e.clientWidth * 2; }); await p.waitForFunction((n) => document.querySelectorAll(".outfit-side h2")[1].textContent !== n, second[1]);
    ok(`a swipe changes the trousers at ${w}`, (await names())[1] !== second[1]);
    await p.$eval(".reel-dupatta .reel-row", (e) => { e.scrollLeft = 0; }); await p.waitForFunction(() => document.querySelectorAll(".outfit-side li").length === 2);
    const total = await p.evaluate(() => [...document.querySelectorAll(".outfit-side li strong")].reduce((a, e) => a + Number(e.textContent.replace(/\D/g, "")), 0));
    eq(`total is the two prices at ${w}`, Number((await p.textContent(".outfit-total b")).replace(/\D/g, "")), total);
    const add = w < 1024 ? ".buy .btn" : ".outfit-side .btn";
    await p.click(add);
    ok(`asks for sizes first at ${w}`, await p.isVisible(".outfit-side .error") && (await bag(p)).length === 0);
    for (const s of await p.$$(".outfit-side select")) await s.selectOption(await s.$$eval("option:not(:disabled)", (o) => o[0].value));
    await p.click(add);
    eq(`adds the whole outfit at ${w}`, [(await bag(p)).length, await p.textContent(".toast [role=status]")], [2, "Added to bag: 2 pieces"]);
    await p.click(".shuffle"); await p.waitForTimeout(700);
    const mixed = await names(); const address = new URL(p.url()).search;
    ok(`shuffle changes every piece at ${w}`, mixed[0] !== second[0]);
    await p.goto(BASE + "/outfit" + address); await ready(p); await p.waitForSelector(".outfit-side h2");
    eq(`the address keeps the outfit at ${w}`, await names(), mixed);
    await done(p);
  }
  p = await open("/outfit?top=straight-cotton-kurta-with-side-pockets.black&bottom=nope.black&dupatta=<b>");
  eq("outfit ignores what it does not know", [await p.$eval(".outfit-side h2", (e) => e.textContent), await p.$$eval(".outfit-side li", (x) => x.length), await p.locator('.outfit-side [data-colour="Black"] input').first().isChecked()], ["Straight cotton kurta with side pockets", 2, true]);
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
  /* Every sample product has all its pictures in every colour, and they say what they are */
  const pictures = products.flatMap((x) => x.colours.flatMap((c) => picturesOf({ ...x, sample: x.colours }, c)));
  ok("every colour has its own picture, and no picture is a drawing", products.every((x) => x.colours.every((c) => picturesOf({ ...x, sample: x.colours }, c).length)) && pictures.every((x) => x.src.endsWith(".webp")));
  eq("every sample picture says that it is one", pictures.filter((x) => !(x.src.includes("sample-photos") ? /Sample picture made with AI$/ : /Stock photo$/).test(x.alt)).map((x) => x.src), []);
  /* Every photo has its source and licence written down, and every one is used */
  const files = fs.readdirSync(path.join(ROOT, "public/images"), { recursive: true }).map(String).filter((f) => fs.statSync(path.join(ROOT, "public/images", f)).isFile()).sort(), listed = [...new Set([...fs.readFileSync(path.join(ROOT, "docs/IMAGE_LIBRARY.md"), "utf8").matchAll(/^\| `([\w/-]+\.webp)`/gm)].map((m) => m[1]))].sort(), used = new Set(pictures.map((x) => x.src.replace("/images/", "")));
  eq("every photo is in docs/IMAGE_LIBRARY.md, and nothing else is", [files.filter((f) => !listed.includes(f)), listed.filter((f) => !files.includes(f))], [[], []]);
  eq("every photo in the folder is used", files.filter((f) => !used.has(f)), []);
  const all = [...new Set(pictures.map((x) => x.src))];
  eq("every picture exists", await p.evaluate(async (all) => { const bad = []; for (let i = 0; i < all.length; i += 20) await Promise.all(all.slice(i, i + 20).map(async (u) => { const r = await fetch(u, { method: "HEAD" }); if (!r.ok || !r.headers.get("content-type").includes("webp")) bad.push(u); })); return bad; }, all), []);
  await done(p);

  }

  /* The loading screen: the first page of a visit, once, and never in the way */
  if (part("loader")) {
  const watch = () => { window.shift = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.shift += e.value; })).observe({ type: "layout-shift", buffered: true }); document.addEventListener("DOMContentLoaded", () => { const el = document.getElementById("t2b-loader"); window.start = getComputedStyle(el).display; window.fade = []; window.land = null; const t = () => { const s = getComputedStyle(el); if (el.classList.contains("is-done")) { window.gone ??= performance.now(); } else if (el.classList.contains("is-landing")) { const a = el.querySelector("svg").getBoundingClientRect(), b = document.querySelector(".header .logo svg").getBoundingClientRect(); land = Math.max(Math.abs(a.left - b.left), Math.abs(a.top - b.top), Math.abs(a.width - b.width)); fade.push(getComputedStyle(el.querySelector(".t2b-ground")).clipPath); } if (!window.gone || performance.now() - gone < 400) requestAnimationFrame(t); }; t(); }); };
  const first = async (path, w, extra = {}) => { const c = await b.newContext({ viewport: { width: w, height: 844 }, hasTouch: w < 800, isMobile: w < 800, storageState: process.env.STORAGE_STATE, ...extra }); await c.addInitScript(watch); const p = await c.newPage(); p.on("console", (m) => m.type() === "error" && !/404/.test(m.text()) && ok(`no console error with the loading screen at ${w}`, false, m.text())); await p.goto(BASE + path, { waitUntil: "commit" }); return p; };
  const state = (p) => p.evaluate(() => { const s = getComputedStyle(document.getElementById("t2b-loader")); return s.display === "none" ? "off" : s.visibility; });
  const leaves = (p) => p.waitForFunction(() => { const s = getComputedStyle(document.getElementById("t2b-loader")); return window.gone && (s.visibility === "hidden" || s.display === "none"); }, null, { timeout: 7000 }).then(() => p.evaluate(() => window.gone));
  for (const w of [1440, 1280, 1024, 768, 430, 390, 360]) {
    p = await first("/", w); const at = await leaves(p); await p.waitForTimeout(450);
    const s = await p.evaluate(() => ({ start, shift, land, logo: getComputedStyle(document.querySelector(".header .logo svg")).opacity, soft: new Set(fade).size, wide: document.documentElement.scrollWidth - innerWidth }));
    ok(`intro at ${w}: shown, its cloth is drawn up, its logo lands on the one in the header, moves nothing`, s.start === "grid" && at < 5000 && s.soft > 3 && s.land !== null && s.land < 12 && s.logo === "1" && s.shift < 0.01 && s.wide <= 0, JSON.stringify({ ...s, at }));
    if (w === 1440) {
      const twin = await p.context().newPage(); await twin.goto(BASE + "/shop"); eq("a new tab does not show it again", await state(twin), "off");
      await p.reload(); eq("nor does a reload", await state(p), "off");
      await p.locator(".nav a").first().click(); await p.waitForURL(/shop/); eq("nor does the next page", await state(p), "off");
    }
    await done(p);
  }
  p = await first("/", 390); await p.waitForSelector("#t2b-loader", { state: "attached" }); await p.waitForTimeout(300); await p.touchscreen.tap(195, 480); await p.waitForTimeout(450);
  eq("a tap ends it and opens nothing", [await state(p), new URL(p.url()).pathname, await p.$$eval("dialog[open], .rail [aria-expanded=true]", (x) => x.length)], ["hidden", "/", 0]); await ready(p); await p.locator(".bottom-bar a").nth(1).tap(); await p.waitForURL(/categories/); ok("then the page works", true); eq("and it stays away", await state(p), "hidden"); await done(p);
  /* Left to itself it takes about 2 seconds to draw and 760 ms to land */
  p = await first("/", 1440); await p.waitForFunction(() => !document.getElementById("t2b-loader").matches(".is-off")); const from = await p.evaluate(() => performance.now()); const whole = (await leaves(p)) - from; ok("when the page is ready before the logo, the rest of it goes faster", whole < 2400, whole); await done(p);
  p = await first("/admin", 1440); await p.waitForSelector(".office-side"); eq("the office never shows it", await state(p), "off"); await done(p);
  /* A missing product is put together in the browser, where the loading screen's script does not run */
  p = await first(`/product/nope-${Date.now()}`, 390); await p.waitForSelector("main h1"); eq("a page made in the browser does without it", await state(p), "off"); await done(p);
  p = await first("/", 390, { reducedMotion: "reduce" }); await leaves(p); eq("less motion: nothing in it moves", await p.evaluate(() => document.getAnimations().filter((a) => document.getElementById("t2b-loader").contains(a.effect.target) && a.effect.target.id !== "t2b-loader").length), 0); await done(p);
  p = await first("/", 390, { javaScriptEnabled: false }); await p.waitForLoadState(); ok("without scripts it is never there", !(await p.locator("#t2b-loader").isVisible()) && await p.locator(".card").first().isVisible()); await done(p);
  p = await b.newContext({ storageState: process.env.STORAGE_STATE, viewport: { width: 390, height: 844 } }).then((c) => c.newPage()); await p.addInitScript(watch); await p.route(/_next\/image|\.(webp|png|jpg|avif)/, async (r) => { await new Promise((f) => setTimeout(f, 9000)); r.continue().catch(() => {}); }); await p.goto(BASE + "/", { waitUntil: "commit" }); const slow = await leaves(p); ok("slow pictures cannot keep it longer than 4 seconds", slow > 3500 && slow < 5500, slow); await done(p);
  /* The logo itself */
  for (const [w, path] of [[1440, "/"], [390, "/"], [360, "/shop"], [360, "/admin"]]) {
    p = await open(path, w, 800); const l = await p.$$eval(".logo svg", (x) => x.filter((i) => i.checkVisibility()).map((i) => [i.getAttribute("aria-label"), [...i.querySelectorAll("use")].every((u) => document.querySelector(u.getAttribute("href")) && u.getBBox().width > 10), Math.round(i.getBoundingClientRect().width)])); ok(`the logo is drawn at ${w} on ${path}`, l.length > 0 && l.every(([alt, there, wide]) => alt === "TOUCH2BUY" && there && wide >= 120), JSON.stringify(l)); await done(p);
  }
  for (const u of await fetch(BASE + "/", process.env.STORAGE_STATE ? { headers: { cookie: JSON.parse(fs.readFileSync(process.env.STORAGE_STATE, "utf8")).cookies.map((c) => `${c.name}=${c.value}`).join("; ") } } : {}).then((r) => r.text()).then((t) => [...t.matchAll(/<link rel="(?:apple-touch-)?icon" href="([^"]+)"/g)].map((m) => m[1]))) ok(`icon ${u.split("?")[0]} is linked`, /icon/.test(u));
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

  /* What came with the second brief: on the home page, and around it */
  if (part("extras")) {
    const live = products.filter((x) => totalStock(x) > 0), cut = products.filter((x) => percentOff(x) >= 10), most = Math.max(...cut.filter((x) => live.includes(x)).map(percentOff));
    const line = (p) => p.$$eval(".strip li", (x) => x.filter((e) => getComputedStyle(e).visibility === "visible").map((e) => e.textContent));
    const wanted = ["Free delivery over ₹999", `Up to ${most}% off ${cut.length} pieces`, `${products.filter((x) => x.newRank).length} new pieces to see`, "7 days to return or exchange"];
    p = await b.newContext({ viewport: { width: 1440, height: 900 }, storageState: process.env.STORAGE_STATE }).then((c) => c.newPage()); await p.clock.install(); await p.addInitScript(() => localStorage.setItem("t2b-loader", String(Date.now()))); await p.goto(BASE + "/"); await ready(p);
    const turn = async (to) => { await p.clock.runFor(5100); for (let i = 0; i < (to ? 30 : 8) && String(await line(p)) !== to; i++) await new Promise((r) => setTimeout(r, 100)); return line(p); };
    eq("the strip tells what the shop itself counted", await p.$$eval(".strip li", (x) => x.map((e) => e.textContent)), wanted);
    eq("one message at a time", await line(p), [wanted[0]]); eq("the next comes by itself", await turn(wanted[1]), [wanted[1]]);
    await p.hover(".strip a >> visible=true"); eq("not while someone points at it", await turn(), [wanted[1]]); await p.mouse.move(700, 600);
    await p.click(".strip button"); await p.mouse.move(700, 600); await p.evaluate(() => document.activeElement.blur()); eq("nor after the pause button", [await turn(), await p.getAttribute(".strip button", "aria-label")], [[wanted[1]], "Let the messages change"]);
    await p.locator(".strip a").nth(1).click(); await p.waitForURL(/discount=10/); await done(p);
    p = await open("/shop?discount=10"); eq("the offers it counts are the ones in the list", await p.$eval("[data-count], .count, .list-head", (e) => +/\d+/.exec(e.textContent)[0]), cut.length); await done(p);
    p = await open("/", 390, 844); eq("on a phone it stays", [await line(p), await p.locator(".strip button").isVisible()], [[wanted[0]], false]); await p.locator(".bottom-bar a").nth(1).tap(); await p.waitForURL(/categories/); await p.waitForTimeout(600); eq("and the next page brings the next one", await line(p), [wanted[1]]); await done(p);

    /* Hero: two buttons, and one that leans */
    p = await open("/"); const go2 = p.locator(".hero-go .btn"); eq("two ways on from the first screen", await go2.evaluateAll((x) => x.map((e) => [e.textContent, e.getAttribute("href")])), [["Shop now", "/shop"], ["Explore the sarees", "/shop?category=sarees"]]);
    const box = await go2.first().boundingBox(), shift = () => p.$eval(".magnet", (e) => [e.style.getPropertyValue("--mx"), e.style.getPropertyValue("--my")].map(parseFloat));
    await p.mouse.move(box.x + box.width + 10, box.y + box.height + 12, { steps: 3 }); const near = await shift(); ok("the first button leans towards the mouse, a little", near[0] > 2 && near[0] <= 7 && near[1] > 2 && near[1] <= 7, near);
    await p.mouse.move(box.x + 700, 40); ok("and goes back", (await shift()).every(Number.isNaN)); await done(p);
    p = await open("/", 1440, 900, { reducedMotion: "reduce" }); await p.mouse.move(box.x + box.width + 10, box.y + 10, { steps: 3 }); ok("not for someone who wants less motion", (await shift()).every(Number.isNaN));

    /* Without motion the cloth is the pictures */
    await p.$eval("#cloth", (e) => e.scrollIntoView({ behavior: "instant" })); await p.waitForTimeout(700); eq("less motion: the pictures of the cloth stay", [await p.$$eval("canvas", (x) => x.length), await p.locator(".cloth-head > p").isVisible()], [0, false]); await done(p);
    p = await open("/"); await p.$eval("#cloth", (e) => e.scrollIntoView({ behavior: "instant" })); await p.waitForSelector(".cloth-frame .is-live", { timeout: 8000 });
    const kind = () => p.$eval(".cloth-stage", (e) => e.dataset.cloth), shown = []; for (const i of [0, 1, 2]) { await p.$$eval(".cloth-list li", (x, i) => x[i].scrollIntoView({ block: "center", behavior: "instant" }), i); await p.waitForTimeout(250); shown.push(await kind()); } eq("the cloth changes with the words", shown, ["Silk", "Cotton", "Linen"]);
    const look = (p) => p.$eval(".is-live canvas", (e) => new Promise((r) => requestAnimationFrame(() => { const c = document.createElement("canvas"); c.width = 40; c.height = 50; const x = c.getContext("2d"); x.drawImage(e, 0, 0, 40, 50); r([...x.getImageData(0, 0, 40, 50).data].join()); })));
    ok("it is drawn, not empty", new Set((await p.locator(".cloth-frame canvas").screenshot()).toString("latin1").match(/[^]{64}/g)).size > 200);
    /* It rests by itself: nothing on this page may move for ever */
    await p.addInitScript(() => {}); await p.evaluate(() => { window.frames2 = 0; const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { window.frames2 += 1; return raf(f); }; });
    const quiet = async () => { for (let i = 0; i < 24; i++) { const a = await p.evaluate(() => window.frames2); await p.waitForTimeout(500); if (await p.evaluate(() => window.frames2) === a) return true; } return false; };
    ok("the cloth comes to rest", await quiet()); const rest = await p.evaluate(() => window.frames2); const fr = await p.locator(".cloth-frame").boundingBox(); await p.mouse.move(fr.x + 300, Math.max(120, fr.y + 200)); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(400); ok("and moves again when it is touched", await p.evaluate(() => window.frames2) > rest); void look;
    /* Next keeps this page, hidden, while someone is on another */
    await p.locator(".cloth-list a").first().click(); await p.waitForURL(/fabric=/); await p.waitForTimeout(500); await p.goBack(); await p.waitForTimeout(500); await p.$eval("#cloth", (e) => e.scrollIntoView({ behavior: "instant" })); await p.waitForSelector(".cloth-frame .is-live", { timeout: 8000 }); await p.waitForTimeout(700);
    eq("after Back the cloth is drawn again", await p.evaluate(() => { const c = [...document.querySelectorAll(".cloth-frame canvas")]; return [c.length, c[0].getContext("webgl2").isContextLost()]; }), [1, false]); ok("and is not empty", new Set((await p.locator(".cloth-frame canvas").screenshot()).toString("latin1").match(/[^]{64}/g)).size > 200); await done(p);
    p = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, storageState: process.env.STORAGE_STATE }).then((c) => c.newPage()); await p.addInitScript(() => { localStorage.setItem("t2b-loader", String(Date.now())); const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return k === "webgl2" ? null : get.call(this, k, ...a); }; }); await go(p, "/"); await p.$eval("#cloth", (e) => e.scrollIntoView({ behavior: "instant" })); await p.waitForTimeout(1200);
    eq("a device that cannot draw it shows the pictures", await p.$$eval(".cloth-list li", (x) => x.map((e) => [e.querySelector(".is-live"), Math.round(e.querySelector(".photo").getBoundingClientRect().width / e.querySelector(".cloth-stage").getBoundingClientRect().width)])), [[null, 1], [null, 1], [null, 1]]); await done(p);

    /* Offers and kites */
    p = await open("/"); const sale = await p.$$eval("#offers .card", (x) => x.map((e) => [e.querySelector("a").getAttribute("href"), +(/(\d+)% off/.exec(e.textContent)?.[1] ?? 0)]));
    const left = live.filter((x) => percentOff(x) >= 10 && !x.newRank); eq("on sale: real old prices, the biggest drop first, and nothing from the row above", [sale.map((x) => x[1]), sale.every(([href]) => left.some((x) => href.startsWith(`/product/${x.slug}`)))], [left.map(percentOff).sort((a, b) => b - a).slice(0, 8), true]);
    for (const w of [1024, 1280, 1440, 1920]) { await p.setViewportSize({ width: w, height: 900 }); for (const block of ["end", "center", "start"]) { await p.$eval("#banner", (e, block) => e.scrollIntoView({ block, behavior: "instant" }), block); await p.waitForTimeout(150); eq(`kites at ${w}, ${block}: over no words`, await p.evaluate(() => { const r = (e) => { const x = document.createRange(); x.selectNodeContents(e); return x.getBoundingClientRect(); }, words = [...document.querySelectorAll(".banner h2, .banner p")].map(r); return [...document.querySelectorAll(".kite svg")].filter((k) => { const b = k.getBoundingClientRect(); return words.some((t) => b.left < t.right && b.right > t.left && b.top < t.bottom && b.bottom > t.top); }).length; }), 0); } }
    /* This browser has just had its graphics taken away on purpose, and can stand still for a second or two. A fresh one does not. So the line is waited for. */
    eq("the word under the mouse gets its line, and sarees are in the menu where there is room", [await p.$$eval(".nav-wide", (x) => x.length > 0 && x.every((e) => e.checkVisibility())), await (async () => { await p.evaluate(() => scrollTo(0, 0)); await p.locator(".nav-row > a").first().hover(); return p.waitForFunction(() => { const a = document.querySelector(".nav-row > a").getBoundingClientRect(), m = document.querySelector(".nav-mark").getBoundingClientRect(); return Math.abs(a.left - m.left) < 2 && Math.abs(a.width - m.width) < 2; }, null, { timeout: 4000 }).then(() => true, () => false); })()], [true, true]);
    await p.setViewportSize({ width: 1024, height: 900 }); ok("but not where there is none", await p.$$eval(".nav-wide", (x) => x.every((e) => !e.checkVisibility()))); await done(p);
  }

  /* What the review of the whole site found, and what was done about it */
  if (part("review")) {
    /* A page that is not there answers 404, which open() takes for a fault */
    const lost = async (at, w = 1366, h = 768) => { const c = await b.newContext({ viewport: { width: w, height: h }, storageState: process.env.STORAGE_STATE }); await c.addInitScript(() => localStorage.setItem("t2b-loader", String(Date.now()))); const q = await c.newPage(); await go(q, at); return q; };
    const laptop = (at) => open(at, 1366, 768), box = (page, s) => page.$eval(s, (e) => { const r = e.getBoundingClientRect(); return { top: r.top, left: r.left, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; });
    const down = async (page, y) => { for (let k = 1; k <= 4; k++) { await page.evaluate((to) => scrollTo({ top: to, behavior: "instant" }), y * k / 4); await page.waitForTimeout(60); } await page.waitForTimeout(400); };
    const folded = (page) => page.$eval(".nav", (e) => getComputedStyle(e).visibility === "hidden");

    /* Blanks are for the owner. A shopper reads what is coming, and never sees a [placeholder]. */
    await sideBySide(Object.values({ ...PAGES, ...INFO, ...MORE, lost: "/nothing-here" }).map((at) => [at]), async (at) => {
      const q = at === "/nothing-here" ? await lost(at, 1280, 800) : await open(at, 1280, 800, {}, true); const words = await q.evaluate(() => document.body.innerText);
      ok(`${at}: no placeholder in [brackets]`, !/\[[A-Z+]/i.test(words), words.match(/.{0,40}\[[A-Z+].{0,40}/i)?.[0]); /* The checkout has no long footer */ if (at !== "/checkout") ok(`${at}: and it says what is still to come`, words.includes("before the shop opens")); await q.context().close();
    });

    /* On a laptop the button to buy is in sight when the page opens, whatever the piece is called */
    await sideBySide([["p01"], ["p07"], ["p02"], ["p28"], ["p32"]], async (id) => {
      const q = await laptop(productPath(id)); await q.waitForSelector("[data-add]");
      ok(`${id}: “Add to Bag” is on the first screen of a laptop`, (await box(q, "[data-add]")).bottom <= 768, JSON.stringify(await box(q, "[data-add]")));
      /* Beside a long column of choices the photos stay, so there is no hole under them */
      const end = await q.$eval(".pdp", (e) => e.getBoundingClientRect().bottom + scrollY); await down(q, end - 768);
      ok(`${id}: no hole beside the choices`, Math.abs((await box(q, ".gallery-box")).bottom - (await box(q, ".details")).bottom) < 768 && (await box(q, ".gallery-box")).bottom > 400, JSON.stringify([await box(q, ".gallery-box"), await box(q, ".details")]));
      await q.context().close();
    });
    p = await laptop(productPath("p01"));
    { const size = (s) => p.$eval(s, (e) => parseFloat(getComputedStyle(e).fontSize)); ok("only the first sentence of a description is large", await size(".facts-lead") >= 24 && await size(".facts-lead + p") <= 18); }

    /* The departments fold away while someone reads on */
    ok("the departments are there when a page opens", !(await folded(p))); await down(p, 1200); ok("and fold away on the way down", await folded(p));
    eq("what lies under the folded row can be used", await p.evaluate(() => Boolean(document.elementFromPoint(innerWidth / 2, 90)?.closest(".header"))), false);
    await p.focus("#q-desk"); await p.waitForTimeout(350); ok("they come back for someone in the header with the keyboard", !(await folded(p))); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(350);
    await p.mouse.move(700, 500); await p.mouse.wheel(0, -60); await p.waitForTimeout(500); ok("and at the first move up", !(await folded(p)));
    await p.click("[data-menu='Men']"); await p.waitForSelector("#menu"); await p.evaluate(() => document.activeElement.blur()); await p.mouse.wheel(0, 120); await p.waitForTimeout(500); ok("they stay while a panel is open", !(await folded(p)) && await p.isVisible("#menu")); await done(p);

    /* A page with nothing to show offers something to go on with */
    await sideBySide([["/bag", 1366], ["/wishlist", 1366], ["/nothing-here", 1366], [`/product/nope-${Date.now()}`, 1366], ["/bag", 390], ["/wishlist", 390]], async (at, w) => {
      const q = await (/noth|nope/.test(at) ? lost : open)(at, w, 780); await q.waitForSelector(".ideas .card");
      const ids = await q.$$eval(".ideas .card", (x) => x.map((e) => e.dataset.id)); ok(`${at} at ${w}: four pieces that are in stock`, ids.length === 4 && ids.every((id) => { const x = products.find((y) => y.id === id); return !x || totalStock(x) > 0; }), ids.join());
      ok(`${at} at ${w}: says in a few words what is missing`, (await q.$eval(".empty > :is(h1, p)", (e) => e.textContent)).length < 40); await q.context().close();
    });

    /* One photo does not come back again and again on the way down the home page */
    p = await laptop("/"); { const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 650) { await p.evaluate((to) => scrollTo({ top: to, behavior: "instant" }), y); await p.waitForTimeout(70); } }
    { const where = await p.$$eval("main > section", (x) => x.map((e) => [e.id, [...new Set([...e.querySelectorAll("img")].filter((i) => !i.closest(".photo-alt")).map((i) => new URL(i.currentSrc || i.src).searchParams.get("url")).filter(Boolean))]])), times = {}; for (const [id, list] of where) for (const src of list) (times[src] ??= []).push(id);
      const again = Object.entries(times).filter(([, l]) => l.length > 1); ok("hardly a photo is in two sections of the home page, and none in three", again.length < 5 && again.every(([, l]) => l.length < 3), JSON.stringify(again)); }
    await done(p);

    /* The outfit builder fills its page: one large photo with two beside it, all on the first screen */
    for (const [w, h] of [[1366, 768], [1440, 900], [1920, 1080], [1024, 768]]) {
      const q = await open("/outfit", w, h); await q.waitForSelector(".reel-top"); const [top, low, side, head, say, mix, board] = await Promise.all([".reel-top", ".reel-bottom", ".reel-dupatta", ".outfit-head h1", ".outfit-head p", ".shuffle", ".board"].map((s) => box(q, s)));
      ok(`outfit at ${w}: the photos are one block, on one screen`, Math.abs(top.top - low.top) < 2 && Math.abs(top.bottom - side.bottom) < 2 && top.bottom <= h, JSON.stringify([top, low, side]));
      ok(`outfit at ${w}: photos and choices share the width`, head.left - board.right < 80 && board.width > (Math.min(w, 1440) - 96) * 0.44, JSON.stringify([board, head])); if (w > 1279) ok(`outfit at ${w}: the button to add it all is on the first screen`, (await box(q, ".outfit-side .btn")).bottom <= h, JSON.stringify(await box(q, ".outfit-side .btn"))); ok(`outfit at ${w}: Shuffle stands clear of the words`, mix.top >= head.bottom - 1 && (await q.$eval(".outfit-head p", (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right; })) <= mix.left, JSON.stringify([say, mix])); await q.context().close();
    }
    for (const [w, h] of [[390, 780], [820, 1180]]) { const q = await open("/outfit", w, h); await q.waitForSelector(".shuffle"); const [board, low, mix] = await Promise.all([".board", ".reel-bottom", ".shuffle"].map((s) => box(q, s))); ok(`outfit at ${w}: Shuffle is in the free corner of the board`, mix.left >= low.right && mix.right <= board.right + 1 && mix.bottom <= board.bottom + 1, JSON.stringify([board, low, mix])); await q.context().close(); }

    /* Two small departments side by side keep to their own half, with their pictures on one line */
    for (const w of [1100, 1366, 1920]) { const q = await open("/categories", w, 800); const r = await q.$$eval(".cat-part.is-small", (x) => x.map((e) => { const h = e.querySelector("h2"), at = (n) => n.getBoundingClientRect(), d = document.createRange(); d.selectNodeContents(h); return [Math.round(at(e.querySelector(".cat-grid")).top), d.getBoundingClientRect().right <= at(e).right && at(e.querySelector(".head-row .link")).top < at(h).bottom]; })); ok(`categories at ${w}: small departments are level`, r.length < 2 || (r[0][0] === r[1][0] && r.every((x) => x[1])), JSON.stringify(r)); await q.context().close(); }

    /* Tracking and the account use the page on a computer */
    for (const at of ["/track", "/account"]) { const q = await laptop(at); await q.waitForSelector(".rows"); ok(`${at}: both halves of the page are used`, (await q.$$eval("main form, main .rows li", (x) => Math.max(...x.map((e) => e.getBoundingClientRect().right)))) > 1200); await q.context().close(); }

    /* A list shows its first pictures first, and fetches the third picture of a card only for someone who swipes */
    p = await open("/shop", 390, 780); await p.waitForFunction(() => document.querySelector(".card .photo-alt img")); eq("the first two pictures of a list do not wait", await p.$$eval(".product-grid .card", (x) => x.slice(0, 3).map((e) => e.querySelector(".card-pics img").loading === "lazy")), [false, false, true]);
    { const deep = products.find((x) => picturesOf({ ...x, sample: x.colours }, x.colours[0]).length > 2).id, card = `.card[data-id="${deep}"]`; await p.locator(card).scrollIntoViewIfNeeded(); const third = () => p.$eval(`${card} .photo-more`, (e) => Boolean(e.querySelector("img"))); ok("the third picture waits", !(await third())); await p.$eval(`${card} .card-pics`, (e) => e.scrollTo({ left: e.clientWidth, behavior: "instant" })); await p.waitForFunction((s) => document.querySelector(s), `${card} .photo-more img`); ok("until someone swipes", await third()); }
    await done(p);

    /* A colour that is sold out is crossed out, on the card and on the page of the piece, and the card opens in one that is not */
    { const some = products.find((x) => x.colours.length > 1 && totalStock(x) > 0 && x.colours.some((c) => Object.values(x.stock[c]).every((n) => !n))); const gone = some.colours.find((c) => Object.values(some.stock[c]).every((n) => !n));
      p = await open(`/shop?q=${encodeURIComponent(some.name)}`, 1280, 800); const dot = `.card[data-id="${some.id}"] [data-colour="${gone}"]`; await p.waitForSelector(dot); ok("card: the sold-out colour is crossed out, and says so", (await p.$eval(dot, (e) => e.classList.contains("is-out") && e.textContent.includes("sold out")))); ok("card: it opens in a colour there is", (await p.$eval(`.card[data-id="${some.id}"] .dots input:checked`, (e) => e.value)) !== gone); await done(p);
      p = await open(productPath(some.id), 1280, 800); ok("product: the same there", (await p.$$eval(".swatch.is-out", (x) => x.map((e) => e.textContent))).some((t) => t.includes(gone) && t.includes("sold out"))); await done(p); }
  }

  if (part("finds")) {
    const by = (id) => products.find((x) => x.id === id), same = (x, y) => departmentOf(x.category).name === departmentOf(y.category).name;
    const slugs = (p, s) => p.$$eval(`${s} .card`, (x) => x.map((e) => e.querySelector("a").getAttribute("href").split("?")[0].split("/").pop())), find = (s) => products.find((x) => x.slug === s);
    /* Search while the field is empty */
    p = await open("/"); await p.click("#q-desk"); const list = () => p.$$eval(".search-desk .suggest li", (x) => x.filter((e) => e.checkVisibility()).map((e) => (e.querySelector("span") ?? e).textContent)); const starts = await list(); eq("an empty search offers the categories", starts, ["Kurtas", "Sarees", "Lehengas", "Men", "Kids", "Accessories"]);
    await p.fill("#q-desk", "white  kurta"); await p.press("#q-desk", "Enter"); await p.waitForURL(/q=white/); await p.fill("#q-desk", "silk"); await p.press("#q-desk", "Enter"); await p.waitForURL(/q=silk/); await p.fill("#q-desk", "Silk"); await p.press("#q-desk", "Enter"); await p.waitForURL(/q=Silk/);
    await p.fill("#q-desk", ""); await p.click("#q-desk"); await p.waitForSelector(".search-desk .suggest button"); eq("and what was searched for before, newest first and each once", (await list()).slice(0, 3), ["Silk", "white kurta", "Forget these searches"]);
    await p.press("#q-desk", "ArrowDown"); await p.press("#q-desk", "ArrowDown"); eq("the keyboard reaches them", await p.$eval("#q-desk", (e) => document.getElementById(e.getAttribute("aria-activedescendant"))?.querySelector("span").textContent), "white kurta"); await p.press("#q-desk", "Enter"); await p.waitForURL(/q=white/);
    await p.click("#q-desk"); await p.waitForSelector(".search-desk .suggest button"); await p.click(".search-desk .suggest button"); await p.waitForTimeout(150); eq("they can be forgotten", [await p.evaluate(() => localStorage.getItem("searches")), await list()], ["[]", starts]); await done(p);

    /* Picked for this visitor */
    p = await open("/"); await p.waitForTimeout(400); ok("a new visitor is not told what they may like", !(await p.$("#picked"))); await go(p, productPath("p05")); await p.waitForFunction(() => (localStorage.getItem("recent") ?? "[]") !== "[]");
    const more = await slugs(p, "#more"), shown = await slugs(p, "main > section:not(#more)"); ok("more like this: the same department, in stock, not this one and nothing twice", more.length === 4 && more.every((s) => find(s) && find(s).id !== "p05" && same(find(s), by("p05")) && totalStock(find(s)) > 0) && new Set(more).size === 4 && !more.some((s) => shown.includes(s)), [more, shown]);
    ok("most of them the same kind", more.filter((s) => find(s).category === by("p05").category).length >= 3, more);
    await go(p, "/"); await p.waitForSelector("#picked .card"); const picked = await slugs(p, "#picked"); ok("then it goes by what was opened", picked.length === 4 && picked.every((s) => find(s).id !== "p05" && same(find(s), by("p05")) && totalStock(find(s)) > 0) && (await p.textContent("#picked .head-row p")).includes(by("p05").name), picked); await done(p);

    /* Product code: the one the office and the invoice use */
    p = await open(PAGES.product); const x = products[0], code = () => p.$eval("[data-sku]", (e) => e.textContent); ok("no code before there is a size", !(await p.$("[data-sku]"))); const size = p.locator(".details .sizes .size:not(:disabled)").first(); const name = (await size.textContent()).trim(); await size.click(); const pickedColour = await p.$eval(".details input[name=colour]:checked", (e) => e.value).catch(() => null) ?? x.colours[0];
    eq("the product code of this colour and size", await code(), "SAMPLE-" + skuOf({ productId: x.id, colour: pickedColour, size: name })); await done(p);

    /* About: only what the shop can show */
    p = await open("/"); await p.locator(".footer a[href='/about']").click(); await p.waitForURL(/about/); await p.waitForSelector(".info-text h1"); const told = await p.textContent(".info-text"); ok("about says what is not filled in yet", told.includes("Before the shop opens, this page will say who started")); eq("and names the real departments", await p.$$eval(".about-parts .link", (x) => x.length), new Set(products.map((x) => departmentOf(x.category).name)).size); eq("the footer has no links to accounts nobody gave", await p.$$eval(".foot-social a", (x) => x.length), 0); await done(p);
  }

  await b.close();
  console.log(`${PART || "all"}: ${pass} passed, ${fails.length} failed`);
  process.exit(fails.length ? 1 : 0);
})();
