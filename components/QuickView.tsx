"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { departmentOf } from "@/lib/departments";
import { useMySize } from "@/lib/device-store";
import { inStockIn, isFreeSize, LOW_STOCK, productHref, reviewCount, sizeText, totalStock } from "@/lib/format";
import { isDrawing, isMade, isStock, picturesOf } from "@/lib/pictures";
import type { Product } from "@/lib/types";
import { Photo, Price } from "./bits";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";
import { SizeGuideButton } from "./SizeGuide";
import { LowStock, Sizes } from "./Sizes";
import { useStore } from "./StoreProvider";
import { Swatches } from "./Swatches";
import { WishButton } from "./WishButton";

/** The product in short: its pictures, colours, sizes and stock, and a way into the bag. Everything else is on its own page. */
export function QuickView({ product: p, colour: first, onClose }: { product: Product; colour: string; onClose: () => void }) {
  const { addToBag } = useStore();
  const titleId = useId();
  const free = isFreeSize(p);
  const only = (c: string) => { const [s] = Object.keys(p.stock[c]); return free && p.stock[c][s] ? s : null; };
  const [colour, setColour] = useState(first);
  const [size, setSize] = useState<string | null>(() => only(first));
  const [missing, setMissing] = useState(false);
  const [at, setAt] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const mine = useMySize(p.category);
  const photos = picturesOf(p, colour), stock = p.stock[colour], shade = colour.toLowerCase();
  const pickColour = (c: string) => { setColour(c); setAt(0); setSize(free ? only(c) : size && p.stock[c][size] ? size : null); };
  const show = (i: number) => { const row = box.current?.querySelector(".peek-pics"); row?.scrollTo({ left: i * row.clientWidth }); };
  const add = () => {
    if (!size) { setMissing(true); box.current?.querySelector<HTMLElement>(".size:not(:disabled)")?.focus(); return; }
    if (addToBag(p, colour, size, 1, box.current?.querySelector(".peek-pics"))) onClose();
  };
  return (
    <Sheet title="Quick view" titleId={titleId} className="sheet peek-sheet" onClose={onClose}>
      <div ref={box} className="peek-in">
        <div className="peek-photos">
          <div key={colour} className="peek-pics" tabIndex={0} role="region" aria-label="Product photos" onScroll={(e) => { const row = e.currentTarget; setAt(Math.round(row.scrollLeft / row.clientWidth)); }}>
            {photos.length ? photos.map((photo) => <Photo key={photo.src} photo={photo} alt={photo.alt} sizes="(min-width: 768px) 420px, 60vw" />) : <Photo label="Photo: front" alt={`${p.name} in ${shade}`} />}
          </div>
          {photos.length > 1 && <div className="peek-steps">{photos.map((photo, i) => <button key={photo.src} type="button" aria-label={`Photo ${i + 1} of ${photos.length}`} aria-pressed={i === at} onClick={() => show(i)}><Photo alt="" photo={photo} sizes="56px" /></button>)}</div>}
        </div>
        <div className="peek-text">
          <div className="title-row"><h3>{p.name}</h3><WishButton id={p.id} name={p.name} /></div>
          {p.rating && <p className="card-rate"><Icon name="star" full /><span className="sr">Rated </span>{p.rating.average} from {reviewCount(p.rating)}</p>}
          <Price product={p} />
          {p.colours.length > 1 && <div><p className="pick-label">Colour: <b>{colour}</b></p><Swatches product={p} colour={colour} onPick={pickColour} /></div>}
          <div role="group" aria-label="Size">
            <div className="pick-row"><p>Size{size && <>: <b>{size}</b></>}</p>{!free && <SizeGuideButton icon departments={[departmentOf(p.category)?.name ?? ""]} />}</div>
            <Sizes stock={stock} mine={mine} chosen={size} onPick={(s) => { setSize(s); setMissing(false); }} />
            <div className="stock note" role="status">{size ? stock[size] <= LOW_STOCK && `Only ${stock[size]} left in ${sizeText(size)}` : <LowStock stock={stock} />}</div>
            {missing && <p className="error" role="alert"><Icon name="circle-alert" />Choose a size first</p>}
          </div>
          {inStockIn(p, colour) ? <p className="peek-buy"><button className="btn" type="button" data-peek-add onClick={add}>Add to Bag</button></p> : <p className="note">Sold out in {totalStock(p) ? `${shade}. Choose another colour.` : "every size. Tap the heart to save it for later."}</p>}
          <Link className="link" href={productHref(p, colour)} onClick={onClose}>See all details</Link>
          {isStock(photos[0]) ? <p className="note">Sample stock photo (representative only).</p> : isMade(photos[0]) ? <p className="note">Sample pictures made with AI.</p> : isDrawing(photos[0]) && <p className="note">Sample drawings.</p>}
        </div>
      </div>
    </Sheet>
  );
}
