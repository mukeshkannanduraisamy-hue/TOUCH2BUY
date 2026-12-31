import Link from "next/link";
import { Photo, Price, Stars } from "@/components/bits";
import { HeroCarousel } from "@/components/HeroCarousel";
import { Icon } from "@/components/Icon";
import { Occasions } from "@/components/Occasions";
import { ProductCard } from "@/components/ProductCard";
import { AddButton } from "@/components/QuickAdd";
import { Rail } from "@/components/Rail";
import { getHomeReviews, getProducts } from "@/lib/catalogue";
import { OCCASIONS, store } from "@/lib/config";
import { inr, leadColour, percentOff, plural, sizeText } from "@/lib/format";
import { categoryMenu, departmentMenu } from "@/lib/menu";
import { BLOCK_PRINT, pictureOf } from "@/lib/pictures";

const LOOKS: Record<string, [id: string, colour: string]> = {
  Wedding: ["p12", "Ivory"],
  Festive: ["p01", "Rust"],
  Office: ["p14", "Olive"],
  Casual: ["p04", "Sage"],
  Party: ["p31", "Black"],
};

export default async function Home() {
  const [products, reviews] = await Promise.all([getProducts(), getHomeReviews()]);
  const categories = categoryMenu(products);
  const departments = departmentMenu(products);
  const fresh = products.filter((p) => p.newRank).sort((a, b) => a.newRank! - b.newRank!);
  const trending = products.filter((p) => p.trendingRank).sort((a, b) => a.trendingRank! - b.trendingRank!).slice(0, 8);
  const best = products.filter((p) => p.bestRank).sort((a, b) => a.bestRank! - b.bestRank!).slice(0, 8);
  const offers = products.filter((p) => p.mrp).sort((a, b) => percentOff(b) - percentOff(a)).slice(0, 4);
  const recommended = products.filter((p) => p.featured || p.department === "Men" || p.department === "Kids").slice(0, 4);
  const prints = products.filter((p) => /block-print|embroidered anarkali/i.test(p.name));
  const inPhoto = [["p25", "Indigo"], ["p15", "Rust"], ["p01", "Indigo"]].flatMap(([id, colour]) => {
    const p = prints.find((x) => x.id === id);
    return p ? [{ p, colour: p.colours.includes(colour) ? colour : leadColour(p) }] : [];
  });

  return (
    <>
      <HeroCarousel />

      <section className="wrap section" id="categories">
        <div className="head-row">
          <div>
            <p className="kicker">Curated collections</p>
            <h2>Shop by category</h2>
          </div>
          <Link className="link" href="/categories">All {categories.length} categories</Link>
        </div>
        <ul className="tiles">
          {categories.map((c) => (
            <li key={c.name}>
              <Link href={c.href}>
                <Photo label={c.name} alt="" photo={c.photo && { ...c.photo, alt: "" }} sizes="(min-width: 1024px) 25vw, 50vw" />
                <b>{c.name}</b>
                <span>{plural(c.count, "style", "styles")} · From {c.from}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section arrivals" id="arrivals">
        <Rail
          label="New arrivals"
          head={
            <>
              <p className="kicker">Freshly landed</p>
              <h2>New arrivals</h2>
              <p>{plural(fresh.length, "piece", "pieces")} across women’s handloom, men’s essentials, kids’ festive sets and accessories.</p>
              <Link className="link" href="/shop?sort=new">See all new arrivals</Link>
            </>
          }
        >
          {fresh.map((p) => (
            <ProductCard key={p.id} product={p} sizes="(min-width: 1024px) 282px, 64vw" />
          ))}
        </Rail>
      </section>

      <section className="wrap section" id="trending">
        <div className="head-row">
          <div>
            <p className="kicker">Most viewed this season</p>
            <h2>Trending now</h2>
          </div>
          <Link className="link" href="/shop?sort=trending">Explore trending</Link>
        </div>
        <div className="home-grid">
          {trending.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="wrap section" id="occasions">
        <p className="kicker">Dress for the moment</p>
        <h2 className="sec-h">Shop by occasion</h2>
        <Occasions
          rows={OCCASIONS.map((name) => {
            const list = products.filter((p) => p.occasions.includes(name));
            const [id, colour] = LOOKS[name] ?? [];
            const look = list.find((p) => p.id === id);
            const piece = look ?? list[0];
            const minPrice = list.length ? inr(Math.min(...list.map((p) => p.price))) : "";
            const chosenColour = piece && colour && piece.colours.includes(colour) ? colour : piece ? leadColour(piece) : "";
            return {
              name,
              href: `/shop?occasion=${name.toLowerCase()}`,
              summary: list.length ? `${plural(list.length, "style", "styles")} from ${minPrice}` : "",
              look: piece ? `${piece.name}, ${inr(piece.price)}` : name,
              photo: piece ? pictureOf(piece, chosenColour) : undefined,
            };
          })}
        />
      </section>

      <section className="section feature" id="featured">
        <div className="wrap feature-grid">
          <div className="feature-photo">
            <Photo alt={BLOCK_PRINT.alt} photo={BLOCK_PRINT} sizes="(min-width: 1024px) 55vw, 100vw" />
          </div>
          <div className="feature-text">
            <p className="kicker">Craft Spotlight</p>
            <h2>The block-print edit</h2>
            <p>Washed cotton in indigo and rust, printed with hand-carved wooden blocks for everyday ease and festive gatherings.</p>
            <ul className="in-photo">
              {inPhoto.map(({ p, colour }) => (
                <li key={p.id} className="row-item">
                  <Photo alt="" photo={pictureOf(p, colour)} sizes="60px" />
                  <div>
                    <Link className="link" href={`/product/${p.slug}`} style={{ color: "var(--ink)", textDecoration: "none", fontWeight: 500 }}>
                      {p.name}
                    </Link>
                    <Price product={p} />
                  </div>
                  <AddButton product={p} colour={colour} />
                </li>
              ))}
            </ul>
            <Link className="btn btn-dark" href="/shop?q=block-print">Shop the edit</Link>
          </div>
        </div>
      </section>

      <section className="wrap section" id="best">
        <div className="head-row">
          <div>
            <p className="kicker">Wardrobe favourites</p>
            <h2>Best sellers</h2>
          </div>
          <Link className="link" href="/shop">View all {products.length} styles</Link>
        </div>
        <div className="home-grid">
          {best.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="wrap section" id="offers">
        <div className="promo-duo">
          <div className="promo-card is-dark">
            <div>
              <p className="kicker">Traditional Indian Elegance</p>
              <h2>Festive silks &amp; wedding wear</h2>
              <p style={{ marginTop: 10 }}>Kanchipuram, Banarasi, Kasavu sarees and embroidered ethnic sets for women, men and kids.</p>
            </div>
            <div><Link className="btn" href="/shop?occasion=wedding">Shop festive edit</Link></div>
          </div>
          <div className="promo-card">
            <div>
              <p className="kicker">Everyday Fashion</p>
              <h2>Breathable cotton &amp; linen</h2>
              <p style={{ marginTop: 10 }}>Use demo code <b>WELCOME10</b> (10% off) or <b>FESTIVE25</b> (25% off orders above ₹2,499).</p>
            </div>
            <div><Link className="btn btn-line" href="/shop?discount=15">Browse offers</Link></div>
          </div>
        </div>
      </section>

      <section className="wrap section" id="special-offers">
        <div className="head-row">
          <div>
            <p className="kicker">Limited-time demo markdowns</p>
            <h2>Special offers</h2>
          </div>
          <Link className="link" href="/shop?discount=10">See all sale items</Link>
        </div>
        <div className="home-grid">
          {offers.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="wrap section" id="recommended">
        <div className="head-row">
          <div>
            <p className="kicker">Cross-department picks</p>
            <h2>Recommended for the family</h2>
          </div>
          <div className="chips" style={{ marginBottom: 0 }}>
            {departments.map((d) => (
              <Link key={d.name} className="chip" href={d.href}>{d.name}</Link>
            ))}
          </div>
        </div>
        <div className="home-grid">
          {recommended.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="wrap section" id="reviews">
        <div className="head-row">
          <div>
            <p className="kicker">DEMO testimonials</p>
            <h2>Customer reviews</h2>
          </div>
          <p className="note">Simulated reviews for demonstration only — not genuine customer testimonials.</p>
        </div>
        <div className="rev-row">
          {reviews.map((r) => (
            <figure key={`${r.product.id}-${r.city}`} className="rev-card">
              <Stars stars={r.stars} />
              <blockquote>“{r.text}”</blockquote>
              <figcaption className="note">
                DEMO customer ({r.author ?? "Sample"}), {r.city} · Bought {sizeText(r.size)}
              </figcaption>
              <Link className="rev-prod" href={`/product/${r.product.slug}`}>
                <Photo alt="" photo={pictureOf(r.product, leadColour(r.product))} sizes="48px" />
                <div>
                  <b style={{ display: "block", fontSize: 13 }}>{r.product.name}</b>
                  <span className="note">{inr(r.product.price)}</span>
                </div>
              </Link>
            </figure>
          ))}
        </div>
      </section>

      <section className="wrap" id="trust" aria-label="Shopping with TOUCH2BUY">
        <ul className="promises">
          <li className="promise">
            <Icon name="rotate-ccw" />
            <div><b>{store.returnDays}-day easy returns</b><span>Doorstep pickup &amp; exchanges. <Link className="link" href="/returns">Details</Link></span></div>
          </li>
          <li className="promise">
            <Icon name="shield-check" />
            <div><b>Secure checkout</b><span>UPI, cards &amp; net banking via Razorpay (when configured).</span></div>
          </li>
          <li className="promise">
            <Icon name="banknote" />
            <div><b>Cash on Delivery</b><span>Available up to {inr(store.codLimit)} in eligible pincodes.</span></div>
          </li>
          <li className="promise">
            <Icon name="truck" />
            <div><b>Transparent delivery</b><span>Free shipping over {inr(store.freeDeliveryOver)}. <Link className="link" href="/shipping">Shipping info</Link></span></div>
          </li>
        </ul>
      </section>
    </>
  );
}
