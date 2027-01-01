import Link from "next/link";
import { Photo, Price, Stars } from "@/components/bits";
import { ClothStory } from "@/components/ClothStory";
import { Hero } from "@/components/Hero";
import { Icon } from "@/components/Icon";
import { Magnet } from "@/components/Magnet";
import { Occasions } from "@/components/Occasions";
import { Picked } from "@/components/Picked";
import { ProductCard } from "@/components/ProductCard";
import { AddButton } from "@/components/QuickAdd";
import { Rail } from "@/components/Rail";
import { SareeRail } from "@/components/SareeRail";
import { getHomeReviews, getProducts, getTrending } from "@/lib/catalogue";
import { clothsOf } from "@/lib/cloth";
import { OCCASIONS, store } from "@/lib/config";
import { canBuild, slots } from "@/lib/outfit";
import { inr, leadColour, plural, productHref, sizeText, slugify } from "@/lib/format";
import { stageScript } from "@/lib/hero";
import { collectionsIn, departmentMenu, lowest } from "@/lib/menu";
import { pictureOf } from "@/lib/pictures";
import { sareeRail } from "@/lib/rail";
import { CAMPAIGNS, CATEGORY_PHOTO, LINEN_EDIT, linksFor, OCCASION_PHOTO, OFFERS_PHOTO, slidesOf } from "@/lib/scenes";
import { offersIn, onOffer } from "@/lib/similar";

export default async function Home() {
  const [products, reviews, ordered] = await Promise.all([getProducts(), getHomeReviews(), getTrending()]);
  const parts = departmentMenu(products), slides = slidesOf(products);
  /* First the departments, then other ways through the whole shop. Each is there only while something is in it. */
  const ways = [
    ...collectionsIn(products).map((c) => ({ name: c.name, label: c.name, href: c.href })),
    ...([["Casual", "Casual wear"], ["Office", "Formal wear"], ["Party", "Party wear"]] as const).flatMap(([name, label]) => (products.some((p) => p.occasions.includes(name)) ? [{ name, label, href: `/shop?occasion=${slugify(name)}` }] : [])),
    ...(products.some((p) => p.newRank) ? [{ name: "New", label: "New arrivals", href: "/shop?sort=new" }] : []),
  ];
  const sarees = products.filter((p) => p.category === "Sarees");
  const fresh = products.filter((p) => p.newRank).sort((a, b) => a.newRank! - b.newRank!);
  const best = products.filter((p) => p.bestRank).sort((a, b) => a.bestRank! - b.bestRank!);
  const trending = ordered.flatMap((id) => products.find((p) => p.id === id) ?? []), cloths = clothsOf(products);
  /* New arrivals have a row of their own just above. */
  const offers = onOffer(products).filter((p) => !p.newRank).slice(0, 8), { count, most } = offersIn(products);
  const inPhoto = LINEN_EDIT.spots.flatMap(({ id, ...spot }) => { const p = products.find((x) => x.id === id && x.sample?.includes(spot.colour)); return p ? [{ p, ...spot }] : []; });
  const linen = products.filter((p) => p.fabric === "Linen").length, rail = sareeRail(products);
  const wedding = linksFor("wedding", products), family = linksFor("family", products), summer = linksFor("summer", products), winter = linksFor("winter", products);
  if (!products.length) return <div className="wrap page empty"><h1>{store.name} opens soon</h1><p>The first pieces are being added. Nothing is for sale yet.</p></div>;

  return (
    <>
      {slides.length > 0 && <script dangerouslySetInnerHTML={{ __html: stageScript }} />}
      {slides.length > 0 ? <Hero slides={slides} />
        : <section className="wrap empty" id="hero"><h1>{parts.length > 1 ? store.name : parts[0].title}</h1><p>{plural(products.length, "style", "styles")} from {lowest(products)}.</p><Link className="btn" href="/shop">See all products</Link></section>}

      <section className="section" id="categories">
        <div className="wrap head-row"><h2>Shop by category</h2><Link className="link" href="/categories">All categories</Link></div>
        {parts.length > 1 && <ul className="panels">{parts.map((c) => (
          <li key={c.name}><Link href={c.href}><Photo label={c.name} alt="" photo={CATEGORY_PHOTO[c.name] ?? c.photo} sizes="(min-width: 1024px) 560px, 66vw" /><span className="panel-name"><b>{c.name}</b><span>{plural(c.count, "style", "styles")} from {c.from}</span></span></Link></li>
        ))}</ul>}
        {ways.length > 1 && <ul className="ways">{ways.map((w) => (
          <li key={w.name}><Link href={w.href}><Photo label={w.label} alt="" photo={CATEGORY_PHOTO[w.name]} sizes="(min-width: 1024px) 20vw, 42vw" /><b>{w.label}</b></Link></li>
        ))}</ul>}
      </section>

      {fresh.length > 0 && <section className="section arrivals flow" id="arrivals">
        <Rail label="New arrivals" head={<><h2>New arrivals</h2><p>{plural(fresh.length, "piece", "pieces")} added most recently. <Link className="link" href="/shop?sort=new">See all new in</Link></p></>}>
          {fresh.map((p) => <ProductCard key={p.id} product={p} sizes="(min-width: 1024px) 360px, 62vw" />)}
        </Rail>
      </section>}

      {rail.length > 2 && <section className="banner" id="banner">
        <div className="banner-text">
          <h2>Sarees for {store.season}</h2>
          <p>{plural(sarees.length, "saree", "sarees")}, from {lowest(sarees)}. Choose one to open it up and see its price.</p>
          <Magnet><Link className="btn btn-ink" href="/shop?category=sarees&sort=low">Sarees, lowest price first</Link></Magnet>
        </div>
        <SareeRail sarees={rail} />
      </section>}

      {new Set(products.flatMap((p) => p.occasions)).size > 2 && <section className="wrap section occasions" id="occasions">
        <h2>Shop by occasion</h2>
        <Occasions rows={OCCASIONS.flatMap((name) => {
          const list = products.filter((p) => p.occasions.includes(name));
          if (!list.length) return [];
          return [{ name, href: `/shop?occasion=${slugify(name)}`, summary: `${plural(list.length, "style", "styles")} from ${lowest(list)}`, photo: OCCASION_PHOTO[name] }];
        })} />
      </section>}

      {wedding.length > 1 && <section className="campaign" id="wedding">
        <Photo alt={CAMPAIGNS.wedding.photo.alt} photo={CAMPAIGNS.wedding.photo} sizes="(min-width: 1024px) 64vw, 100vw" />
        <div className="campaign-text">
          <h2>Two families, one dance floor</h2>
          <p>For the ceremony, for the evening, and for the photo everyone keeps.</p>
          <ul className="campaign-links">{wedding.map((l) => <li key={l.name}><Link href={l.href}>{l.name}</Link></li>)}</ul>
          <Link className="btn btn-light" href="/shop?occasion=wedding">See all wedding wear</Link>
        </div>
      </section>}

      {offers.length > 3 && <section className="section arrivals offers" id="offers">
        <Photo alt="" photo={OFFERS_PHOTO} className="offers-photo" sizes="(min-width: 1024px) 40vw, 100vw" />
        <Rail label="On sale" head={<><h2><span className="offers-most">Up to {most}% off</span></h2><p>{plural(count, "piece", "pieces")} on sale. The price you see is the price you pay, without a code.</p><Link className="btn btn-light" href="/shop?discount=10">See everything on sale</Link></>}>
          {offers.map((p) => <ProductCard key={p.id} product={p} sizes="(min-width: 1024px) 304px, 62vw" />)}
        </Rail>
      </section>}

      {inPhoto.length > 1 && <section className="featured" id="featured">
        <div className="featured-photo">
          <div className="scene" style={{ "--ratio": LINEN_EDIT.ratio } as React.CSSProperties}><Photo alt={LINEN_EDIT.photo.alt} photo={LINEN_EDIT.photo} className="photo-feature" sizes="(min-width: 1024px) 60vw, 100vw" />
          {inPhoto.map(({ p, colour, x, y }) => <Link key={p.id} className="tap spot" href={productHref(p, colour)} data-spot={p.id} aria-label={`${p.name}, ${inr(p.price)}, in this photo`} style={{ left: `${x}%`, top: `${y}%` }}><i /><span>{p.name}<b>{inr(p.price)}</b></span></Link>)}</div>
        </div>
        <div className="featured-text">
          <h2>The linen edit</h2>
          <p>A shirt that softens with every wash, and trousers that stay cool. Linen creases, and that is how you know it is linen.</p>
          <ul>{inPhoto.map(({ p, colour }) => (
            <li key={p.id} className="row-item" data-row={p.id}>
              <Link href={productHref(p, colour)}><Photo alt="" photo={pictureOf(p, colour)} sizes="72px" /><div className="row-text"><span>{p.name}</span><Price product={p} /></div></Link>
              <AddButton product={p} colour={colour} />
            </li>
          ))}</ul>
          <div className="actions"><Link className="btn btn-line" href="/shop?fabric=linen">See all {plural(linen, "linen piece", "linen pieces")}</Link>{canBuild(slots(products)) && <Link className="link" href="/outfit">Build your own outfit</Link>}</div>
        </div>
      </section>}

      {trending.length > 3 && <section className="section arrivals ranked" id="trending">
        <Rail label="Trending now" head={<><h2>Trending now</h2><p>Ordered most in the last 30 days.</p></>}>
          {trending.map((p, i) => <div key={p.id} className="rank"><b aria-hidden="true">{i + 1}</b><ProductCard product={p} sizes="(min-width: 1024px) 272px, 52vw" /></div>)}
        </Rail>
      </section>}

      {family.length > 1 && <section className="family" id="family">
        <Photo alt={CAMPAIGNS.family.phone.alt} photo={CAMPAIGNS.family.phone} className="only-mobile" sizes="(min-width: 1024px) 1px, 100vw" />
        <Photo alt={CAMPAIGNS.family.photo.alt} photo={CAMPAIGNS.family.photo} className="only-desktop" sizes="(min-width: 1024px) 100vw, 1px" />
        <div className="family-text">
          <h2>New clothes for everyone at home</h2>
          <ul className="campaign-links">{family.map((l) => <li key={l.name}><Link href={l.href}>{l.name}</Link></li>)}</ul>
        </div>
      </section>}

      {cloths.length > 1 && <ClothStory cloths={cloths} />}

      {summer.length > 0 && winter.length > 0 && <section className="wrap section seasons" id="seasons">
        <h2>Hot days, cold mornings</h2>
        {([["Summer", "What lets the air through.", CAMPAIGNS.summer.photo, summer], ["Winter", "What keeps the warmth in.", CAMPAIGNS.winter.photo, winter]] as const).map(([name, text, photo, links]) => (
          <div key={name} className="season" data-season={name}>
            <Photo alt={photo.alt} photo={photo} sizes="(min-width: 1024px) 40vw, 100vw" />
            <div><h3>{name}</h3><p>{text}</p><p className="season-links">{links.map((l) => <Link key={l.name} className="link" href={l.href}>{l.name}</Link>)}</p></div>
          </div>
        ))}
      </section>}

      {best.length > 0 && <section className="wrap section" id="best">
        <div className="head-row"><h2>Best sellers</h2><Link className="link" href="/shop">See all products</Link></div>
        <div className="best-grid">{best.map((p, i) => <ProductCard key={p.id} product={p} big={i === 0} sizes={i === 0 ? "(min-width: 1024px) 50vw, 100vw" : undefined} />)}</div>
      </section>}

      <Picked />

      {reviews.items.length > 0 && <section className="reviews" id="reviews"><div className="wrap">
        <div className="head-row"><h2>Customer reviews</h2>{reviews.sample ? <p className="sample">Sample reviews, with stock photos. Customers’ own words and photos will take their place.</p> : <p className="sample">The newest ones, from people who bought the piece here.</p>}</div>
        <div className="rev-grid">{reviews.items.map((r) => (
          <figure key={r.product.id} className="rev">
            <Photo label="Photo" alt={r.product.name} photo={pictureOf(r.product, leadColour(r.product))} sizes="(min-width: 1024px) 25vw, 96px" />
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
