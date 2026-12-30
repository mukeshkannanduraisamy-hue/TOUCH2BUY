import Image from "next/image";
import { inr, percentOff, slugify } from "@/lib/format";
import type { Product, ProductPhoto } from "@/lib/types";
import { Icon } from "./Icon";

/** A real photo when there is one, otherwise a plain labelled placeholder of the same shape. */
export function Photo({ label = "", alt, className = "", photo, sizes = "50vw", eager }: { label?: string; alt: string; className?: string; photo?: ProductPhoto; sizes?: string; eager?: boolean }) {
  if (photo) {
    return (
      <div className={`photo ${className}`}>
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} preload={eager} />
      </div>
    );
  }
  return (
    <div className={`photo ${className}`} role="img" aria-label={alt}>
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

export const Dot = ({ colour, title }: { colour: string; title?: boolean }) => <i className={`dot dot-${slugify(colour)}`} title={title ? colour : undefined} />;

export function Dots({ colours }: { colours: string[] }) {
  return (
    <p className="dots">
      <span className="sr">Colours: {colours.join(", ")}</span>
      {colours.map((c) => <Dot key={c} colour={c} title />)}
      <span aria-hidden="true">{colours.length > 1 ? `${colours.length} colours` : colours[0]}</span>
    </p>
  );
}

export function Stars({ stars }: { stars: number }) {
  return <p className="stars"><Icon name="star" full /><span className="sr">Rated </span>{stars} out of 5</p>;
}
