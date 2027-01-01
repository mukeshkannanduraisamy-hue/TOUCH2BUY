/* Checks the Phase 1 mockups against the brief, using the sample data.
   Serve /design, then: node tests/design-check.js http://localhost:4173/
   Add "layout", "home", "list" or "product" to run one part. The parts do not depend on each other.
   For a site behind a login, set STORAGE_STATE to a saved Playwright session file (never commit that file). */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const BASE = process.argv[2] || "http://localhost:4173/";
const PART = process.argv[3];
const part = (n) => !PART || PART === n;
const DIR = path.join(__dirname, "..", "design");
const PAGES = { home: "index.html", list: "product-list.html", product: "product.html" };
let pass = 0; const fails = [];
const ok = (name, cond, info = "") => { if (cond) pass++; else { fails.push(name); console.log("FAIL", name, info); } };
const eq = (name, a, b) => ok(name, JSON.stringify(a) === JSON.stringify(b), `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);

(async () => {
  /* Colours are defined in tokens.css and nowhere else */
  const files = fs.readdirSync(DIR, { recursive: true }).map(String).filter((f) => /\.(css|js|html|svg|json)$/.test(f) && f !== "tokens.css");
  const colour = /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(|:\s*(white|black|red|gr[ae]y|green|blue)\b|gradient|box-shadow|backdrop-filter/i;
  const bad = files.flatMap((f) => fs.readFileSync(path.join(DIR, f), "utf8").split("\n").map((l, i) => [f, i + 1, l]).filter(([, , l]) => colour.test(l)));
  ok("no colours, gradients or shadows outside tokens.css", !bad.length, JSON.stringify(bad));

  const b = await chromium.launch();
  const open = async (file, w = 1440, h = 900, extra = {}) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800, isMobile: w < 800, storageState: process.env.STORAGE_STATE, ...extra });
    const p = await c.newPage();
    p.on("pageerror", (e) => ok(`no script error on ${file} at ${w}`, false, e.message));
    p.on("console", (m) => m.type() === "error" && ok(`no console error on ${file} at ${w}`, false, m.text()));
    p.on("requestfailed", (r) => ok(`request ${r.url()}`, false));
    const r = await p.goto(BASE + file);
    ok(`${file} loads`, r.status() === 200, r.status());
    await p.evaluate(() => document.fonts.ready);
    return p;
  };
  const done = (p) => p.context().close();

  if (part("layout")) for (const [name, file] of Object.entries(PAGES)) for (const w of [320, 390, 768, 1024, 1440, 1920]) {
    const p = await open(file, w);
    const r = await p.evaluate(() => {
      const seen = (e) => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return e.checkVisibility({ visibilityProperty: true }) && b.width > 1 && s.opacity !== "0"; };
      const rgb = (s) => s.match(/[\d.]+/g).map(Number);
      const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const back = (e) => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length < 4 || c[3] > 0) return c; } return [255, 255, 255]; };
      const all = [...document.querySelectorAll("body *")].filter(seen);
      const text = all.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && !e.closest("svg,script"));
      const low = text.filter((e) => !e.matches(":disabled") && !e.closest(":disabled") && !e.closest("html[data-stage]:not([data-solid]) .header")).map((e) => { const a = lum(rgb(getComputedStyle(e).color).slice(0, 3)), c = lum(back(e).slice(0, 3)); return [(Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05), e.textContent.trim().slice(0, 40)]; }).filter(([n]) => n < 4.5);
      const sale = lum(rgb("179 38 30"));
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        low, small: text.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 13).map((e) => e.textContent),
        red: text.filter((e) => getComputedStyle(e).color === "rgb(179, 38, 30)" && !e.classList.contains("is-sale")).length,
        noAlt: [...document.querySelectorAll("[role=img]")].filter((e) => !(e.getAttribute("aria-label") || "").trim() ).length,
        noName: all.filter((e) => e.matches("a,button,input,select") && !(e.getAttribute("aria-label") || e.textContent.trim() || e.labels?.length)).map((e) => e.outerHTML.slice(0, 80)),
        ratio: all.filter((e) => e.matches(".photo:not(.occ-photo .photo,.occ-thumb,.cloth-stage .photo,.panels .photo,.fabric .photo,.band .photo,.ways .photo,.strips .photo,.campaign .photo,.offers-photo,.family .photo,.season .photo,.info-photo,.info-pair .photo,.scene .photo)")).filter((e) => Math.abs(e.offsetWidth / e.offsetHeight - 0.75) > 0.012).length,
        ids: [...document.querySelectorAll("[id]")].map((e) => e.id).filter((x, i, a) => a.indexOf(x) !== i),
        h1: document.querySelectorAll("h1").length,
        bars: [...document.querySelectorAll(".bottom-bar")].filter(seen).length,
        fonts: ["kalnia", "Anek Latin", "rupee"].map((n) => [...document.fonts].some((f) => f.status === "loaded" && f.family.replace(/"/g, "") === n)),
        /* A target may be the element itself or its ::after (card links cover the whole card). Links inside sentences are exempt, as in WCAG 2.5.8. */
        touch: innerWidth < 800 ? all.filter((e) => e.matches("a,button,select,input:not([type=checkbox],[type=radio]),.opt,.swatch,summary") && !e.closest(".card h3, p, .short") && !e.matches(".logo,.skip")).map((e) => [e.closest(".flow, .panels") ? { width: e.offsetWidth, height: e.offsetHeight } : e.getBoundingClientRect(), e.textContent.trim() || e.getAttribute("aria-label")]).filter(([r]) => r.height < 44 || r.width < 44).map(([r, t]) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`) : [],
      };
    });
    const at = `${name} at ${w}: `;
    ok(at + "no sideways overflow", r.overflow <= 0, r.overflow);
    eq(at + "text contrast 4.5:1", r.low, []);
    eq(at + "text 13px or larger", r.small, []);
    eq(at + "red only on sale prices", r.red, 0);
    eq(at + "every photo described", r.noAlt, 0);
    eq(at + "every control named", r.noName, []);
    eq(at + "product photos are 3:4", r.ratio, 0);
    eq(at + "no repeated ids", r.ids, []);
    eq(at + "one h1", r.h1, 1);
    eq(at + "bottom bars", r.bars, w < 1024 ? 1 : 0);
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
  eq("Indian number format", await p.evaluate(() => UI.inr(124999)), "₹1,24,999");
  await p.click('[data-occ="Office"]');
  eq("occasion opens filtered list", await p.textContent("h1"), "Office wear");
  await done(p);
  p = await open(PAGES.home, 390, 844);
  ok("banner button clear of the bottom bar, mobile", await p.evaluate(() => document.querySelector(".banner .btn").getBoundingClientRect().bottom <= document.querySelector(".bottom-bar").getBoundingClientRect().top));
  eq("mobile tabs", await p.$$eval(".tabs a", (a) => a.map((x) => x.textContent.trim())), ["Home", "Categories", "Search", "Wishlist", "Account"]);
  await p.click("[data-focus-search]"); await p.keyboard.type("linen"); await p.keyboard.press("Enter"); await p.waitForURL(/q=linen/);
  ok("search finds linen", (await p.textContent(".count")).startsWith("5 items"), await p.textContent(".count"));
  await done(p);

  }

  /* List */
  if (part("list")) {
  p = await open(PAGES.list);
  eq("desktop shows 4 columns", await p.$eval(".grid", (g) => getComputedStyle(g).gridTemplateColumns.split(" ").length), 4);
  eq("filter groups", await p.$$eval(".fgroup summary", (s) => s.map((x) => x.textContent.trim())), ["Category", "Size", "Colour", "Price", "Fabric", "Occasion", "Discount"]);
  const flags = await p.evaluate(() => STORE.products.map((x) => { const d = document.createElement("div"); UI.mount(d, UI.card(x)); return [d.querySelectorAll(".flag").length, d.querySelector(".flag")?.textContent || "", UI.total(x)]; }));
  ok("at most one label per card", flags.every(([n]) => n <= 1));
  ok("'Only N left' always equals stock, and only at 1 or 2", flags.every(([, t, n]) => (/^Only/.test(t) ? t === `Only ${n} left` && n <= 2 : n > 2 || n === 0)));
  await p.check('[name=category][value=Kurtas]'); await p.check('[name=category][value=Sarees]'); await p.check('[name=colour][value=Teal]');
  const want = await p.evaluate(() => STORE.products.filter((x) => ["Kurtas", "Sarees"].includes(x.cat) && x.colours.includes("Teal")).map((x) => x.id).sort());
  eq("filters combine correctly", (await p.$$eval(".grid .card", (c) => c.map((x) => x.dataset.id))).sort(), want);
  eq("chips shown", await p.$$eval(".chip", (c) => c.map((x) => x.textContent.trim())), ["Kurtas", "Sarees", "Teal"]);
  await p.reload();
  eq("filters survive reload", await p.$$eval(".chip", (c) => c.length), 3);
  await p.click(".chip >> nth=2");
  ok("removing a chip widens the list", (await p.textContent(".count")).startsWith("13 items"), await p.textContent(".count"));
  await p.click("[data-clear]");
  await p.selectOption("#sort", "low"); await p.click("[data-more]");
  eq("show more loads all", await p.$$eval(".grid .card", (c) => c.length), 32);
  const prices = await p.$$eval(".grid .card strong", (s) => s.map((x) => +x.textContent.replace(/\D/g, "")));
  ok("price sort, sold out last", prices.slice(0, -1).every((v, i) => !i || prices[i - 1] <= v) && (await p.textContent(".grid .card:last-child .flag")) === "Sold out");
  ok("sold-out card has no quick add", !(await p.$('.card[data-id="p19"] [data-quick]')));
  await p.goto(BASE + PAGES.list);
  await p.click('[data-quick="p01"]');
  ok("quick add popover opens in the card", await p.isVisible('.card[data-id="p01"] .popover'));
  ok("popover fits inside the photo", await p.evaluate(() => document.querySelector(".popover").getBoundingClientRect().top >= document.querySelector('.card[data-id="p01"] .card-media').getBoundingClientRect().top));
  ok("sold-out size cannot be picked", await p.isDisabled('.popover [data-size="XL"]'));
  ok("sold out is announced", /sold out/.test(await p.textContent('.popover [data-size="XL"]')));
  await p.keyboard.press("Escape");
  ok("Esc closes and focus returns", !(await p.$(".popover")) && await p.evaluate(() => document.activeElement.dataset.quick === "p01"));
  await p.keyboard.press("Enter"); await p.keyboard.press("Tab"); await p.keyboard.press("Enter");
  eq("keyboard adds size S", await p.evaluate(() => UI.read("mock-bag")), [{ id: "p01", size: "S", qty: 1 }]);
  ok("still on the list", p.url().includes("product-list"));
  for (let i = 0; i < 2; i++) { await p.click('[data-quick="p01"]'); await p.click('.popover [data-size="S"]'); }
  eq("cannot add more than stock (2)", await p.textContent('[data-count="bag"]'), "2");
  await p.click('[data-wish="p02"]');
  eq("wishlist saved", await p.getAttribute('[data-wish="p02"]', "aria-pressed"), "true");
  await p.hover('.card[data-id="p05"]'); await p.waitForTimeout(300);
  eq("second photo on hover", await p.$eval('.card[data-id="p05"] .photo-alt', (e) => getComputedStyle(e).opacity), "1");
  await p.goto(BASE + PAGES.list + "?q=" + encodeURIComponent('<img src=x onerror="window.hacked=1">') + "&category=<b>x</b>");
  ok("search text cannot inject code", !(await p.evaluate(() => window.hacked)) && !(await p.$("main img")));
  ok("no results state", await p.isVisible(".empty"));
  await done(p);

  p = await open(PAGES.list, 390, 844);
  eq("mobile shows 2 columns", await p.$eval(".grid", (g) => getComputedStyle(g).gridTemplateColumns.split(" ").length), 2);
  ok("no hover photo on mobile", !(await p.isVisible(".photo-alt")));
  await p.tap('[data-quick="p03"]'); await p.waitForTimeout(300);
  ok("mobile quick add is a bottom sheet", await p.evaluate(() => { const r = document.querySelector("dialog.sheet[open]").getBoundingClientRect(); return Math.round(r.bottom) === innerHeight && r.width === innerWidth; }));
  await p.tap('dialog [data-size="M"]'); await p.waitForTimeout(100);
  eq("sheet adds to bag and closes", [await p.textContent('[data-count="bag"]'), await p.$$eval("dialog", (d) => d.length)], ["1", 0]);
  await p.tap("[data-open=filter]");
  ok("filter panel is full screen", await p.evaluate(() => { const r = document.querySelector("dialog.full").getBoundingClientRect(); return r.width === innerWidth && Math.round(r.height) === innerHeight; }));
  const small = await p.$$eval("dialog.full .opt, dialog.full button, dialog.full summary", (e) => e.map((x) => x.getBoundingClientRect()).map((r) => [Math.round(r.width), Math.round(r.height)]).filter(([w, h]) => h && (h < 44 || w < 44)));
  eq("filter touch areas", small, []);
  await p.tap('dialog [name=category][value=Dresses]');
  ok("panel title and buttons stay put while filters scroll", await p.evaluate(() => { const d = document.querySelector("dialog.full"); document.querySelector(".full-body").scrollTop = 400; d.scrollTop = 400; return d.scrollTop === 0 && d.querySelector("h2").getBoundingClientRect().top >= 0 && Math.round(d.querySelector(".full-foot").getBoundingClientRect().bottom) === innerHeight; }));
  eq("panel button counts items", await p.textContent("[data-show]"), "Show 4 items");
  await p.tap("dialog [data-clear]");
  eq("Clear resets the count", await p.textContent("[data-show]"), "Show 32 items");
  await p.tap('dialog [name=category][value=Dresses]'); await p.tap("[data-show]");
  eq("panel applies filters", [await p.textContent("h1"), (await p.textContent("[data-open=filter]")).trim()], ["Dresses", "Filter (1)"]);
  await p.tap("[data-open=sort]"); await p.tap("dialog input[value=high]");
  eq("mobile sort", (await p.textContent(".grid .card strong")), "₹2,199");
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
  eq("no low-stock text at 14", await p.textContent(".stock"), "");
  await p.click("[data-add]");
  eq("add to bag", await p.textContent('[data-count="bag"]'), "1");
  await p.click(".swatch >> nth=1");
  ok("colour change updates photos", (await p.getAttribute(".gallery .photo", "aria-label")).includes("in rust"));
  const pin = async (v) => { await p.fill("#pincode", v); await p.click("#pin button"); return (await p.textContent("#pin-result")).replace(/\s+/g, " ").trim(); };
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
  await p.goto(BASE + PAGES.product + "?id=p19");
  ok("sold-out product cannot be added", !(await p.$("[data-add]")) && (await p.textContent(".sold")).includes("Sold out"));
  await p.goto(BASE + PAGES.product + "?id=p32");
  ok("COD hidden above its limit", /Cash on Delivery is for orders up to ₹5,000/.test(await p.textContent(".short")));
  await p.goto(BASE + PAGES.product + "?id=nope");
  ok("unknown product is handled", (await p.textContent("h1")).includes("can’t find"));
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
  for (const f of Object.values(PAGES)) { await p.goto(BASE + f); hrefs.push(...await p.$$eval("a[href]", (a) => a.map((x) => [x.getAttribute("href"), x.dataset.soon, x.dataset.guide]))); }
  eq("no dead # links", hrefs.filter(([h, s, g]) => h === "#" && s === undefined && g === undefined), []);
  const local = [...new Set(hrefs.map(([h]) => h.split(/[?#]/)[0]).filter(Boolean))];
  for (const l of local) ok(`link ${l}`, await p.evaluate(async (u) => (await fetch(u)).status, BASE + l) === 200);
  await done(p);

  }

  await b.close();
  console.log(`${PART || "all"}: ${pass} passed, ${fails.length} failed`);
  process.exit(fails.length ? 1 : 0);
})();
