(function () {
  const S = window.STORE;
  const { html, mount, $, $$, icon, inr, byId, from, inCat, inOcc, plural, photo, price, card, addButton } = window.UI;
  const list = (k, v) => `product-list.html?${k}=${encodeURIComponent(v)}`;

  mount($("#banner"), html`
    ${photo("Banner photo: silk saree in a courtyard, model on the right", "Model in a maroon Kanchipuram silk saree standing in a sunlit courtyard", "photo-banner")}
    <div class="wrap"><div class="banner-text">
      <h1>Sarees for Pongal and Sankranti</h1>
      <p>Kanchipuram silk, Chettinad checks and Mangalagiri cotton, from ${from(inCat("Sarees"))}.</p>
      <a class="btn" href="${list("category", "Sarees")}">Shop sarees</a>
    </div></div>`);

  mount($("#categories"), html`
    <h2>Shop by category</h2>
    <ul class="tiles">${["Kurtas", "Sarees", "Lehengas", "Dresses", "Tops", "Trousers"].map((c) => html`
      <li><a href="${list("category", c)}">${photo("Photo", `${c}: one styled piece from the range`)}<b>${c}</b><span>From ${from(inCat(c))}</span></a></li>`)}</ul>`);

  const fresh = S.products.filter((p) => p.isNew).sort((a, b) => a.isNew - b.isNew);
  mount($("#arrivals"), html`
    <div class="arrivals-head">
      <h2>New arrivals</h2>
      <p>${fresh.length} pieces added in December, mostly cotton and linen.</p>
      <a class="link" href="product-list.html?sort=new">See all new in</a>
      <div class="arrows only-desktop"><button class="tap" type="button" data-move="-1" aria-label="Previous products" disabled>${icon("chevron-left")}</button><button class="tap" type="button" data-move="1" aria-label="Next products">${icon("chevron-right")}</button></div>
    </div>
    <div class="rail" tabindex="0" role="region" aria-label="New arrivals, scroll sideways">${fresh.map((p) => card(p))}</div>`);
  const rail = $(".rail");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  $$("[data-move]").forEach((b) => b.addEventListener("click", () => rail.scrollBy({ left: b.dataset.move * (rail.firstElementChild.offsetWidth + 24) * 2, behavior: calm.matches ? "auto" : "smooth" })));
  const ends = () => {
    $('[data-move="-1"]').disabled = rail.scrollLeft < 8;
    $('[data-move="1"]').disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
  };
  rail.addEventListener("scroll", ends, { passive: true });

  const looks = { Wedding: "Raw silk lehenga with organza dupatta", Festive: "Anarkali kurta with block-print dupatta", Office: "Linen shirt dress with belt", Casual: "Mulmul A-line kurta", Party: "Sequinned georgette saree" };
  mount($("#occasions"), html`
    <h2>Shop by occasion</h2>
    <ul class="occ-list">${S.occasions.map((o) => html`
      <li><a href="${list("occasion", o)}" data-occ="${o}">${photo("", `${looks[o]}, styled for ${o.toLowerCase()} wear`, "occ-thumb")}<b>${o}</b><span>${plural(inOcc(o).length, "style", "styles")} from ${from(inOcc(o))}</span></a></li>`)}</ul>
    <div class="occ-photo" aria-hidden="true"></div>`);
  const showLook = (o) => {
    mount($(".occ-photo"), photo(`Photo: ${looks[o]}`, looks[o]));
    $$("[data-occ]").forEach((a) => a.classList.toggle("is-on", a.dataset.occ === o));
  };
  ["pointerover", "focusin"].forEach((ev) => $(".occ-list").addEventListener(ev, (e) => { const a = e.target.closest("[data-occ]"); if (a) showLook(a.dataset.occ); }));
  showLook("Wedding");

  const prints = S.products.filter((p) => /block-print/i.test(p.name));
  mount($("#featured"), html`
    ${photo("Styled photo: three block-print pieces worn together, natural light", "Model wearing the indigo block-print co-ord set with a rust dupatta, seated on stone steps", "photo-feature")}
    <div class="featured-text">
      <h2>The block-print edit</h2>
      <p>Washed cotton, mostly in indigo and rust. The dupatta comes in both, to go with the kurta or the wrap dress.</p>
      <ul>${["p25", "p30", "p15"].map((id) => byId(id)).map((p) => html`<li class="row-item"><a href="product.html?id=${p.id}">${photo("", `${p.name} in ${p.colours[0].toLowerCase()}`)}<span>${p.name}${price(p)}</span></a>${addButton(p)}</li>`)}</ul>
      <a class="btn btn-line" href="${list("q", "block-print")}">See all ${prints.length} pieces</a>
    </div>`);

  const best = S.products.filter((p) => p.best).sort((a, b) => a.best - b.best);
  mount($("#best"), html`
    <div class="head-row"><h2>Best sellers</h2><a class="link" href="product-list.html">See all clothing</a></div>
    <div class="best-grid">${card(best[0], { big: true })}${best.slice(1).map((p) => card(p))}</div>`);

  mount($("#reviews"), html`
    <div class="head-row"><h2>Customer photos and reviews</h2><p class="sample">Sample reviews</p></div>
    <div class="rev-grid">${S.homeReviews.map((r) => ({ ...r, p: byId(r.product) })).map((r) => html`
      <figure class="rev">
        ${photo("Customer photo", `Customer photo of the ${r.p.name}`)}
        <div><p class="stars">${icon("star", "is-full")}<span class="sr">Rated </span>${r.stars} out of 5</p>
        <blockquote>${r.text}</blockquote>
        <figcaption>Sample customer, ${r.city}. Bought ${r.size === "Free size" ? "free size" : `size ${r.size}`}.<br><a class="link" href="product.html?id=${r.product}">${r.p.name}</a></figcaption></div>
      </figure>`)}</div>`);

  mount($("#trust"), html`<ul class="trust">${[
    ["rotate-ccw", "Easy returns", `${S.returnDays} days to return or exchange, picked up from your door.`],
    ["shield-check", "Secure payment", "UPI, cards and net banking through Razorpay."],
    ["banknote", "Cash on Delivery", `On orders up to ${inr(S.codLimit)}, in most pincodes.`],
    ["truck", "Clear delivery dates", "Enter your pincode on any product to see the date."],
  ].map(([i, t, d]) => html`<li>${icon(i)}<div><h3>${t}</h3><p>${d}</p></div></li>`)}</ul>`);
})();
