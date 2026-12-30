/* Shared pieces: safe templating, header, footer, bottom bar, product card, size choice, bag and wishlist. */
(function () {
  const S = window.STORE;

  /* ---------- Templating: every value is escaped unless it is already html`` output ---------- */
  class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const put = (v) => Array.isArray(v) ? v.map(put).join("") : v instanceof Safe ? v.s : v === null || v === undefined || v === false ? "" : esc(v);
  const html = (parts, ...vals) => new Safe(parts.reduce((out, p, i) => out + p + (i < vals.length ? put(vals[i]) : ""), ""));
  const mount = (el, safe) => { el.innerHTML = safe.s; };
  /* Keep a side column in view. If it is taller than the screen, hold it by its bottom edge instead. */
  function stickColumn(el) {
    const set = () => el.style.setProperty("--stick", `${Math.min(104, innerHeight - el.offsetHeight - 24)}px`);
    new ResizeObserver(set).observe(el);
    addEventListener("resize", set);
  }
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const icon = (name, cls = "") => html`<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${new Safe(window.ICONS[name])}</svg>`;

  /* ---------- Formatting ---------- */
  const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
  const off = (p) => p.mrp ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  const total = (p) => Object.values(p.sizes).reduce((a, b) => a + b, 0);
  const byId = (id) => S.products.find((p) => p.id === id);
  const from = (list) => inr(Math.min(...list.map((p) => p.price)));
  const inCat = (c) => S.products.filter((p) => p.cat === c);
  const inOcc = (o) => S.products.filter((p) => p.occ.includes(o));
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const slug = (s) => s.toLowerCase().replace(/\s+/g, "-");

  /* ---------- Saved on this device only ---------- */
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: keep going */ } };
  const bag = () => read("mock-bag", []);
  const wish = () => read("mock-wish", []);
  const bagCount = () => bag().reduce((a, b) => a + b.qty, 0);

  function addToBag(p, size) {
    const items = bag();
    const line = items.find((i) => i.id === p.id && i.size === size);
    const have = line ? line.qty : 0;
    if (have >= p.sizes[size]) {
      toast(`You already have all ${have} we have in ${sizeText(size)}.`);
      return false;
    }
    if (line) line.qty += 1; else items.push({ id: p.id, size, qty: 1 });
    write("mock-bag", items);
    counts();
    toast(`Added to bag: ${p.name}, ${sizeText(size)}`);
    return true;
  }
  function toggleWish(id) {
    const w = wish();
    const on = !w.includes(id);
    write("mock-wish", on ? [...w, id] : w.filter((x) => x !== id));
    $$(`[data-wish="${id}"]`).forEach((b) => b.setAttribute("aria-pressed", on));
    counts();
    toast(on ? "Saved to wishlist" : "Removed from wishlist");
  }
  function counts() {
    $$("[data-count]").forEach((el) => {
      const n = el.dataset.count === "bag" ? bagCount() : wish().length;
      el.textContent = n || "";
      el.hidden = !n;
      const link = el.closest("[data-name]");
      link.setAttribute("aria-label", n ? `${link.dataset.name}, ${plural(n, "item", "items")}` : link.dataset.name);
    });
  }
  const sizeText = (s) => s === "Free size" ? "free size" : `size ${s}`;

  /* ---------- Pieces ---------- */
  const photo = (label, alt, cls = "") => html`<div class="photo ${cls}" role="img" aria-label="${alt}"><span>${label}</span></div>`;

  const price = (p) => p.mrp
    ? html`<p class="price"><span class="sr">Sale price </span><strong class="is-sale">${inr(p.price)}</strong> <span class="sr">MRP </span><s>${inr(p.mrp)}</s> <span>${off(p)}% off</span></p>`
    : html`<p class="price"><strong>${inr(p.price)}</strong></p>`;

  const dots = (p) => html`<p class="dots"><span class="sr">Colours: ${p.colours.join(", ")}</span>${p.colours.map((c) => html`<i class="dot dot-${slug(c)}" title="${c}"></i>`)}<span aria-hidden="true">${p.colours.length > 1 ? `${p.colours.length} colours` : p.colours[0]}</span></p>`;

  const heart = (p) => html`<button class="tap heart" type="button" data-wish="${p.id}" aria-pressed="${wish().includes(p.id)}" aria-label="Save ${p.name} to wishlist"><b>${icon("heart")}</b></button>`;

  const addButton = (p) => total(p) > 0 && html`<button class="tap quick" type="button" data-quick="${p.id}" aria-haspopup="dialog" aria-expanded="false" aria-label="Add ${p.name}, choose size"><b>${icon("plus")}Add</b></button>`;

  /* One label at most. "Only N left" is worked out from stock, never typed in. */
  const label = (p) => {
    const n = total(p);
    const text = n === 0 ? "Sold out" : n <= 2 ? `Only ${n} left` : p.isNew ? "New" : "";
    return text && html`<span class="flag">${text}</span>`;
  };

  const card = (p, opts = {}) => html`
    <article class="card ${opts.big ? "card-big" : ""}" data-id="${p.id}">
      <div class="card-media">
        ${photo("Photo: front", `${p.name} in ${p.colours[0].toLowerCase()}, front view`)}
        ${photo("Photo: back", `${p.name} in ${p.colours[0].toLowerCase()}, back view`, "photo-alt")}
        ${label(p)}
        ${heart(p)}
        ${!opts.big && addButton(p)}
      </div>
      <div class="card-text">
        <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
        ${price(p)}
        ${dots(p)}
        ${opts.big && html`
          <p class="card-sizes">In stock: ${Object.keys(p.sizes).filter((s) => p.sizes[s] > 0).join(", ")}</p>
          <button class="btn btn-line" type="button" data-quick="${p.id}" aria-haspopup="dialog" aria-expanded="false">Choose size</button>`}
      </div>
    </article>`;

  const sizeButtons = (p, chosen) => html`<div class="sizes">${Object.entries(p.sizes).map(([s, n]) => html`
    <button type="button" class="size" data-size="${s}" ${n === 0 ? new Safe("disabled") : ""} aria-pressed="${s === chosen}">${s}${n === 0 && html`<span class="sr"> sold out</span>`}</button>`)}</div>`;

  const lowStock = (p) => {
    const low = Object.entries(p.sizes).filter(([, n]) => n > 0 && n <= 2);
    return low.length ? html`<p class="note">${low.map(([s, n]) => s === "Free size" ? `Only ${n} left` : `${s}: only ${n} left`).join(", ")}</p>` : "";
  };

  /* ---------- Quick add: popover on desktop, bottom sheet on mobile ---------- */
  let pop = null;
  const desktop = window.matchMedia("(min-width: 1024px)");

  function closePop(refocus) {
    if (!pop) return;
    const { el, opener } = pop;
    pop = null;
    el.remove();
    opener.setAttribute("aria-expanded", "false");
    if (refocus) opener.focus();
  }
  function quickAdd(p, opener) {
    if (pop && pop.opener === opener) return closePop(true);
    closePop();
    const body = html`
      <div class="pick-head"><h2 id="pick-title">Choose a size</h2><button class="tap" type="button" data-close aria-label="Close">${icon("x")}</button></div>
      ${!desktop.matches && html`<div class="pick-item">${photo("Photo", p.name)}<div><p>${p.name}</p>${price(p)}</div></div>`}
      ${sizeButtons(p)}
      ${lowStock(p)}
      <button class="link" type="button" data-guide>Size guide</button>`;
    const pick = (e) => {
      const s = e.target.closest("[data-size]");
      if (s) { addToBag(p, s.dataset.size); return true; }
      return !!e.target.closest("[data-close]");
    };
    if (desktop.matches) {
      const el = document.createElement("div");
      el.className = "popover";
      el.setAttribute("role", "dialog");
      el.setAttribute("aria-labelledby", "pick-title");
      mount(el, body);
      el.addEventListener("click", (e) => { if (pick(e)) closePop(true); });
      (opener.closest(".card")?.querySelector(".card-media") || opener.closest(".row-item")).append(el);
      opener.setAttribute("aria-expanded", "true");
      pop = { el, opener };
      $(".size:not(:disabled)", el).focus();
    } else {
      const d = sheet(body, "pick-title");
      d.addEventListener("click", (e) => { if (pick(e)) d.close(); });
    }
  }

  /* ---------- Bottom sheets and dialogs use the native <dialog>: focus and Esc are handled by the browser ---------- */
  function sheet(body, titleId, cls = "sheet") {
    const d = document.createElement("dialog");
    d.className = cls;
    d.setAttribute("aria-labelledby", titleId);
    mount(d, body);
    document.body.append(d);
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    d.addEventListener("close", () => d.remove());
    d.showModal();
    return d;
  }

  const CHART = [["XS", 32, 26, 35], ["S", 34, 28, 37], ["M", 36, 30, 39], ["L", 38, 32, 41], ["XL", 40, 34, 43], ["XXL", 42, 36, 45]];
  function sizeGuide() {
    const table = (cm) => html`<table><caption class="sr">Body measurements in ${cm ? "centimetres" : "inches"}</caption><thead><tr><th scope="col">Size</th><th scope="col">Bust</th><th scope="col">Waist</th><th scope="col">Hip</th></tr></thead>
      <tbody>${CHART.map(([s, ...m]) => html`<tr><th scope="row">${s}</th>${m.map((n) => html`<td>${cm ? Math.round(n * 2.54) : n}</td>`)}</tr>`)}</tbody></table>`;
    const d = sheet(html`
      <div class="pick-head"><h2 id="guide-title">Size guide</h2><button class="tap" type="button" data-close aria-label="Close">${icon("x")}</button></div>
      <p>Body measurements, not garment measurements. If you are between sizes, take the larger one.</p>
      <div class="units" role="group" aria-label="Units"><button type="button" class="size" data-unit="in" aria-pressed="true">Inches</button><button type="button" class="size" data-unit="cm" aria-pressed="false">Centimetres</button></div>
      <div data-table>${table(false)}</div>
      <p class="note">Sample measurements. Bust: around the fullest part. Waist: at the narrowest point. Hip: around the widest part.</p>`, "guide-title", "sheet sheet-wide");
    d.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) return d.close();
      const u = e.target.closest("[data-unit]");
      if (!u) return;
      $$("[data-unit]", d).forEach((b) => b.setAttribute("aria-pressed", b === u));
      mount($("[data-table]", d), table(u.dataset.unit === "cm"));
    });
  }

  /* ---------- Toast ---------- */
  let timer;
  function toast(text) {
    const t = $("#toast");
    /* A modal dialog sits above the page, so show the message inside it while it is open. */
    ($("dialog[open]") || document.body).append(t);
    t.textContent = text;
    t.classList.add("is-on");
    clearTimeout(timer);
    timer = setTimeout(() => t.classList.remove("is-on"), 3500);
  }

  /* ---------- Page frame ---------- */
  const searchForm = (id) => html`<form class="search" role="search" action="product-list.html">
      <label class="sr" for="${id}">Search products</label>${icon("search")}
      <input id="${id}" name="q" type="search" placeholder="Search kurtas, sarees, linen" autocomplete="off" maxlength="60"></form>`;

  function frame() {
    const page = document.body.dataset.page;
    const home = page === "home";
    const tools = html`
      <a class="tap" href="#" data-soon="wishlist" data-name="Wishlist" aria-label="Wishlist">${icon("heart")}<em data-count="wish" hidden></em></a>
      <a class="tap" href="#" data-soon="bag" data-name="Bag" aria-label="Bag">${icon("shopping-bag")}<em data-count="bag" hidden></em></a>`;

    mount($("#top"), html`
      <a class="skip" href="#main">Skip to content</a>
      <p class="mock-note">Design mockup. Prices and reviews are sample data.</p>
      <div class="offer"><p>Free delivery on orders over ${inr(S.freeDeliveryOver)}</p><p class="offer-links"><a href="#" data-soon="order tracking">Track order</a><a href="#" data-soon="help">Help</a></p></div>`);

    const header = document.createElement("header");
    header.className = "header";
    mount(header, html`
      <div class="header-in">
        ${!home && html`<a class="tap only-mobile" data-back href="${page === "product" ? "product-list.html" : "index.html"}" aria-label="Back">${icon("chevron-left")}</a>`}
        <a class="logo" href="index.html">${S.brand}</a>
        <nav class="nav only-desktop" aria-label="Main">
          <a href="product-list.html?sort=new">New in</a>
          <a href="product-list.html?category=Kurtas">Kurtas</a>
          <a href="product-list.html?category=Sarees">Sarees</a>
          <a href="product-list.html?category=Dresses">Dresses</a>
          <a href="product-list.html?occasion=Wedding">Wedding</a>
          <a href="product-list.html?discount=10">Sale</a>
        </nav>
        <div class="only-desktop search-desk">${searchForm("q-desk")}</div>
        <div class="tools">
          ${!home && html`<button class="tap only-mobile" type="button" data-search aria-expanded="false" aria-controls="search-row" aria-label="Search">${icon("search")}</button>`}
          <a class="tap only-desktop" href="#" data-soon="account" aria-label="Account">${icon("user")}</a>
          ${tools}
        </div>
      </div>`);
    $("#top").after(header);

    const row = document.createElement("div");
    row.id = "search-row";
    row.className = "search-row only-mobile";
    row.hidden = !home;
    mount(row, searchForm("q-mob"));
    header[home ? "after" : "append"](row);

    mount($("#foot"), html`
      <div class="wrap foot-grid">
        <div class="foot-id">
          <p class="logo">${S.brand}</p>
          <address>
            [Registered business name]<br>[Street, area]<br>[City, state, pincode]<br>
            Phone: [+91 00000 00000]<br>Email: [help@yourbrand.example]
          </address>
          <p><b>Grievance officer</b><br>[Name], [grievance@yourbrand.example]<br>[Mon to Sat, 10 am to 6 pm]</p>
        </div>
        ${[
          ["Shop", ["Kurtas", "Sarees", "Dresses", "Trousers"].map((c) => [c, `product-list.html?category=${c}`])],
          ["Help", [["Track order", "order tracking"], ["Returns and exchanges", "returns"], ["Size guide", "guide"], ["Contact us", "contact"]]],
          ["Policies", [["Shipping", "shipping policy"], ["Returns", "returns policy"], ["Privacy", "privacy policy"], ["Terms", "terms"]]],
        ].map(([h, links]) => html`<nav aria-label="${h}"><h2>${h}</h2><ul>${links.map(([t, to]) => html`<li>${to.includes(".html")
          ? html`<a href="${to}">${t}</a>` : to === "guide" ? html`<a href="#" data-guide>${t}</a>` : html`<a href="#" data-soon="${to}">${t}</a>`}</li>`)}</ul></nav>`)}
      </div>
      <div class="wrap foot-end"><p>Text in [brackets] is a placeholder. © 2026 ${S.brand}</p><p>UPI, cards, net banking and Cash on Delivery</p></div>`);

    if (home) {
      const nav = document.createElement("nav");
      nav.className = "bottom-bar tabs only-mobile";
      nav.setAttribute("aria-label", "Bottom");
      mount(nav, html`
        <a href="index.html" aria-current="page">${icon("house")}Home</a>
        <a href="#categories">${icon("layout-grid")}Categories</a>
        <a href="#q-mob" data-focus-search>${icon("search")}Search</a>
        <a href="#" data-soon="wishlist">${icon("heart")}Wishlist</a>
        <a href="#" data-soon="account">${icon("user")}Account</a>`);
      document.body.append(nav);
    }

    const t = document.createElement("div");
    t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status");
    document.body.append(t);
    counts();
  }

  document.addEventListener("click", (e) => {
    const on = (sel) => e.target.closest(sel);
    let el;
    if ((el = on("[data-wish]"))) toggleWish(el.dataset.wish);
    else if ((el = on("[data-quick]"))) quickAdd(byId(el.dataset.quick), el);
    else if ((el = on("[data-guide]"))) { e.preventDefault(); closePop(); sizeGuide(); }
    else if ((el = on("[data-soon]"))) {
      e.preventDefault();
      const n = el.dataset.soon === "bag" ? bagCount() : el.dataset.soon === "wishlist" ? wish().length : 0;
      toast(`${n ? `${plural(n, "item", "items")} in your ${el.dataset.soon}. ` : ""}The ${el.dataset.soon} page is built in Phase 2.`);
    }
    else if ((el = on("[data-search]"))) {
      const row = $("#search-row");
      row.hidden = !row.hidden;
      el.setAttribute("aria-expanded", !row.hidden);
      if (!row.hidden) $("input", row).focus();
    }
    else if (on("[data-focus-search]")) { e.preventDefault(); window.scrollTo(0, 0); $("#q-mob").focus(); }
    else if ((el = on("[data-back]")) && document.referrer.startsWith(location.origin) && history.length > 1) { e.preventDefault(); history.back(); }
    else if (pop && !on(".popover")) closePop();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePop(true); });
  desktop.addEventListener("change", () => closePop());

  window.UI = { html, mount, $, $$, icon, inr, off, total, byId, from, inCat, inOcc, plural, slug, read, write, addToBag, photo, price, dots, heart, card, addButton, sizeButtons, lowStock, quickAdd, sheet, sizeGuide, toast, sizeText, desktop, stickColumn };
  frame();
})();
