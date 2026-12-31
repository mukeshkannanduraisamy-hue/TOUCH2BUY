import Image from "next/image";
import { inr, percentOff, slugify } from "@/lib/format";
import type { Product, ProductPhoto } from "@/lib/types";
import { Icon } from "./Icon";

/** Renders the photo when present, preferring caller-supplied `alt` (including `""` for decorative images). */
export function Photo({
  label = "",
  alt,
  className = "",
  photo,
  sizes = "50vw",
  eager,
}: {
  label?: string;
  alt?: string;
  className?: string;
  photo?: ProductPhoto;
  sizes?: string;
  eager?: boolean;
}) {
  if (photo) {
    const resolvedAlt = alt !== undefined ? alt : photo.alt;
    return (
      <div className={`photo ${className}`.trim()}>
        <Image src={photo.src} alt={resolvedAlt} fill sizes={sizes} preload={eager} />
      </div>
    );
  }
  return (
    <div className={`photo photo-box ${className}`.trim()} role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={alt === "" ? true : undefined}>
      <span>{label}</span>
    </div>
  );
}

export function Price({ product }: { product: Pick<Product, "price" | "mrp"> }) {
  if (!product.mrp) {
    return (
      <p className="price">
        <b>{inr(product.price)}</b>
      </p>
    );
  }
  return (
    <p className="price">
      <span className="sr">Sale price </span>
      <b>{inr(product.price)}</b>
      <span className="sr"> MRP </span>
      <s>{inr(product.mrp)}</s>
      <span className="off">{percentOff(product)}% off</span>
    </p>
  );
}

export const Dot = ({ colour, title }: { colour: string; title?: boolean }) => (
  <i className={`dot dot-${slugify(colour)}`} title={title ? colour : undefined} />
);

export function Dots({ colours }: { colours: string[] }) {
  return (
    <div className="dots" aria-label={`Colours: ${colours.join(", ")}`}>
      {colours.slice(0, 4).map((c) => (
        <Dot key={c} colour={c} title />
      ))}
      {colours.length > 4 && <span className="note">+{colours.length - 4}</span>}
    </div>
  );
}

export function Stars({ stars }: { stars: number }) {
  return (
    <p className="stars">
      <Icon name="star" full />
      <span className="sr">Rated </span>
      <span>{stars.toFixed ? stars.toFixed(1) : stars}</span>
      <span className="sr"> out of 5</span>
    </p>
  );
}
