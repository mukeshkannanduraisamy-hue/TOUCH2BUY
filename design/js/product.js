(function () {
  const S = window.STORE;
  const { html, mount, $, $$, icon, inr, off, total, byId, plural, slug, read, write, addToBag, photo, price, card, sizeButtons, lowStock, quickAdd, sizeText, heart, stickColumn } = window.UI;

  const asked = new URLSearchParams(location.search).get("id");
  const p = byId(asked || "p01");
  if (!p) {
    mount($("#product"), html`<div class="wrap empty"><h1>We can’t find that product</h1><p>The link may be old, or the product may have been removed.</p><a class="btn" href="product-list.html">See all clothing</a></div>`);
    return;
  }
  document.title = `${p.name} | ${S.brand}`;

  const drape = p.sizes["Free size"] !== undefined;
  const saree = p.cat === "Sarees";
  let colour = p.colours[0];
  let size = drape && total(p) ? "Free size" : null;

  const CARE = {
    Cotton: "Machine wash cold with similar colours. Dry in shade. Warm iron on the reverse.",
    Mulmul: "Hand wash cold. Dry in shade. Iron while slightly damp.",
    Linen: "Machine wash cold on gentle. Dry in shade. Hot iron while damp.",
    "Cotton blend": "Machine wash cold. Dry flat. Do not iron on the rib.",
    Viscose: "Hand wash cold. Do not wring. Cool iron.",
  };
  const care = CARE[p.fabric] || "Dry clean only. Store folded in the cotton bag provided, away from direct light.";
  const about = p.id === "p01"
    ? "A floor-skimming Anarkali cut from sixteen panels of 60s cotton, printed with a small buta and a wider border at the hem. Side pockets, back zip, and a 2.3 m dupatta in the same print."
    : `${p.name}. The full description, with cut, length and details, will come from your product sheet.`;

  const VIEWS = drape
    ? ["Full drape, front", "Full drape, back", "Pallu detail", "Border close-up", "Folded with blouse piece"]
    : ["Full length, front", "Full length, back", "Side view, walking", "Neckline and print close-up", "Hem and border detail"];
  const gallery = () => html`${VIEWS.map((v, i) => photo(`Photo ${i + 1}: ${v}`, `${p.name} in ${colour.toLowerCase()}. ${v}`))}`;

  const reviews = S.reviews[p.id];
  const n = reviews ? Object.values(reviews.counts).reduce((a, b) => a + b, 0) : 0;
  const avg = reviews ? (Object.entries(reviews.counts).reduce((a, [s, c]) => a + s * c, 0) / n).toFixed(1) : 0;
  const look = (p.id === "p01" ? ["p23", "p21", "p30"] : ["p21", "p29", "p17"].filter((id) => id !== p.id)).map(byId);

  mount($("#product"), html`
    <div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="product-list.html">Women</a></li><li><a href="product-list.html?category=${encodeURIComponent(p.cat)}">${p.cat}</a></li><li aria-current="page">${p.name}</li></ol></nav></div>
    <div class="wrap pdp">
      <div class="gallery-box">
        <div class="gallery" tabindex="0" role="region" aria-label="Product photos">${gallery()}</div>
        <p class="pos only-mobile"><span class="sr">Photo 1 of ${VIEWS.length}</span>${VIEWS.map((_, i) => html`<i class="${i ? "" : "is-on"}"></i>`)}</p>
      </div>
      <div class="details-col"><div class="details">
        <div class="title-row"><h1>${p.name}</h1>${heart(p)}</div>
        ${reviews ? html`<a class="rate" href="#reviews">${icon("star", "is-full")}${avg} from ${n} sample reviews</a>` : html`<p class="rate">No reviews yet</p>`}
        <div class="price-row">${price(p)}<p class="note">Inclusive of all taxes. Sample price.</p></div>

        <fieldset class="pick"><legend>Colour: <b data-colour>${colour}</b></legend>
          <div class="swatches">${p.colours.map((c) => html`<label class="swatch"><input type="radio" name="colour" value="${c}" ${c === colour ? html`checked` : ""}><span><i class="dot dot-${slug(c)}"></i>${c}</span></label>`)}</div></fieldset>

        <div class="pick" role="group" aria-labelledby="size-label">
          <div class="pick-row"><p id="size-label">Size${size && html`: <b>${size}</b>`}</p>${!drape && html`<button class="link" type="button" data-guide>${icon("ruler")}Size guide</button>`}</div>
          ${sizeButtons(p, size)}
          <div class="stock note" role="status">${lowStock(p)}</div>
          <p class="error" id="size-error" role="alert" hidden></p>
          <p class="note">${saree ? "Saree 5.5 m, with a 0.8 m unstitched blouse piece." : drape ? "2.3 m long, 0.9 m wide." : "The model is 173 cm (5 ft 8 in) tall and wears size S."}</p>
        </div>

        ${total(p) ? html`<button class="btn btn-full only-desktop-flex" type="button" data-add>Add to Bag</button>` : html`<p class="sold"><b>Sold out in every size.</b> Tap the heart to save it for later.</p>`}

        <form class="pin" id="pin" novalidate>
          <label for="pincode">Check delivery date</label>
          <div class="pin-row"><input id="pincode" name="pincode" inputmode="numeric" autocomplete="postal-code" maxlength="6" placeholder="6-digit pincode" aria-describedby="pin-result"><button class="btn btn-line" type="submit">Check</button></div>
          <div id="pin-result" role="status"></div>
        </form>

        <ul class="short">
          <li>${icon("rotate-ccw")}<span>Return or exchange within ${S.returnDays} days of delivery. <a class="link" href="#returns">Returns summary</a></span></li>
          <li>${icon("shield-check")}<span>Pay by UPI, card or net banking${p.price <= S.codLimit ? ", or with Cash on Delivery" : `. Cash on Delivery is for orders up to ${inr(S.codLimit)}`}.</span></li>
        </ul>
      </div></div>
    </div>

    <section class="wrap facts" aria-label="Product information">
      <div><h2>Description</h2><p>${about}</p></div>
      <div><h2>Fabric and care</h2><p>${p.id === "p01" ? "100% cotton, lined to the knee" : p.fabric}. ${care}</p></div>
      <div id="returns"><h2>Returns</h2><p>Unworn, with tags, within ${S.returnDays} days. We collect it from your address. Refunds go back to the way you paid; Cash on Delivery orders are refunded to your UPI ID. <a class="link" href="#" data-soon="returns policy">Full returns policy</a></p></div>
      <div><h2>Details</h2><dl><dt>Country of origin</dt><dd>India</dd><dt>Net quantity</dt><dd>${p.id === "p01" ? "1 kurta, 1 dupatta" : saree ? "1 saree with blouse piece" : / set|lehenga/i.test(p.name) ? "1 set" : "1 piece"}</dd><dt>Product code</dt><dd>SAMPLE-${p.id.toUpperCase()}</dd><dt>Made by</dt><dd>[Manufacturer name and address]</dd></dl></div>
    </section>

    <section class="wrap section revs" id="reviews">
      <div class="revs-sum"><h2>Reviews</h2>${reviews ? html`
        <p class="avg"><b>${avg}</b> out of 5<br><span>${n} sample reviews</span></p>
        <ul class="bars">${[5, 4, 3, 2, 1].map((s) => html`<li><span>${s}<span class="sr"> stars: </span></span><i data-w="${(reviews.counts[s] / n) * 100}"></i><span>${reviews.counts[s]}</span></li>`)}</ul>` : ""}</div>
      ${reviews ? html`<ul class="revs-list">${reviews.items.map((r) => html`<li>
          <div><p class="stars">${icon("star", "is-full")}<span class="sr">Rated </span>${r.stars} out of 5</p><p>${r.text}</p><p class="note">Sample customer, ${r.city}, ${r.date}. Bought size ${r.size}.</p></div>
          ${r.photo && photo("Customer photo", `Customer photo of the kurta in size ${r.size}`)}</li>`)}</ul>`
      : html`<p class="revs-none">No one has reviewed this yet. Only customers who bought it can leave a review.</p>`}
    </section>

    <section class="wrap section look"><div class="look-text"><h2>Complete the look</h2><p>${p.id === "p01" ? "The palazzo or the wide-leg trousers sit well under the Anarkali. Swap in the rust dupatta for contrast." : "Pieces that go with this one."}</p></div><div class="look-row">${look.map((x) => card(x))}</div></section>`);

  $$("[data-w]").forEach((b) => b.style.setProperty("--w", `${b.dataset.w}%`));

  /* Colour and size */
  $(".details").addEventListener("change", (e) => {
    if (e.target.name !== "colour") return;
    colour = e.target.value;
    $("[data-colour]").textContent = colour;
    mount($(".gallery"), gallery());
    watch();
  });
  const err = $("#size-error");
  function choose(s) {
    size = s;
    $$(".details .size").forEach((b) => b.setAttribute("aria-pressed", b.dataset.size === s));
    mount($("#size-label"), html`Size: <b>${s}</b>`);
    err.hidden = true;
    const left = p.sizes[s];
    $(".stock").textContent = left <= 2 ? `Only ${left} left in ${sizeText(s)}` : "";
  }
  $(".details .sizes").addEventListener("click", (e) => { const b = e.target.closest("[data-size]"); if (b) choose(b.dataset.size); });
  $("[data-add]")?.addEventListener("click", () => {
    if (size) return addToBag(p, size);
    mount(err, html`${icon("circle-alert")}Choose a size first`);
    err.hidden = false;
    $(".details .size:not(:disabled)").focus();
  });

  /* Mobile bar */
  const bar = document.createElement("div");
  bar.className = "bottom-bar buy only-mobile";
  mount(bar, html`${price(p)}<button class="btn" type="button" ${total(p) ? "" : html`disabled`}>${total(p) ? "Add to Bag" : "Sold out"}</button>`);
  document.body.append(bar);
  $("button", bar).addEventListener("click", (e) => size ? addToBag(p, size) : quickAdd(p, e.currentTarget));

  /* Gallery position dots */
  let eye;
  function watch() {
    eye?.disconnect();
    eye = new IntersectionObserver((es) => es.forEach((x) => {
      if (!x.isIntersecting) return;
      const i = [...$(".gallery").children].indexOf(x.target);
      $$(".pos i").forEach((d, k) => d.classList.toggle("is-on", k === i));
      $(".pos .sr").textContent = `Photo ${i + 1} of ${VIEWS.length}`;
    }), { root: $(".gallery"), threshold: 0.6 });
    [...$(".gallery").children].forEach((c) => eye.observe(c));
  }
  watch();

  stickColumn($(".details"));

  /* Pincode */
  const D = S.delivery;
  const DAY = 864e5;
  const part = (d, o) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...o }).format(d);
  function arrival(days) {
    let t = Date.now() + days * DAY;
    if (part(t, { weekday: "short" }) === "Sun") t += DAY;
    return `${part(t, { weekday: "short" })}, ${part(t, { day: "numeric" })} ${part(t, { month: "short" })}`;
  }
  function check(pin) {
    if (!/^[1-9]\d{5}$/.test(pin)) return html`<p class="error">${icon("circle-alert")}Enter a 6-digit pincode, such as 600001</p>`;
    write("mock-pin", pin);
    const place = D.places[pin.slice(0, 3)];
    const to = place ? `${place} ${pin}` : pin;
    if (D.notServed.some((x) => pin.startsWith(x))) return html`<p><b>Not delivered here yet</b><br>We do not reach ${to}. Try another pincode.</p>`;
    const cod = !D.noCod.includes(pin[0]) && p.price <= S.codLimit;
    return html`<p><b>Delivery by ${arrival(D.zones[pin[0]])}</b> to ${to}<br>${cod ? "Cash on Delivery available" : "Cash on Delivery not available for this order"}</p><p class="note">Sample delivery date</p>`;
  }
  const pinBox = $("#pincode");
  const run = () => {
    mount($("#pin-result"), check(pinBox.value.trim()));
    pinBox.setAttribute("aria-invalid", !!$("#pin-result .error"));
  };
  $("#pin").addEventListener("submit", (e) => { e.preventDefault(); run(); });
  pinBox.addEventListener("input", () => { pinBox.value = pinBox.value.replace(/\D/g, ""); });
  const saved = read("mock-pin", "");
  if (/^\d{6}$/.test(saved)) { pinBox.value = saved; run(); }
})();
