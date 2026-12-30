(function () {
  const S = window.STORE;
  const { html, mount, $, $$, icon, off, total, plural, slug, card, sheet, desktop, stickColumn } = window.UI;
  const PAGE = 16;
  const uniq = (f) => [...new Set(S.products.map(f))].sort();

  const GROUPS = [
    { key: "category", name: "Category", open: true, opts: S.categories, hit: (p, v) => p.cat === v },
    { key: "size", name: "Size", open: true, opts: S.sizes, hit: (p, v) => p.sizes[v] > 0 },
    { key: "colour", name: "Colour", open: true, opts: S.colours, hit: (p, v) => p.colours.includes(v) },
    { key: "price", name: "Price", open: true, opts: S.prices.map((x) => x[0]), text: Object.fromEntries(S.prices), hit: (p, v) => { const [a, b] = v.split("-"); return p.price >= +a && (!b || p.price <= +b); } },
    { key: "fabric", name: "Fabric", opts: uniq((p) => p.fabric), hit: (p, v) => p.fabric === v },
    { key: "occasion", name: "Occasion", opts: S.occasions, hit: (p, v) => p.occ.includes(v) },
    { key: "discount", name: "Discount", radio: true, opts: S.discounts.map((x) => x[0]), text: Object.fromEntries(S.discounts), hit: (p, v) => off(p) >= +v },
  ];
  const SORTS = {
    best: ["Best sellers", (a, b) => (a.best || 99) - (b.best || 99)],
    new: ["New in", (a, b) => (a.isNew || 99) - (b.isNew || 99)],
    low: ["Price: low to high", (a, b) => a.price - b.price],
    high: ["Price: high to low", (a, b) => b.price - a.price],
    discount: ["Discount", (a, b) => off(b) - off(a)],
  };
  const textOf = (g, v) => g.text ? g.text[v] : v;

  /* State comes from the address, so a filtered list can be shared. Unknown values are ignored. */
  const url = new URLSearchParams(location.search);
  const state = { q: (url.get("q") || "").trim().slice(0, 60), sort: SORTS[url.get("sort")] ? url.get("sort") : "best", shown: PAGE };
  GROUPS.forEach((g) => { state[g.key] = url.getAll(g.key).filter((v) => v && g.opts.includes(v)); });

  const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
  const inSearch = (p) => { const t = [p.name, p.cat, p.fabric, ...p.colours, ...p.occ].join(" ").toLowerCase(); return words.every((w) => t.includes(w)); };
  const matches = (skip) => S.products.filter((p) => inSearch(p) && GROUPS.every((g) => g === skip || !state[g.key].length || state[g.key].some((v) => g.hit(p, v))));
  const active = () => GROUPS.flatMap((g) => state[g.key].map((v) => ({ g, v })));

  function title() {
    if (state.q) return `Results for “${state.q}”`;
    const one = (k) => state[k].length === 1 && active().length === 1;
    if (state.category.length === 1) return state.category[0];
    if (one("occasion")) return `${state.occasion[0]} wear`;
    if (one("discount")) return "On sale";
    return "Women’s clothing";
  }

  mount($("#list"), html`
    <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="product-list.html">Women</a></li><li aria-current="page"></li></ol></nav>
    <div class="list-head">
      <div><h1></h1><p class="count" role="status"></p></div>
      <label class="sort only-desktop">Sort by <select id="sort">${Object.entries(SORTS).map(([k, [t]]) => html`<option value="${k}">${t}</option>`)}</select></label>
    </div>
    <div class="list-body">
      <aside class="only-desktop" aria-label="Filters"><form id="filters">${GROUPS.map((g) => html`
        <details class="fgroup" ${g.open || state[g.key].length ? html`open` : ""}><summary>${g.name}${icon("chevron-down")}</summary>
          <fieldset class="opts opts-${g.key}"><legend class="sr">${g.name}</legend>${g.opts.map((v) => html`
            <label class="opt"><input type="${g.radio ? "radio" : "checkbox"}" name="${g.key}" value="${v}">${g.key === "colour" && html`<i class="dot dot-${slug(v)}"></i>`}<span>${textOf(g, v)}</span>${v && html`<small></small>`}</label>`)}</fieldset>
        </details>`)}</form></aside>
      <div>
        <div class="chips"></div>
        <div class="grid"></div>
        <div class="more"></div>
      </div>
    </div>`);

  const form = $("#filters");
  const home = form.parentElement;
  stickColumn(home);

  const bar = document.createElement("div");
  bar.className = "bottom-bar two only-mobile";
  mount(bar, html`<button type="button" data-open="sort">${icon("arrow-down-up")}Sort</button><button type="button" data-open="filter">${icon("sliders-horizontal")}<span>Filter</span></button>`);
  document.body.append(bar);

  function draw() {
    const found = matches().sort((a, b) => (total(a) === 0) - (total(b) === 0) || SORTS[state.sort][1](a, b));
    const chosen = active();
    const t = title();
    $("h1").textContent = t;
    $(".crumbs [aria-current]").textContent = t;
    document.title = `${t} | ${S.brand}`;
    $(".count").textContent = `${plural(found.length, "item", "items")}. Sample prices, inclusive of all taxes.`;

    mount($(".chips"), chosen.length ? html`${chosen.map(({ g, v }) => html`<button class="chip" type="button" data-key="${g.key}" data-value="${v}" aria-label="Remove filter: ${textOf(g, v)}">${textOf(g, v)}${icon("x")}</button>`)}<button class="link" type="button" data-clear>Clear all</button>` : html``);

    mount($(".grid"), found.length ? html`${found.slice(0, state.shown).map((p) => card(p))}` : html`
      <div class="empty"><h2>Nothing matches ${state.q ? "that search" : "these filters"}</h2><p>${state.q ? "Check the spelling, or search by fabric, colour or garment." : "Remove a filter, or clear them all to see everything."}</p>
      ${state.q && !chosen.length ? html`<a class="btn btn-line" href="product-list.html">See all clothing</a>` : html`<button class="btn btn-line" type="button" data-clear>Clear filters</button>`}</div>`);

    const seen = Math.min(state.shown, found.length);
    mount($(".more"), found.length ? html`<p>Showing ${seen} of ${plural(found.length, "item", "items")}</p>${seen < found.length && html`<button class="btn btn-line" type="button" data-more>Show ${Math.min(PAGE, found.length - seen)} more</button>`}` : html``);

    GROUPS.forEach((g) => {
      const pool = matches(g);
      $$(`[name="${g.key}"]`, form).forEach((i) => {
        i.checked = g.radio ? (state[g.key][0] || "") === i.value : state[g.key].includes(i.value);
        const n = pool.filter((p) => g.hit(p, i.value)).length;
        const s = $("small", i.parentElement);
        if (s) s.textContent = n;
        i.disabled = !n && !i.checked && i.value !== "";
      });
    });
    $("#sort").value = state.sort;
    $("[data-open=filter] span").textContent = chosen.length ? `Filter (${chosen.length})` : "Filter";
    const show = $("[data-show]");
    if (show) show.textContent = found.length ? `Show ${plural(found.length, "item", "items")}` : "No items match";

    const q = new URLSearchParams();
    if (state.q) q.set("q", state.q);
    chosen.forEach(({ g, v }) => q.append(g.key, v));
    if (state.sort !== "best") q.set("sort", state.sort);
    history.replaceState(null, "", q.size ? `?${q}` : location.pathname);
  }

  const clear = () => { GROUPS.forEach((g) => { state[g.key] = []; }); state.shown = PAGE; draw(); };

  form.addEventListener("change", (e) => {
    const g = GROUPS.find((x) => x.key === e.target.name);
    state[g.key] = $$(`[name="${g.key}"]:checked`, form).map((i) => i.value).filter(Boolean);
    state.shown = PAGE;
    draw();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; draw(); });

  $("#list").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (chip) {
      const { key, value } = chip.dataset;
      state[key] = state[key].filter((v) => v !== value);
      draw();
      ($(".chip") || $("h1")).focus();
    } else if (e.target.closest("[data-clear]")) { clear(); $("h1").focus(); }
    else if (e.target.closest("[data-more]")) {
      const first = state.shown;
      state.shown += PAGE;
      draw();
      $$(".grid h3 a")[first].focus();
    }
  });
  $("h1").tabIndex = -1;

  bar.addEventListener("click", (e) => {
    const b = e.target.closest("[data-open]");
    if (!b) return;
    if (b.dataset.open === "sort") {
      const d = sheet(html`<div class="pick-head"><h2 id="sort-title">Sort by</h2><button class="tap" type="button" data-close aria-label="Close">${icon("x")}</button></div>
        <fieldset class="opts"><legend class="sr">Sort by</legend>${Object.entries(SORTS).map(([k, [t]]) => html`<label class="opt"><input type="radio" name="msort" value="${k}" ${k === state.sort ? html`checked` : ""}><span>${t}</span></label>`)}</fieldset>`, "sort-title");
      d.addEventListener("change", (ev) => { state.sort = ev.target.value; draw(); d.close(); });
      d.addEventListener("click", (ev) => { if (ev.target.closest("[data-close]")) d.close(); });
      return;
    }
    const d = sheet(html`<div class="pick-head"><h2 id="filter-title">Filter</h2><button class="tap" type="button" data-close aria-label="Close filters">${icon("x")}</button></div>
      <div class="full-body"></div>
      <div class="full-foot"><button class="btn btn-line" type="button" data-clear>Clear</button><button class="btn" type="button" data-show data-close></button></div>`, "filter-title", "full");
    $(".full-body", d).append(form);
    d.addEventListener("click", (ev) => { if (ev.target.closest("[data-clear]")) clear(); else if (ev.target.closest("[data-close]")) d.close(); });
    d.addEventListener("close", () => home.append(form));
    desktop.addEventListener("change", () => d.open && d.close(), { once: true });
    draw();
  });

  draw();
})();
