"use client";

import type { Kind } from "@/lib/cloth-gl";
import { slugify } from "@/lib/format";
import { isDrawing, picturesOf } from "@/lib/pictures";
import type { Product } from "@/lib/types";
import { Photo } from "./bits";
import { MovingCloth } from "./MovingCloth";

/* The fabrics whose fall can be drawn truthfully. A blend with silk in it falls and shines as silk does. Others keep their photo. */
const FALLS: Record<string, "Silk" | "Cotton" | "Linen"> = { Silk: "Silk", "Silk blend": "Silk", Satin: "Silk", Cotton: "Cotton", Mulmul: "Cotton", Linen: "Linen" };

/** What the piece is made of, and how to look after it. Where it can be drawn, the plain cloth moves beside the words, in the chosen colour. */
export function FabricBand({ product: p, colour, care, cloth }: { product: Product; colour: string; care: string; /** False for things that are not cloth. */ cloth: boolean }) {
  const falls = cloth ? FALLS[p.fabric] : undefined, photos = picturesOf(p, colour), close = photos.at(!cloth ? 0 : isDrawing(photos[0]) ? -1 : 1) ?? photos[0];
  const name = <h2 className={p.fabric.length > 5 ? "is-long" : undefined}>{p.fabric}</h2>;
  if (!falls && !close) return <section className="fabric is-bare" aria-label="Fabric and care"><div className="fabric-text">{name}<p>{care}</p></div></section>;
  const still = <Photo key={close?.src} label="Photo: fabric" alt="" photo={close} sizes="(min-width: 1024px) 55vw, 100vw" />;
  return (
    <section className="fabric" aria-label={cloth ? "Fabric and care" : "Material and care"}>
      {falls ? <MovingCloth kind={`${falls} in ${slugify(colour)}` as Kind} className="fabric-cloth">{still}</MovingCloth> : <div className={cloth ? "fabric-cloth" : "fabric-cloth is-whole"}>{still}</div>}
      <div className="fabric-text">
        {name}
        <p>{care}</p>
        {falls && <p className="fabric-live">Touch the cloth to see how it falls. It is a drawing of plain {p.fabric.toLowerCase()} in {colour.toLowerCase()}, not of this piece.</p>}
      </div>
    </section>
  );
}
