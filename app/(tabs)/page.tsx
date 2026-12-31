import Link from "next/link";
import { Suspense } from "react";
import { Photo, Price, Stars } from "@/components/bits";
import { ClothStory } from "@/components/ClothStory";
import { Hero } from "@/components/Hero";
import { Icon } from "@/components/Icon";
import { Magnet } from "@/components/Magnet";
import { Occasions } from "@/components/Occasions";
import { Picked } from "@/components/Picked";
import { PlainHero } from "@/components/PlainHero";
import { ProductCard } from "@/components/ProductCard";
import { AddButton } from "@/components/QuickAdd";
import { Rail } from "@/components/Rail";
import { SareeRail } from "@/components/SareeRail";
import { SeasonSky } from "@/components/SeasonSky";
import { getHomeReviews, getProducts, getTrending } from "@/lib/catalogue";
import { clothsOf } from "@/lib/cloth";
import { OCCASIONS, store } from "@/lib/config";
import { canBuild, slots } from "@/lib/outfit";
import { inr, leadColour, plural, productHref, sizeText, slugify } from "@/lib/format";
import { heroOf, leadPiece } from "@/lib/hero";
import { departmentMenu, lowest } from "@/lib/menu";
import { BLOCK_PRINT, pictureOf, picturesOf } from "@/lib/pictures";
import { sareeRail } from "@/lib/rail";
import { offersIn, onOffer } from "@/lib/similar";

/* One outfit for each occasion. If it is no longer sold, the first piece for that occasion takes its place. */
const LOOKS: Record<string, [id: string, colour: string]> = {
  Wedding: ["p12", "Ivory"], Festive: ["p01", "Rust"], Office: ["p14", "Olive"], Casual: ["p04", "Sage"], Party: ["p31", "Black"],
};

export default async function Home() {
  const [products, reviews, ordered] = await Promise.all([getProducts(), getHomeReviews(), getTrending()]);
  /* The first department's categories, then one tile for each other department. With enough of them, the sarees lead in a large one and the last leads to all. */
  const [first, ...others] = departmentMenu(products);
  const large = first && first.categories.length + others.length > 6 ? first.categories.find((c) => c.name === "Sarees") ?? first.categories[0] : undefined;
  const small = first ? [...first.categories.filter((c) => c !== large).slice(0, (large ? 7 : 6) - others.length), ...others] : [];
  /* A phone has room for six small ones: it leaves out the last of the first department's. */
  const spare = large && small.length > 6 ? small[small.length - others.length - 1] : undefined;
  const kinds = first ? [first, ...others].reduce((a, d) => a + d.categories.length, 0) : 0;
  const sarees = products.filter((p) => p.category === "Sarees");
  const fresh = products.filter((p) => p.newRank).sort((a, b) => a.newRank! - b.newRank!);
  const best = products.filter((p) => p.bestRank).sort((a, b) => a.bestRank! - b.bestRank!);
  const trending = ordered.flatMap((id) => products.find((p) => p.id === id) ?? []), cloths = clothsOf(products);
  /* New arrivals have a row of their own just above. */
  const offers = onOffer(products).filter((p) => !p.newRank).slice(0, 8), { count, most } = offersIn(products);
  const prints = products.filter((p) => /block-print/i.test(p.name));
  const inPhoto = BLOCK_PRINT.spots.flatMap(({ id, ...spot }) => { const p = prints.find((x) => x.id === id && x.drawn); return p ? [{ p, ...spot }] : []; });

  /* The first screen and the rail are pictures of sample sarees. A shop with its own products opens with its newest piece. */
  const hero = heroOf(products), lead = leadPiece(products), rail = sareeRail(products);
  if (!products.length) return <div className="wrap page empty"><h1>{store.name} opens soon</h1><p>The first pieces are being added. Nothing is for sale yet.</p></div>;

  /* Each part below the first screen is on its own, so a slow phone gets them ready one after the other and stays able to scroll. */
  return (
    <>
      {hero ? <Hero {...hero} /> : lead ? <PlainHero title={others.length ? store.name : first.title} line={`${plural(products.length, "style", "styles")} from ${lowest(products)}.`} lead={lead} />
        : <section className="wrap empty" id="hero"><h1>{others.length ? store.name : first.title}</h1><p>{plural(products.length, "style", "styles")} from {lowest(products)}.</p><Link className="btn" href="/shop">See all products</Link></section>}

      <section className="wrap section" id="categories">
        <div className="head-row"><h2>Shop by category</h2>{kinds > small.length - others.length && <Link className={large ? "link only-mobile" : "link"} href="/categories">All {kinds} categories</Link>}</div>
        <ul className={large ? "tiles tiles-led" : "tiles"}>
          {large && <li className="tile-large"><Link href={large.href}><Photo label={large.name} alt="" photo={large.photo} sizes="(min-width: 1024px) 34vw, (min-width: 600px) 40vw, 100vw" /><b>{large.name}</b><span>{plural(large.count, "style", "styles")} from {large.from}</span></Link></li>}
          {small.map((c) => (
            <li key={c.name} className={c === spare ? "only-desktop" : undefined}><Link href={c.href}><Photo label={c.name} alt="" photo={c.photo} sizes="(min-width: 1024px) 17vw, 33vw" /><b>{c.name}</b><span>From {c.from}</span></Link></li>
          ))}
          {large && <li className="tile-all only-desktop"><Link href="/categories"><b>All {kinds} categories</b><Icon name="arrow-right" /></Link></li>}
        </ul>
      </section>

      {fresh.length > 0 && <Suspense><section className="section arrivals" id="arrivals">
        <Rail label="New arrivals" head={<><h2>New arrivals</h2><p>{plural(fresh.length, "piece", "pieces")} added most recently{fresh.some((p) => p.drawn) && ", mostly cotton and linen"}.</p><Link className="link" href="/shop?sort=new">See all new in</Link></>}>
          {fresh.map((p) => <ProductCard key={p.id} product={p} sizes="(min-width: 1024px) 304px, 62vw" />)}
        </Rail>
      </section></Suspense>}

      {rail.length > 0 && <Suspense><section className="banner" id="banner">
        <SareeRail sarees={rail} />
        <SeasonSky />
        <div className="wrap banner-over"><div className="banner-text">
          <h2>Sarees for {store.season}</h2>
          <p>Silk, checks and handloom cotton, from {lowest(sarees)}. Pick one off the rail to see its price.</p>
          <Magnet><Link className="btn" href="/shop?category=sarees&sort=low">Sarees, lowest price first</Link></Magnet>
        </div></div>
      </section></Suspense>}

      {new Set(products.flatMap((p) => p.occasions)).size > 2 && <Suspense><section className="wrap section occasions" id="occasions">
        <h2>Shop by occasion</h2>
        <Occasions rows={OCCASIONS.flatMap((name) => {
          const list = products.filter((p) => p.occasions.includes(name));
          if (!list.length) return [];
          const [id, colour] = LOOKS[name] ?? [];
          const look = list.find((p) => p.id === id && p.colours.includes(colour));
          const piece = look ?? list[0];
          return [{
            name, href: `/shop?occasion=${slugify(name)}`, summary: `${plural(list.length, "style", "styles")} from ${lowest(list)}`,
            look: `${piece.name}, ${inr(piece.price)}`, photo: pictureOf(piece, look ? colour : leadColour(piece)),
          }];
        })} />
      </section></Suspense>}

      {offers.length > 3 && <Suspense><section className="section arrivals" id="offers">
        <Rail label="On sale" head={<><h2>On sale</h2><p>Up to {most}% off {plural(count, "piece", "pieces")}. The price you see is the price you pay, without a code.</p><Link className="link" href="/shop?discount=10">See everything on sale</Link></>}>
          {offers.map((p) => <ProductCard key={p.id} product={p} sizes="(min-width: 1024px) 304px, 62vw" />)}
        </Rail>
      </section></Suspense>}

      {inPhoto.length > 0 && <Suspense><section className="featured" id="featured">
        <div className="featured-photo">
          <div className="scene" style={{ "--ratio": BLOCK_PRINT.ratio } as React.CSSProperties}><Photo alt={BLOCK_PRINT.photo.alt} photo={BLOCK_PRINT.photo} className="photo-feature" sizes="(min-width: 1024px) 70vw, 120vw" />
          {inPhoto.map(({ p, colour, x, y }) => <Link key={p.id} className="tap spot" href={productHref(p, colour)} data-spot={p.id} aria-label={`${p.name}, ${inr(p.price)}, in this photo`} style={{ left: `${x}%`, top: `${y}%` }}><i /><span>{p.name}<b>{inr(p.price)}</b></span></Link>)}</div>
        </div>
        <div className="featured-text">
          <h2>The block-print edit</h2>
          <p>Washed cotton in indigo and rust. The dupatta comes in both, to go with the shirt or the wrap dress.</p>
          <ul>{inPhoto.map(({ p, colour }) => (
            <li key={p.id} className="row-item" data-row={p.id}>
              <Link href={productHref(p, colour)}><Photo alt="" photo={pictureOf(p, colour)} sizes="72px" /><div className="row-text"><span>{p.name}</span><Price product={p} /></div></Link>
              <AddButton product={p} colour={colour} />
            </li>
          ))}</ul>
          <div className="actions"><Link className="btn btn-line" href="/shop?q=block-print">See all {prints.length} pieces</Link>{canBuild(slots(products)) && <Link className="link" href="/outfit">Build your own outfit</Link>}</div>
        </div>
      </section></Suspense>}

      {trending.length > 3 && <Suspense><section className="section arrivals" id="trending">
        <Rail label="Trending now" head={<><h2>Trending now</h2><p>Ordered most in the last 30 days.</p></>}>
          {trending.map((p) => <ProductCard key={p.id} product={p} sizes="(min-width: 1024px) 304px, 62vw" />)}
        </Rail>
      </section></Suspense>}

      {cloths.length > 1 && <Suspense><ClothStory cloths={cloths} /></Suspense>}

      {best.length > 0 && <Suspense><section className="wrap section" id="best">
        <div className="head-row"><h2>Best sellers</h2><Link className="link" href="/shop">See all products</Link></div>
        <div className="best-grid">{best.map((p, i) => <ProductCard key={p.id} product={p} big={i === 0} sizes={i === 0 ? "(min-width: 1024px) 50vw, 100vw" : undefined} />)}</div>
      </section></Suspense>}

      <Picked />

      {reviews.items.length > 0 && <section className="wrap section" id="reviews">
        <div className="head-row"><h2>Customer reviews</h2>{reviews.sample ? <p className="sample">Sample reviews, with sample pictures. Customers’ own words and photos will take their place.</p> : <p className="sample">The newest ones, from people who bought the piece here.</p>}</div>
        <div className="rev-grid">{reviews.items.map((r) => (
          <figure key={r.product.id} className="rev">
            <Photo label={reviews.sample ? "Customer photo" : "Photo"} alt={reviews.sample ? `${r.product.name}. Sample picture` : r.product.name} photo={picturesOf(r.product, leadColour(r.product))[reviews.sample ? 2 : 0]} sizes="(min-width: 1024px) 25vw, 96px" />
            <div>
              <Stars stars={r.stars} />
              <blockquote>{r.text}</blockquote>
              <figcaption>{reviews.sample ? "Sample customer" : "Customer"}, {r.city}. Bought {sizeText(r.size)}.<br /><Link className="link" href={`/product/${r.product.slug}`}>{r.product.name}</Link></figcaption>
            </div>
          </figure>
        ))}</div>
      </section>}

      <section className="wrap" id="trust" aria-label="Shopping with us">
        <ul className="trust">
          <li><Icon name="rotate-ccw" /><div><h3>Easy returns</h3><p>{store.returnDays} days to return or exchange, picked up from your door. <Link className="link" href="/returns">How returns work</Link></p></div></li>
          <li><Icon name="shield-check" /><div><h3>Secure payment</h3><p>UPI, cards and net banking through Razorpay.</p></div></li>
          <li><Icon name="banknote" /><div><h3>Cash on Delivery</h3><p>On orders up to {inr(store.codLimit)}, in most pincodes.</p></div></li>
          <li><Icon name="truck" /><div><h3>Clear delivery dates</h3><p>Enter your pincode on any product to see the date. <Link className="link" href="/shipping">Delivery charges</Link></p></div></li>
        </ul>
      </section>
    </>
  );
}
