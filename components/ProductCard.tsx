import Link from "next/link";
import { cardLabel, leadColour, totalStock } from "@/lib/format";
import { picturesOf } from "@/lib/pictures";
import type { Product } from "@/lib/types";
import { Dots, Photo, Price } from "./bits";
import { AddButton } from "./QuickAdd";
import { QuickViewButton } from "./QuickView";
import { WishButton } from "./WishButton";

export function ProductCard({
  product: p,
  sizes = "(min-width: 1200px) 25vw, (min-width: 768px) 33vw, 50vw",
}: {
  product: Product;
  sizes?: string;
}) {
  const label = cardLabel(p);
  const inStock = totalStock(p) > 0;
  const lead = leadColour(p);
  const colour = lead.toLowerCase();
  const [front, back] = picturesOf(p, lead);
  const tagClass = !inStock ? "card-tag is-sold" : p.mrp ? "card-tag is-sale" : "card-tag";

  return (
    <article className="card" data-id={p.id}>
      <div className="card-media">
        <Link href={`/product/${p.slug}`} aria-label={p.name}>
          <Photo label="Photo: front" alt={`${p.name} in ${colour}`} photo={front} sizes={sizes} />
          {back && <Photo alt="" photo={{ ...back, alt: "" }} sizes={sizes} className="photo-alt" />}
        </Link>
        {label && <span className={tagClass}>{label}</span>}
        <WishButton id={p.id} name={p.name} />
        <div className="card-actions">
          {inStock ? <AddButton product={p} /> : <span />}
          <QuickViewButton product={p} />
        </div>
      </div>
      <div className="card-info">
        {p.brand && <p className="card-brand">{p.brand}</p>}
        <h3>
          <Link href={`/product/${p.slug}`}>{p.name}</Link>
        </h3>
        <Price product={p} />
        <div className="card-meta">
          <Dots colours={p.colours} />
          {p.rating && (
            <span className="card-rate" title="Demo rating">
              <b>{p.rating.toFixed(1)}</b> ★
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
