"use client";

import { useEffect, useRef, useState } from "react";
import { store } from "@/lib/config";
import { inr, isFreeSize, leadColour, LOW_STOCK, sizeText, totalStock } from "@/lib/format";
import { pictureOf, picturesOf } from "@/lib/pictures";
import type { Product } from "@/lib/types";
import { useStickyColumn } from "@/lib/use-sticky-column";
import { Dot, Photo, Price } from "./bits";
import { Icon } from "./Icon";
import { PincodeCheck } from "./PincodeCheck";
import { QuickAdd } from "./QuickAdd";
import { SizeGuideButton } from "./SizeGuide";
import { LowStock, Sizes } from "./Sizes";
import { useStore } from "./StoreProvider";
import { WishButton } from "./WishButton";

const WORN = ["Full length, front", "Full length, back", "Side view, walking", "Neckline and print close-up", "Hem and border detail"];
const DRAPED = ["Full drape, front", "Full drape, back", "Pallu detail", "Border close-up", "Folded with blouse piece"];

export function ProductView({ product: p, rating }: { product: Product; rating: { average: string; total: number } | null }) {
  const { addToBag } = useStore();
  const free = isFreeSize(p);
  const inStock = totalStock(p) > 0;
  const [colour, setColour] = useState(() => leadColour(p));
  const stock = p.stock[colour];
  const [size, setSize] = useState<string | null>(free && inStock ? Object.keys(stock)[0] : null);
  const [picked, setPicked] = useState(false);
  const [missing, setMissing] = useState(false);
  const details = useRef<HTMLDivElement>(null);
  useStickyColumn(details);

  const add = () => {
    if (size) return addToBag(p, colour, size);
    setMissing(true);
    details.current?.querySelector<HTMLElement>(".size:not(:disabled)")?.focus();
  };
  const left = size ? stock[size] : 0;
  const colourLeft = Object.values(stock).some((n) => n > 0);
  /* Keep the chosen size if the new colour has it. */
  const pickColour = (c: string) => { setColour(c); if (size && !p.stock[c][size]) setSize(free && Object.values(p.stock[c])[0] ? size : null); };

  return (
    <>
      <div className="wrap pdp">
        <Gallery key={colour} product={p} colour={colour} />
        <div className="details-col"><div ref={details} className="details">
          <div className="title-row"><h1>{p.name}</h1><WishButton id={p.id} name={p.name} /></div>
          {rating ? <a className="rate" href="#reviews"><Icon name="star" full />{rating.average} from {rating.total} sample reviews</a> : <p className="rate">No reviews yet</p>}
          <div className="price-row"><Price product={p} /><p className="note">Inclusive of all taxes. Sample price.</p></div>

          <fieldset className="pick"><legend>Colour: <b>{colour}</b></legend>
            <div className="swatches">{p.colours.map((c) => { const photo = pictureOf(p, c); return <label key={c} className={photo ? "swatch swatch-photo" : "swatch"}><input type="radio" name="colour" value={c} checked={c === colour} onChange={() => pickColour(c)} /><span>{photo && <Photo alt="" photo={{ ...photo, alt: "" }} sizes="72px" />}<b>{!photo && <Dot colour={c} />}{c}</b></span></label>; })}</div>
          </fieldset>

          <div className="pick" role="group" aria-labelledby="size-label">
            <div className="pick-row"><p id="size-label">Size{size && <>: <b>{size}</b></>}</p>{!free && <SizeGuideButton icon />}</div>
            <Sizes stock={stock} chosen={size} onPick={(s) => { setSize(s); setPicked(true); setMissing(false); }} />
            <div className="stock note" role="status">{picked && size ? left <= LOW_STOCK && `Only ${left} left in ${sizeText(size)}` : <LowStock stock={stock} />}</div>
            {missing && <p className="error" id="size-error" role="alert"><Icon name="circle-alert" />Choose a size first</p>}
            {free && <p className="note">{p.category === "Sarees" ? "Saree 5.5 m, with a 0.8 m unstitched blouse piece." : "2.3 m long, 0.9 m wide."}</p>}
          </div>

          {colourLeft ? <button className="btn btn-full only-desktop-flex" type="button" data-add onClick={add}>Add to Bag</button> : <p className="sold"><b>Sold out in {inStock ? colour.toLowerCase() : "every size"}.</b> {inStock ? "Choose another colour, or tap" : "Tap"} the heart to save it for later.</p>}

          <PincodeCheck slug={p.slug} />

          <ul className="short">
            <li><Icon name="rotate-ccw" /><span>Return or exchange within {store.returnDays} days of delivery. <a className="link" href="#returns">Returns summary</a></span></li>
            <li><Icon name="shield-check" /><span>Pay by UPI, card or net banking{p.price <= store.codLimit ? ", or with Cash on Delivery." : `. Cash on Delivery is for orders up to ${inr(store.codLimit)}.`}</span></li>
          </ul>
        </div></div>
      </div>

      <div className="bottom-bar buy only-mobile">
        <Price product={p} />
        {!colourLeft ? <button className="btn" type="button" disabled>Sold out</button>
          : size ? <button className="btn" type="button" onClick={add}>Add to Bag</button>
          : <QuickAdd product={p} colour={colour} className="btn">Add to Bag</QuickAdd>}
      </div>
    </>
  );
}

function Gallery({ product: p, colour }: { product: Product; colour: string }) {
  const row = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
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
          ? <Photo key={s.src} photo={s} alt={s.alt} eager={i === 0} sizes="(min-width: 1024px) 40vw, 100vw" />
          : <Photo key={s.view} label={`Photo ${i + 1}: ${s.view}`} alt={`${p.name} in ${colour.toLowerCase()}. ${s.view}`} />)}
      </div>
      {p.drawn && !p.photos?.length && <p className="note drawn">Sample drawings. Product photos will take their place.</p>}
      <p className="pos only-mobile"><span className="sr">Photo {at + 1} of {shots.length}</span>{shots.map((_, i) => <i key={i} className={i === at ? "is-on" : undefined} />)}</p>
    </div>
  );
}
