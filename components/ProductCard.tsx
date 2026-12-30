import Link from "next/link";
import { cardLabel, leadColour, totalStock } from "@/lib/format";
import { picturesOf } from "@/lib/pictures";
import type { Product } from "@/lib/types";
import { Dots, Photo, Price } from "./bits";
import { AddButton, QuickAdd } from "./QuickAdd";
import { WishButton } from "./WishButton";

export function ProductCard({ product: p, big, sizes = "(min-width: 1024px) 25vw, 50vw" }: { product: Product; big?: boolean; sizes?: string }) {
  const label = cardLabel(p);
  const inStock = totalStock(p) > 0;
  const lead = leadColour(p);
  const colour = lead.toLowerCase();
  const [front, back] = picturesOf(p, lead);
  return (
    <article className={big ? "card card-big" : "card"} data-id={p.id}>
      <div className="card-media">
        <Photo label="Photo: front" alt={`${p.name} in ${colour}, front view`} photo={front} sizes={sizes} />
        {(back || !front) && <Photo label="Photo: back" alt={`${p.name} in ${colour}, back view`} photo={back} sizes={sizes} className="photo-alt" />}
        {label && <span className="flag">{label}</span>}
        <WishButton id={p.id} name={p.name} />
        {inStock && !big && <AddButton product={p} />}
      </div>
      <div className="card-text">
        <h3><Link href={`/product/${p.slug}`}>{p.name}</Link></h3>
        <Price product={p} />
        <Dots colours={p.colours} />
        {big && <p className="card-sizes">In stock: {Object.keys(p.stock[lead]).filter((s) => p.stock[lead][s] > 0).join(", ")}</p>}
        {big && inStock && <QuickAdd product={p} className="btn btn-line">Choose size</QuickAdd>}
      </div>
    </article>
  );
}
