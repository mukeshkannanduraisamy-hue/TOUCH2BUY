"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, ViewTransition } from "react";
import { store } from "@/lib/config";
import { departmentOf } from "@/lib/departments";
import { useMySize } from "@/lib/device-store";
import { inr, isFreeSize, leadColour, LOW_STOCK, productHref, reviewCount, sizeText, slugify, totalStock } from "@/lib/format";
import { isDrawing, isMade, isStock, picturesOf } from "@/lib/pictures";
import { skuOf } from "@/lib/stock-code";
import type { Product } from "@/lib/types";
import { stickyColumn } from "@/lib/sticky-column";
import { Photo, Price } from "./bits";
import { FabricBand } from "./FabricBand";
import { Icon } from "./Icon";
import { PhotoViewer } from "./PhotoViewer";
import { PincodeCheck } from "./PincodeCheck";
import { Qty } from "./Qty";
import { QuickAdd } from "./QuickAdd";
import { SizeGuideButton } from "./SizeGuide";
import { LowStock, Sizes } from "./Sizes";
import { useStore } from "./StoreProvider";
import { Swatches } from "./Swatches";
import { WishButton } from "./WishButton";

/* What "free size" means for each kind of piece. */
const MEASURES: Record<string, string> = { Sarees: "Saree 5.5 m, with a 0.8 m unstitched blouse piece.", Dupattas: "2.3 m long, 0.9 m wide." };
const WORN = ["Full length, front", "Full length, back", "Side view, walking", "Neckline and print close-up", "Hem and border detail"];
const DRAPED = ["Full drape, front", "Full drape, back", "Pallu detail", "Border close-up", "Folded with blouse piece"];

/** `children` is what there is to read about the piece. It comes before the cloth, which follows the chosen colour. */
export function ProductView({ product: p, rating, care, cloth, children }: { product: Product; rating: Product["rating"] | null; care: string; cloth: boolean; children: React.ReactNode }) {
  const router = useRouter();
  const { addToBag, ensureInBag } = useStore();
  const [qty, setQty] = useState(1);
  const free = isFreeSize(p);
  const inStock = totalStock(p) > 0;
  const [colour, setColour] = useState(() => leadColour(p));
  const stock = p.stock[colour];
  const [size, setSize] = useState<string | null>(free && inStock ? Object.keys(stock)[0] : null);
  const [picked, setPicked] = useState(false);
  const [missing, setMissing] = useState(false);
  const mine = useMySize(p.category);
  const left = size ? stock[size] : 0;
  const most = Math.min(size ? left : store.maxQty, store.maxQty);
  const amount = Math.max(1, Math.min(qty, most));
  const details = useRef<HTMLDivElement>(null);

  const buy = (c: string, s: string) => { if (ensureInBag({ product: p, colour: c, size: s, qty: amount })) router.push("/checkout"); };
  const act = (now?: boolean) => {
    if (size) return now ? buy(colour, size) : void addToBag(p, colour, size, amount, document.querySelector(".gallery"));
    setMissing(true);
    details.current?.querySelector<HTMLElement>(".size:not(:disabled)")?.focus();
  };
  const colourLeft = Object.values(stock).some((n) => n > 0);
  /* Keep the chosen size if the new colour has it. A piece in one size has nothing to choose. */
  const pickColour = (c: string) => { setColour(c); const [only] = Object.keys(p.stock[c]); setSize((s) => (free ? (p.stock[c][only] ? only : null) : s && p.stock[c][s] ? s : null)); };
  /* The address follows the colour, so a shared or saved link opens in the same one. */
  const choose = (c: string) => { pickColour(c); history.replaceState(null, "", productHref(p, c) + location.hash); };

  return (
    <>
      <Suspense fallback={null}><ColourFromAddress colours={p.colours} now={colour} onFound={pickColour} /></Suspense>
      <div className="wrap pdp">
        <Gallery key={colour} product={p} colour={colour} />
        <div ref={details} className="details-col"><div ref={stickyColumn} className="details">
          <div className="title-row"><h1>{p.name}</h1><WishButton id={p.id} name={p.name} /></div>
          {rating ? <a className="rate" href="#reviews"><Icon name="star" full />{rating.average} from {reviewCount(rating)}</a> : <p className="rate">No reviews yet</p>}
          <div className="price-row"><Price product={p} /><p className="note">Inclusive of all taxes.{p.drawn && " Sample price."}</p></div>

          <div className="pick"><p className="pick-label">Colour: <b>{colour}</b></p><Swatches product={p} colour={colour} onPick={choose} /></div>

          <div className="pick" role="group" aria-labelledby="size-label" aria-describedby={missing ? "size-error" : undefined}>
            <div className="pick-row"><p id="size-label">Size{size && <>: <b>{size}</b></>}</p>{!free && <SizeGuideButton icon departments={[departmentOf(p.category)?.name ?? ""]} />}</div>
            <Sizes stock={stock} mine={mine} chosen={size} onPick={(s) => { setSize(s); setPicked(true); setMissing(false); }} />
            <div className="stock note" role="status">{picked && size ? left <= LOW_STOCK && `Only ${left} left in ${sizeText(size)}` : <LowStock stock={stock} />}</div>
            {!free && mine && <p className="note mine">Your size is {mine}, from the size guide.{stock[mine] === 0 && ` It is sold out in ${colour.toLowerCase()}.`}</p>}
            {missing && <p className="error" id="size-error" role="alert"><Icon name="circle-alert" />Choose a size first</p>}
            {size && <p className="note">Product code <span data-sku>{p.drawn && "SAMPLE-"}{skuOf({ productId: p.id, colour, size })}</span></p>}
            {free && MEASURES[p.category] && <p className="note">{MEASURES[p.category]}</p>}
          </div>

          {colourLeft ? <div className="buy-row"><Qty value={amount} most={most} label={p.name} onChange={setQty} /><button className="btn only-desktop-flex" type="button" data-add onClick={() => act()}>Add to Bag</button><button className="btn btn-line only-desktop-flex" type="button" data-buy onClick={() => act(true)}>Buy now</button></div> : <p className="sold"><b>Sold out in {inStock ? colour.toLowerCase() : "every size"}.</b> {inStock ? "Choose another colour, or tap" : "Tap"} the heart to save it for later.</p>}

          <PincodeCheck slug={p.slug} />

          <ul className="short">
            <li><Icon name="rotate-ccw" /><span>Return or exchange within {store.returnDays} days of delivery. <a className="link" href="#returns">Returns summary</a></span></li>
            <li><Icon name="shield-check" /><span>Pay by UPI, card or net banking{p.price <= store.codLimit ? ", or with Cash on Delivery." : `. Cash on Delivery is for orders up to ${inr(store.codLimit)}.`}</span></li>
          </ul>
        </div></div>
      </div>

      {children}
      <FabricBand product={p} colour={colour} care={care} cloth={cloth} />

      <div className="bottom-bar buy only-mobile">
        {!colourLeft ? <><Price product={p} /><button className="btn" type="button" disabled>Sold out</button></>
          : size ? <><button className="btn btn-line" type="button" onClick={() => act(true)}>Buy now</button><button className="btn" type="button" onClick={() => act()}>Add to Bag</button></>
          : <><QuickAdd product={p} colour={colour} className="btn btn-line" does="Buy" onChoose={buy}>Buy now</QuickAdd><QuickAdd product={p} colour={colour} className="btn" onChoose={(c, s) => { if (c !== colour) choose(c); setSize(s); setPicked(true); setMissing(false); addToBag(p, c, s, amount, document.querySelector(".gallery")); }}>Add to Bag</QuickAdd></>}
      </div>
    </>
  );
}

/** Opens the page in the colour named in its address, such as ?colour=rust. */
function ColourFromAddress({ colours, now, onFound }: { colours: string[]; now: string; onFound: (colour: string) => void }) {
  const wanted = useSearchParams().get("colour");
  const found = colours.find((c) => slugify(c) === wanted);
  /* Only a new address counts. Choosing another colour on the page must not be undone by the old one. */
  const act = useRef<(colour: string) => void>(undefined);
  useEffect(() => { act.current = (c) => { if (c !== now) onFound(c); }; });
  useEffect(() => { if (found) act.current?.(found); }, [found]);
  return null;
}

/* The mouse over a photo looks at it from nearer, at the place it points to. A click opens it over the whole screen. */
const lens = (e: React.PointerEvent<HTMLElement>) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--at", `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); };

function Gallery({ product: p, colour }: { product: Product; colour: string }) {
  const row = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const photos = picturesOf(p, colour);
  const shots = photos.length ? photos : (isFreeSize(p) ? DRAPED : WORN).map((view) => ({ view }));
  useEffect(() => {
    const root = row.current!;
    const eye = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) setAt([...root.children].indexOf(e.target)); }), { root, threshold: 0.6 });
    [...root.children].forEach((c) => eye.observe(c));
    return () => eye.disconnect();
  }, []);
  return (
    <div className="gallery-box">
      <div ref={row} className="gallery" tabIndex={0} role="region" aria-label="Product photos">
        {shots.map((s, i) => "src" in s
          ? <button key={s.src} type="button" className="shot" data-shot={i} aria-label={`Open photo ${i + 1} full screen`} onClick={() => setOpen(i)} onPointerMove={lens}>{i === 0
            /* The photo of the card grows into this one. */
            ? <ViewTransition name={`photo-${p.id}`} share="morph" default="none"><Photo photo={s} alt={s.alt} eager sizes="(min-width: 1024px) 50vw, 100vw" /></ViewTransition>
            : <Photo photo={s} alt={s.alt} sizes="(min-width: 1024px) 50vw, 100vw" />}</button>
          : <Photo key={s.view} label={`Photo ${i + 1}: ${s.view}`} alt={`${p.name} in ${colour.toLowerCase()}. ${s.view}`} />)}
      </div>
      <p className="pos only-mobile"><span className="sr">Photo {at + 1} of {shots.length}</span>{shots.map((_, i) => <i key={i} className={i === at ? "is-on" : undefined} />)}</p>
      {open !== null && <PhotoViewer photos={photos} start={open} name={p.name} onClose={() => setOpen(null)} />}
      {isStock(photos[0]) ? <p className="note drawn">Sample stock photo (representative only). Photos of the real product will take their place.</p>
        : isMade(photos[0]) ? <p className="note drawn">Sample pictures made with AI. Photos of the real product will take their place.</p>
        : isDrawing(photos[0]) && <p className="note drawn">Sample drawings. Product photos will take their place.</p>}
    </div>
  );
}
