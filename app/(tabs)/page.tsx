import Link from "next/link";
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
import { heroOf, leadPiece, stageScript } from "@/lib/hero";
import { departmentMenu, lowest } from "@/lib/menu";
import { BLOCK_PRINT, pictureOf, picturesOf } from "@/lib/pictures";
import { sareeRail } from "@/lib/rail";
import { offersIn, onOffer } from "@/lib/similar";
import { spread } from "@/lib/spread";

/* One outfit for each occasion. If it is no longer sold, the first piece for that occasion takes its place. */
const LOOKS: Record<string, [id: string, colour: string]> = {
  Wedding: ["p32", "Gold"], Festive: ["p28", "Mustard"], Office: ["p22", "Grey"], Casual: ["p13", "White"], Party: ["p10", "Teal"],
};

export default async function Home() {
  const [products, reviews, ordered] = await Promise.all([getProducts(), getHomeReviews(), getTrending()]);
  /* Sarees first, then the rest of the first department, then a panel for each other department: eight at most. */
  const [first, ...others] = departmentMenu(products);
  const opener = first?.categories.find((c) => c.name === "Sarees") ?? first?.categories[0];
  const panels = first ? [opener!, ...first.categories.filter((c) => c !== opener).slice(0, 7 - others.length), ...others] : [];
  const kinds = first ? [first, ...others].reduce((a, d) => a + d.categories.length, 0) : 0;
  const sarees = products.filter((p) => p.category === "Sarees");
  const fresh = products.filter((p) => p.newRank).sort((a, b) => a.newRank! - b.newRank!);
  const best = products.filter((p) => p.bestRank).sort((a, b) => a.bestRank! - b.bestRank!);
  const trending = ordered.flatMap((id) => products.find((p) => p.id === id) ?? []), cloths = clothsOf(products);
  /* New arrivals have a row of their own just above. */
  const offers = onOffer(products).filter((p) => !p.newRank).slice(0, 8), { count, most } = offersIn(products);
  const prints = products.filter((p) => /block-print/i.test(p.name));
  const inPhoto = BLOCK_PRINT.spots.flatMap(({ id, ...spot }) => { const p = prints.find((x) => x.id === id && x.sample); return p ? [{ p, ...spot }] : []; });

  const occasions = OCCASIONS.flatMap((name) => {
    const list = products.filter((p) => p.occasions.includes(name));
    if (!list.length) return [];
    const [id, colour] = LOOKS[name] ?? [], look = list.find((p) => p.id === id && p.colours.includes(colour)), piece = look ?? list[0];
    return [{ name, href: `/shop?occasion=${slugify(name)}`, summary: `${plural(list.length, "style", "styles")} from ${lowest(list)}`, look: `${piece.name}, ${inr(piece.price)}`, photo: pictureOf(piece, look ? colour : leadColour(piece)) }];
  });
  /* The pictures that are always the same come first, then every row of cards in the order of the page */
  const shade = spread([...panels.map((c) => c.photo), ...occasions.map((o) => o.photo), ...inPhoto.map(({ p, colour }) => pictureOf(p, colour))]);
  const inRow = (list: typeof products) => list.map((p) => ({ p, first: shade(p) }));
  const rows = { fresh: inRow(fresh), offers: inRow(offers), trending: trending.length > 3 ? inRow(trending) : [], best: inRow(best) };

  /* The first screen and the rail are pictures of sample sarees. A shop with its own products opens with its newest piece. */
  const hero = heroOf(products), lead = leadPiece(products), rail = sareeRail(products);
  if (!products.length) return <div className="wrap page empty"><h1>{store.name} opens soon</h1><p>The first pieces are being added. Nothing is for sale yet.</p></div>;

  return (
    <>
      {(hero || lead) && <script dangerouslySetInnerHTML={{ __html: stageScript(hero?.looks[0].stage ?? "Rani") }} />}
      {hero ? <Hero {...hero} /> : lead ? <PlainHero title={others.length ? store.name : first.title} line={`${plural(products.length, "style", "styles")} from ${lowest(products)}.`} lead={lead} />
        : <section className="wrap empty" id="hero"><h1>{others.length ? store.name : first.title}</h1><p>{plural(products.length, "style", "styles")} from {lowest(products)}.</p><Link className="btn" href="/shop">See all products</Link></section>}

      <section className="section" id="categories">
        <div className="wrap head-row"><h2>Shop by category</h2>{kinds > panels.length - others.length && <Link className="link" href="/categories">All {kinds} categories</Link>}</div>
        <ul className="panels">{panels.map((c) => (
          <li key={c.name}><Link href={c.href}><Photo label={c.name} alt="" photo={c.photo} sizes="(min-width: 1024px) 460px, 66vw" /><span className="panel-name"><b>{c.name}</b><span>{c === opener ? `${plural(c.count, "style", "styles")} from ${c.from}` : `From ${c.from}`}</span></span></Link></li>
        ))}</ul>
      </section>

      {fresh.length > 0 && <section className="section arrivals flow" id="arrivals">
        <Rail label="New arrivals" head={<><h2>New arrivals</h2><p>{plural(fresh.length, "piece", "pieces")} added most recently{fresh.some((p) => p.sample) && ", mostly cotton and linen"}. <Link className="link" href="/shop?sort=new">See all new in</Link></p></>}>
          {rows.fresh.map(({ p, first }) => <ProductCard key={p.id} product={p} first={first} sizes="(min-width: 1024px) 360px, 62vw" />)}
        </Rail>
      </section>}

      {rail.length > 0 && <section className="banner" id="banner">
        <SeasonSky />
        <div className="banner-text">
          <h2>Sarees for {store.season}</h2>
          <p>Silk, checks and handloom cotton, from {lowest(sarees)}. Pick one off the rail to see its price.</p>
          <Magnet><Link className="btn btn-ink" href="/shop?category=sarees&sort=low">Sarees, lowest price first</Link></Magnet>
        </div>
        <SareeRail sarees={rail} />
      </section>}

      {occasions.length > 2 && <section className="wrap section occasions" id="occasions">
        <h2>Shop by occasion</h2>
        <Occasions rows={occasions} />
      </section>}

      {offers.length > 3 && <section className="section arrivals offers" id="offers">
        <Rail label="On sale" head={<><h2><span className="offers-most">Up to {most}% off</span></h2><p>{plural(count, "piece", "pieces")} on sale. The price you see is the price you pay, without a code.</p><Link className="btn btn-light" href="/shop?discount=10">See everything on sale</Link></>}>
          {rows.offers.map(({ p, first }) => <ProductCard key={p.id} product={p} first={first} sizes="(min-width: 1024px) 304px, 62vw" />)}
        </Rail>
      </section>}

      {inPhoto.length > 0 && <section className="featured" id="featured">
        <div className="featured-photo">
          <div className="scene" style={{ "--ratio": BLOCK_PRINT.ratio } as React.CSSProperties}><Photo alt={BLOCK_PRINT.photo.alt} photo={BLOCK_PRINT.photo} className="photo-feature" sizes="(min-width: 1024px) 70vw, 120vw" />
          {inPhoto.map(({ p, colour, x, y }) => <Link key={p.id} className="tap spot" href={productHref(p, colour)} data-spot={p.id} aria-label={`${p.name}, ${inr(p.price)}, in this photo`} style={{ left: `${x}%`, top: `${y}%` }}><i /><span>{p.name}<b>{inr(p.price)}</b></span></Link>)}</div>
        </div>
        <div className="featured-text">
          <h2>The <span className="whitespace-nowrap">block-print</span> edit</h2>
          <p>Washed cotton in indigo and rust: a shirt and trousers that belong together, and a dress that wraps.</p>
          <ul>{inPhoto.map(({ p, colour }) => (
            <li key={p.id} className="row-item" data-row={p.id}>
              <Link href={productHref(p, colour)}><Photo alt="" photo={pictureOf(p, colour)} sizes="72px" /><div className="row-text"><span>{p.name}</span><Price product={p} /></div></Link>
              <AddButton product={p} colour={colour} />
            </li>
          ))}</ul>
          <div className="actions"><Link className="btn btn-line" href="/shop?q=block-print">See all {prints.length} pieces</Link>{canBuild(slots(products)) && <Link className="link" href="/outfit">Build your own outfit</Link>}</div>
        </div>
      </section>}

      {rows.trending.length > 0 && <section className="section arrivals ranked" id="trending">
        <Rail label="Trending now" head={<><h2>Trending now</h2><p>Ordered most in the last 30 days.</p></>}>
          {rows.trending.map(({ p, first }, i) => <div key={p.id} className="rank"><b aria-hidden="true">{i + 1}</b><ProductCard product={p} first={first} sizes="(min-width: 1024px) 272px, 52vw" /></div>)}
        </Rail>
      </section>}

      {cloths.length > 1 && <ClothStory cloths={cloths} />}

      {best.length > 0 && <section className="wrap section" id="best">
        <div className="head-row"><h2>Best sellers</h2><Link className="link" href="/shop">See all products</Link></div>
        <div className="best-grid">{rows.best.map(({ p, first }, i) => <ProductCard key={p.id} product={p} first={first} big={i === 0} sizes={i === 0 ? "(min-width: 1024px) 50vw, 100vw" : undefined} />)}</div>
      </section>}

      <Picked />

      {reviews.items.length > 0 && <section className="reviews" id="reviews"><div className="wrap">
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
      </div></section>}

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
