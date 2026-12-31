"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { store } from "@/lib/config";
import { rememberViewed } from "@/lib/device-store";
import { formatSku, inr, isFreeSize, leadColour, LOW_STOCK, sizeText, totalStock } from "@/lib/format";
import { pictureOf, picturesOf } from "@/lib/pictures";
import type { Product, ProductPhoto } from "@/lib/types";
import { useStickyColumn } from "@/lib/use-sticky-column";
import { Dot, Photo, Price } from "./bits";
import { Icon } from "./Icon";
import { PincodeCheck } from "./PincodeCheck";
import { QuickAdd } from "./QuickAdd";
import { Sheet } from "./Sheet";
import { SizeGuideButton } from "./SizeGuide";
import { LowStock, Sizes } from "./Sizes";
import { useStore } from "./StoreProvider";
import { WishButton } from "./WishButton";

const WORN = ["Full length, front", "Full length, back", "Side view", "Fabric detail"];
const DRAPED = ["Full drape, front", "Full drape, back", "Pallu detail", "Border close-up"];

export function ProductView({
  product: p,
  rating,
}: {
  product: Product;
  rating: { average: string; total: number } | null;
}) {
  const router = useRouter();
  const { addToBag } = useStore();
  const free = isFreeSize(p);
  const inStock = totalStock(p) > 0;
  const [colour, setColour] = useState(() => leadColour(p));
  const stock = p.stock[colour] ?? {};
  const [size, setSize] = useState<string | null>(() => {
    const entries = Object.entries(stock).filter(([, n]) => n > 0);
    return free && entries.length ? entries[0][0] : null;
  });
  const [qty, setQty] = useState(1);
  const [picked, setPicked] = useState(false);
  const [missing, setMissing] = useState(false);
  const stickRef = useStickyColumn();
  const buyColRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    rememberViewed(p.id);
  }, [p.id]);

  const left = size ? stock[size] ?? 0 : 0;
  const maxAllowed = size ? Math.max(1, Math.min(left, store.maxQty)) : 1;
  const colourLeft = Object.values(stock).some((n) => n > 0);
  const displaySize = size ?? Object.keys(stock)[0] ?? "OS";
  const sku = formatSku(p, colour, displaySize);

  const pickColour = (c: string) => {
    setColour(c);
    setQty(1);
    const nextStock = p.stock[c] ?? {};
    if (free) {
      setSize(Object.entries(nextStock).find(([, n]) => n > 0)?.[0] ?? null);
    } else if (size && !(nextStock[size] > 0)) {
      setSize(null);
    }
    setMissing(false);
  };

  const add = (goCheckout = false) => {
    if (!size) {
      setMissing(true);
      buyColRef.current?.querySelector<HTMLElement>(".sizes button:not(:disabled)")?.focus();
      return;
    }
    const ok = addToBag(p, colour, size, qty);
    if (ok && goCheckout) router.push("/checkout");
  };

  return (
    <>
      <div className="wrap pdp">
        <Gallery key={colour} product={p} colour={colour} />
        <div>
          <div ref={(node) => { buyColRef.current = node; stickRef(node); }} className="buy-col">
            {p.brand && <p className="card-brand">{p.brand}</p>}
            <div className="buy-head">
              <h1>{p.name}</h1>
              <WishButton id={p.id} name={p.name} className="wish-pdp" />
            </div>

            {rating ? (
              <a className="rate" href="#reviews">
                <Icon name="star" full />
                <span>{rating.average} from {rating.total} DEMO reviews</span>
              </a>
            ) : (
              <p className="rate">No reviews yet</p>
            )}

            <div className="price-row">
              <Price product={p} />
              <p className="note">Inclusive of all taxes · Demo price · SKU: <b>{sku}</b></p>
            </div>

            <fieldset className="pick">
              <legend>Colour: <b>{colour}</b></legend>
              <div className="swatches">
                {p.colours.map((c) => {
                  const photo = pictureOf(p, c);
                  return (
                    <label key={c} className={photo ? "swatch swatch-photo" : "swatch"}>
                      <input type="radio" name="colour" value={c} checked={c === colour} onChange={() => pickColour(c)} />
                      <span>
                        {photo && <Photo alt="" photo={{ ...photo, alt: "" }} sizes="68px" />}
                        <b>{!photo && <Dot colour={c} />}{c}</b>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="pick" role="group" aria-labelledby="size-label" aria-describedby={missing ? "size-error" : undefined}>
              <div className="pick-row">
                <span id="size-label">Size{size ? <>: <b>{size}</b></> : ""}</span>
                {!free && <SizeGuideButton icon />}
              </div>
              <Sizes
                stock={stock}
                chosen={size}
                onPick={(s) => {
                  setSize(s);
                  setQty(1);
                  setPicked(true);
                  setMissing(false);
                }}
              />
              <div className="stock note" role="status">
                {picked && size
                  ? (left <= LOW_STOCK ? <span className="only-left">Only {left} left in {sizeText(size)}</span> : `${left} in stock (${sku})`)
                  : <LowStock stock={stock} />}
              </div>
              {missing && <p className="error" id="size-error" role="alert"><Icon name="circle-alert" />Choose a size first</p>}
              {free && p.netQuantity && <p className="note" style={{ marginTop: 4 }}>{p.netQuantity}</p>}
            </div>

            {colourLeft ? (
              <div className="cta-row">
                <div className="qty-pick" role="group" aria-label="Quantity">
                  <button type="button" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty((n) => Math.max(1, n - 1))}>
                    <Icon name="minus" />
                  </button>
                  <span aria-live="polite">{qty}</span>
                  <button type="button" aria-label="Increase quantity" disabled={!size || qty >= maxAllowed} onClick={() => setQty((n) => Math.min(maxAllowed, n + 1))}>
                    <Icon name="plus" />
                  </button>
                </div>
                <button className="btn btn-add" type="button" data-add onClick={() => add(false)}>
                  Add to Bag
                </button>
                <button className="btn btn-dark" type="button" onClick={() => add(true)}>
                  Buy Now
                </button>
              </div>
            ) : (
              <p className="error" style={{ marginTop: 12 }}>
                <Icon name="circle-alert" />
                <span>
                  <b>Sold out in {inStock ? colour.toLowerCase() : "every size"}.</b>{" "}
                  {inStock ? "Choose another colour, or save to wishlist." : "Save to wishlist for later."}
                </span>
              </p>
            )}

            <PincodeCheck slug={p.slug} />

            <ul className="short">
              <li><Icon name="rotate-ccw" /><span>Return or exchange within {store.returnDays} days of delivery. <a className="link" href="#returns">Returns summary</a></span></li>
              <li><Icon name="shield-check" /><span>UPI, cards &amp; net banking{p.price <= store.codLimit ? ", or Cash on Delivery." : `. Cash on Delivery is available up to ${inr(store.codLimit)}.`}</span></li>
              {p.fit && <li><Icon name="ruler" /><span>Fit: {p.fit}</span></li>}
            </ul>
          </div>
        </div>
      </div>

      <div className="bottom-bar only-mobile">
        <Price product={p} />
        {!colourLeft ? (
          <button className="btn" type="button" disabled>Sold out</button>
        ) : size ? (
          <button className="btn" type="button" onClick={() => add(false)}>Add to Bag</button>
        ) : (
          <QuickAdd product={p} colour={colour} className="btn">Choose size</QuickAdd>
        )}
      </div>
    </>
  );
}

function Gallery({ product: p, colour }: { product: Product; colour: string }) {
  const row = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [zoomPhoto, setZoomPhoto] = useState<ProductPhoto | null>(null);
  const photos = picturesOf(p, colour);
  const shots = photos.length ? photos : (isFreeSize(p) ? DRAPED : WORN).map((view) => ({ view }));

  useEffect(() => {
    const root = row.current;
    if (!root) return;
    const eye = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setAt([...root.children].indexOf(e.target)); }),
      { root, threshold: 0.6 },
    );
    [...root.children].forEach((c) => eye.observe(c));
    return () => eye.disconnect();
  }, []);

  return (
    <div className="gallery-box">
      <div ref={row} className="gallery" tabIndex={0} role="region" aria-label="Product photos">
        {shots.map((s, i) =>
          "src" in s ? (
            <button
              key={s.src}
              type="button"
              style={{ display: "block", width: "100%", textAlign: "left" }}
              aria-label={`Zoom image: ${s.alt}`}
              onClick={() => setZoomPhoto(s)}
            >
              <Photo photo={s} alt={s.alt} eager={i === 0} sizes="(min-width: 1024px) 45vw, 100vw" />
            </button>
          ) : (
            <Photo key={s.view} label={`Photo ${i + 1}: ${s.view}`} alt={`${p.name} in ${colour.toLowerCase()}. ${s.view}`} />
          ),
        )}
      </div>
      <div className="only-desktop note" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <span>Click photo to zoom full-screen</span>
        <span>SKU root: {p.skuRoot ?? p.id.toUpperCase()}</span>
      </div>
      {shots.length > 1 && (
        <p className="pos only-mobile">
          <span className="sr">Photo {at + 1} of {shots.length}</span>
          {shots.map((_, i) => <i key={i} className={i === at ? "is-on" : undefined} />)}
        </p>
      )}
      {zoomPhoto && (
        <Sheet title={p.name} titleId="zoom-title" onClose={() => setZoomPhoto(null)}>
          <div style={{ position: "relative", aspectRatio: "3 / 4", width: "100%", background: "var(--soft)" }}>
            <Image src={zoomPhoto.src} alt={zoomPhoto.alt} fill sizes="(max-width: 720px) 100vw, 680px" style={{ objectFit: "contain" }} />
          </div>
          <p className="note" style={{ marginTop: 10 }}>{zoomPhoto.alt}</p>
        </Sheet>
      )}
    </div>
  );
}
