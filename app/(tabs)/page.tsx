import Link from "next/link";
import { Photo, Price, Stars } from "@/components/bits";
import { Icon } from "@/components/Icon";
import { Occasions } from "@/components/Occasions";
import { ProductCard } from "@/components/ProductCard";
import { AddButton } from "@/components/QuickAdd";
import { Rail } from "@/components/Rail";
import { getHomeReviews, getProducts } from "@/lib/catalogue";
import { OCCASIONS, store } from "@/lib/config";
import { inr, plural, sizeText } from "@/lib/format";
import type { Product } from "@/lib/types";

const LOOKS: Record<string, string> = {
  Wedding: "Raw silk lehenga with organza dupatta",
  Festive: "Anarkali kurta with block-print dupatta",
  Office: "Linen shirt dress with belt",
  Casual: "Mulmul A-line kurta",
  Party: "Sequinned georgette saree",
};
const lowest = (list: Product[]) => inr(Math.min(...list.map((p) => p.price)));

export default async function Home() {
  const [products, reviews] = await Promise.all([getProducts(), getHomeReviews()]);
  const inCategory = (c: string) => products.filter((p) => p.category === c);
  const fresh = products.filter((p) => p.newRank).sort((a, b) => a.newRank! - b.newRank!);
  const best = products.filter((p) => p.bestRank).sort((a, b) => a.bestRank! - b.bestRank!);
  const prints = products.filter((p) => /block-print/i.test(p.name));
  const inPhoto = ["p25", "p30", "p15"].flatMap((id) => prints.find((p) => p.id === id) ?? []);

  return (
    <>
      <section className="banner" id="banner">
        <Photo label="Banner photo: silk saree in a courtyard, model on the right" alt="Model in a maroon Kanchipuram silk saree standing in a sunlit courtyard" className="photo-banner" sizes="100vw" eager />
        <div className="wrap"><div className="banner-text">
          <h1>Sarees for Pongal and Sankranti</h1>
          <p>Kanchipuram silk, Chettinad checks and Mangalagiri cotton, from {lowest(inCategory("Sarees"))}.</p>
          <Link className="btn" href="/shop?category=sarees">Shop sarees</Link>
        </div></div>
      </section>

      <section className="wrap section" id="categories">
        <h2>Shop by category</h2>
        <ul className="tiles">
          {["Kurtas", "Sarees", "Lehengas", "Dresses", "Tops", "Trousers"].map((c) => (
            <li key={c}><Link href={`/shop?category=${c.toLowerCase()}`}><Photo label="Photo" alt={`${c}: one styled piece from the range`} /><b>{c}</b><span>From {lowest(inCategory(c))}</span></Link></li>
          ))}
        </ul>
      </section>

      <section className="section arrivals" id="arrivals">
        <Rail label="New arrivals" head={<><h2>New arrivals</h2><p>{plural(fresh.length, "piece", "pieces")} added in December, mostly cotton and linen.</p><Link className="link" href="/shop?sort=new">See all new in</Link></>}>
          {fresh.map((p) => <ProductCard key={p.id} product={p} sizes="(min-width: 1024px) 264px, 62vw" />)}
        </Rail>
      </section>

      <section className="wrap section occasions" id="occasions">
        <h2>Shop by occasion</h2>
        <Occasions rows={OCCASIONS.map((name) => {
          const list = products.filter((p) => p.occasions.includes(name));
          return { name, look: LOOKS[name], href: `/shop?occasion=${name.toLowerCase()}`, summary: `${plural(list.length, "style", "styles")} from ${lowest(list)}` };
        })} />
      </section>

      <section className="featured" id="featured">
        <Photo label="Styled photo: three block-print pieces worn together, natural light" alt="Model wearing the indigo block-print co-ord set with a rust dupatta, seated on stone steps" className="photo-feature" sizes="(min-width: 1024px) 60vw, 100vw" />
        <div className="featured-text">
          <h2>The block-print edit</h2>
          <p>Washed cotton, mostly in indigo and rust. The dupatta comes in both, to go with the kurta or the wrap dress.</p>
          <ul>{inPhoto.map((p) => (
            <li key={p.id} className="row-item">
              <Link href={`/product/${p.slug}`}><Photo alt={`${p.name} in ${p.colours[0].toLowerCase()}`} photo={p.photos?.[0]} sizes="72px" /><div className="row-text"><span>{p.name}</span><Price product={p} /></div></Link>
              <AddButton product={p} />
            </li>
          ))}</ul>
          <Link className="btn btn-line" href="/shop?q=block-print">See all {prints.length} pieces</Link>
        </div>
      </section>

      <section className="wrap section" id="best">
        <div className="head-row"><h2>Best sellers</h2><Link className="link" href="/shop">See all clothing</Link></div>
        <div className="best-grid">{best.map((p, i) => <ProductCard key={p.id} product={p} big={i === 0} sizes={i === 0 ? "(min-width: 1024px) 50vw, 100vw" : undefined} />)}</div>
      </section>

      <section className="wrap section" id="reviews">
        <div className="head-row"><h2>Customer photos and reviews</h2><p className="sample">Sample reviews</p></div>
        <div className="rev-grid">{reviews.map((r) => (
          <figure key={r.product.id} className="rev">
            <Photo label="Customer photo" alt={`Customer photo of the ${r.product.name}`} />
            <div>
              <Stars stars={r.stars} />
              <blockquote>{r.text}</blockquote>
              <figcaption>Sample customer, {r.city}. Bought {sizeText(r.size)}.<br /><Link className="link" href={`/product/${r.product.slug}`}>{r.product.name}</Link></figcaption>
            </div>
          </figure>
        ))}</div>
      </section>

      <section className="wrap" id="trust" aria-label="Shopping with us">
        <ul className="trust">
          <li><Icon name="rotate-ccw" /><div><h3>Easy returns</h3><p>{store.returnDays} days to return or exchange, picked up from your door.</p></div></li>
          <li><Icon name="shield-check" /><div><h3>Secure payment</h3><p>UPI, cards and net banking through Razorpay.</p></div></li>
          <li><Icon name="banknote" /><div><h3>Cash on Delivery</h3><p>On orders up to {inr(store.codLimit)}, in most pincodes.</p></div></li>
          <li><Icon name="truck" /><div><h3>Clear delivery dates</h3><p>Enter your pincode on any product to see the date.</p></div></li>
        </ul>
      </section>
    </>
  );
}
