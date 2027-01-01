import Image from "next/image";
import { inr, percentOff, slugify } from "@/lib/format";
import type { Product, ProductPhoto } from "@/lib/types";
import { Icon } from "./Icon";

/** The picture when there is one, otherwise a plain labelled placeholder of the same shape. `alt` is empty when the words beside it already say what it shows. */
export function Photo({ label = "", alt, className = "", photo, sizes = "50vw", eager }: { label?: string; alt: string; className?: string; photo?: ProductPhoto & { /** The part that stays in view, in percent across and down. */ at?: string }; sizes?: string; eager?: boolean }) {
  if (photo) {
    return (
      <div className={`photo ${className}`}>
        <Image src={photo.src} alt={alt} fill sizes={sizes} preload={eager} {...(photo.at && { style: { objectPosition: photo.at } })} />
      </div>
    );
  }
  return (
    <div className={`photo ${className}`} {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}>
      <span>{label}</span>
    </div>
  );
}

export function Price({ product }: { product: Pick<Product, "price" | "mrp"> }) {
  if (!product.mrp) return <p className="price"><strong>{inr(product.price)}</strong></p>;
  return (
    <p className="price">
      <span className="sr">Sale price </span><strong className="is-sale">{inr(product.price)}</strong>
      <span className="sr"> MRP </span><s>{inr(product.mrp)}</s>
      {" "}<span>{percentOff(product)}% off</span>
    </p>
  );
}

export const Dot = ({ colour }: { colour: string }) => <i className={`dot dot-${slugify(colour)}`} />;

export function Stars({ stars }: { stars: number }) {
  return <p className="stars"><Icon name="star" full /><span className="sr">Rated </span>{stars} out of 5</p>;
}
