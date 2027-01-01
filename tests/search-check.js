/* What search engines and apps that share links are told. No browser needed.
   node tests/search-check.js http://localhost:3000            a shop of samples, closed to search engines
   node tests/search-check.js http://localhost:3000 open slug  built and started with SEARCH_ENGINES=yes SITE_URL=https://shop.example, with one real product at that address */
const [BASE, mode, slug] = [process.argv[2].replace(/\/$/, ""), process.argv[3] || "closed", process.argv[4]];
const open = mode === "open", HOME = open ? "https://shop.example" : null;
let pass = 0; const fails = [];
const ok = (name, cond, info = "") => { if (cond) pass++; else { fails.push(name); console.log("FAIL", name, info); } };
const eq = (name, a, b) => ok(name, JSON.stringify(a) === JSON.stringify(b), `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
const get = async (path, accept = "*/*") => { const r = await fetch(BASE + path, { headers: { accept, "user-agent": "facebookexternalhit/1.1" } }); return { status: r.status, head: r.headers, text: /image/.test(r.headers.get("content-type")) ? "" : await r.text(), size: Number(r.headers.get("content-length")) }; };
const un = (s) => s?.replaceAll("&amp;", "&").replaceAll("&#x27;", "'").replaceAll("&quot;", '"');
const meta = (html, name) => un(html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1]);
const canonical = (html) => un(html.match(/<link rel="canonical" href="([^"]*)"/)?.[1]);

(async () => {
  const SAMPLE = "/product/kanchipuram-silk-saree-with-zari-border";
  const home = await get("/"), sample = await get(SAMPLE), list = await get("/shop?category=sarees"), search = await get("/shop?q=silk"), many = await get("/shop?category=sarees&occasion=wedding");
  eq("pages answer", [home, sample, list, search, many].map((r) => r.status), [200, 200, 200, 200, 200]);

  /* Sharing */
  for (const [name, r] of [["home", home], ["a list", list], ["a product", sample]]) {
    const image = meta(r.text, "og:image");
    ok(`${name} has a title, a description and a large picture to share`, meta(r.text, "og:title") && meta(r.text, "og:description") && meta(r.text, "og:site_name") === "TOUCH2BUY" && meta(r.text, "twitter:card") === "summary_large_image" && image, JSON.stringify([meta(r.text, "og:title"), meta(r.text, "og:description"), image]));
    if (!image) continue;
    ok(`the picture of ${name} has a full address`, /^https?:\/\/[^/]+\//.test(image) && (!open || image.startsWith(`${HOME}/`)), image);
    const u = new URL(image), pic = await get(u.pathname + u.search);
    ok(`the picture of ${name} is a JPEG that is small enough to share`, pic.status === 200 && pic.head.get("content-type") === "image/jpeg" && !(pic.size > 300_000), [pic.status, pic.head.get("content-type"), pic.size].join(" "));
  }
  ok("a shared sample says that it is one", /^A sample product\./.test(meta(sample.text, "og:description")), meta(sample.text, "og:description"));

  /* The phone */
  const app = await get("/manifest.webmanifest"), m = JSON.parse(app.text), tokens = require("fs").readFileSync(require("path").join(__dirname, "../styles/tokens.css"), "utf8"), token = (n) => tokens.match(new RegExp(`--${n}:\\s*([^;]+);`))[1];
  eq("the app on a home screen has the shop's name and colours", [m.name, m.theme_color, m.background_color, meta(home.text, "theme-color")], ["TOUCH2BUY", token("ink"), token("white"), token("ink")]);
  for (const i of m.icons) eq(`icon ${i.sizes}`, (await get(i.src)).head.get("content-type"), "image/png");

  /* Pictures in a lighter form for browsers that know it */
  const src = encodeURIComponent("/images/products/p01-anarkali-kurta-ivory.webp");
  for (const [accept, type] of [["image/avif,image/webp,*/*", "image/avif"], ["image/webp,*/*", "image/webp"], ["*/*", "image/jpeg"]]) eq(`a picture for ${accept}`, (await get(`/_next/image?url=${src}&w=640&q=75`, accept)).head.get("content-type"), type);

  /* Search engines */
  const robots = await get("/robots.txt"), map = await get("/sitemap.xml"), urls = [...map.text.matchAll(/<loc>([^<]*)<\/loc>/g)].map((x) => un(x[1]));
  ok("private pages are off the map", ["/admin", "/account", "/checkout", "/order/", "/api/"].every((p) => robots.text.includes(`Disallow: ${p}\n`)) && !urls.some((u) => /\/(admin|account|bag|checkout|order|track|wishlist)/.test(u)), robots.text);
  ok("no sample is on the map", urls.length >= 10 && !urls.some((u) => u.includes(SAMPLE)), urls.join(" "));
  ok("the map is valid: every address is whole, and written once", new Set(urls).size === urls.length && urls.every((u) => URL.canParse(u)) && !/&(?!amp;)/.test(map.text), urls.join(" "));
  ok("a search, and several choices at once, are never listed", [search, many].every((r) => /noindex/.test(meta(r.text, "robots"))), [search, many].map((r) => meta(r.text, "robots")).join(" "));
  ok("one choice has one address", canonical(list.text)?.endsWith("/shop?category=sarees") && canonical((await get("/shop?category=sarees&sort=low")).text) === canonical(list.text), canonical(list.text));
  ok("a sample is never listed, and has no facts for search engines", /noindex/.test(meta(sample.text, "robots")) && !sample.text.includes("application/ld+json"));
  if (!open) {
    for (const [name, r] of [["home", home], ["list", list], ["product", sample]]) ok(`closed: ${name} asks to be left out, in the header and on the page`, r.head.get("x-robots-tag") === "noindex, nofollow" && /noindex/.test(meta(r.text, "robots")), r.head.get("x-robots-tag"));
    ok("closed: no map is offered", !robots.text.includes("Sitemap:"));
  } else {
    ok("open: nothing asks to be left out", [home, list].every((r) => !r.head.get("x-robots-tag") && !meta(r.text, "robots")), meta(home.text, "robots"));
    ok("open: the map is offered", robots.text.includes(`Sitemap: ${HOME}/sitemap.xml`), robots.text);
    const r = await get(`/product/${slug}`), facts = JSON.parse(r.text.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1] ?? "{}");
    ok("open: a real product is on the map and may be listed", urls.includes(`${HOME}/product/${slug}`) && !meta(r.text, "robots") && canonical(r.text) === `${HOME}/product/${slug}`, canonical(r.text));
    ok("open: its facts are those on the page", facts.name && r.text.includes(`₹${facts.offers.price.toLocaleString("en-IN")}`) && facts.offers.priceCurrency === "INR" && facts.offers.availability === "https://schema.org/InStock" && !facts.aggregateRating, JSON.stringify(facts));
  }
  console.log(`search ${mode}: ${pass} passed, ${fails.length} failed`); process.exit(fails.length ? 1 : 0);
})();
