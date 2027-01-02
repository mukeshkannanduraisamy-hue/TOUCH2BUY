import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Photo, Stars } from "@/components/bits";
import { ProductCard } from "@/components/ProductCard";
import { ProductView } from "@/components/ProductView";
import { Recent } from "@/components/Recent";
import { getAbout, getProduct, getProducts, getReviews } from "@/lib/catalogue";
import { store } from "@/lib/config";
import { factsOf, sharedPicture } from "@/lib/product-facts";
import { searchOpen, shared } from "@/lib/site";
import { departmentHref, departmentOf, departmentsIn } from "@/lib/departments";
import { inr, reviewCount, sizeText, slugify, totalStock } from "@/lib/format";
import { canBuild, outfitHref, slots } from "@/lib/outfit";
import { picturesOf } from "@/lib/pictures";
import { similarTo } from "@/lib/similar";
import { known } from "@/lib/unwritten";
import type { Product, ReviewSummary } from "@/lib/types";
import ProductSkeleton from "./skeleton";

export async function generateStaticParams() {
  const all = (await getProducts()).map(({ slug }) => ({ slug }));
  /* The build needs at least one address. In an empty shop it is one that does not exist. */
  return all.length ? all : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return { title: "Product not found" };
  const path = `/product/${p.slug}`, picture = sharedPicture(p);
  /* A sample never belongs in a search engine, and says what it is wherever its link is shared. */
  return {
    title: p.name, description: `${p.sample ? "A sample product. " : ""}${p.fabric}, in ${p.colours.join(", ").toLowerCase()}. ${inr(p.price)}.`, alternates: { canonical: path },
    ...(picture && { openGraph: shared({ url: path, images: [picture] }) }), ...(p.sample && { robots: { index: false, follow: true } }),
  };
}

const CARE: Record<string, string> = {
  Cotton: "Machine wash cold with similar colours. Dry in shade. Warm iron on the reverse.",
  Mulmul: "Hand wash cold. Dry in shade. Iron while slightly damp.",
  Linen: "Machine wash cold on gentle. Dry in shade. Hot iron while damp.",
  "Cotton blend": "Machine wash cold. Dry flat. Do not iron on the rib.",
  Viscose: "Hand wash cold. Do not wring. Cool iron.",
};
/* Some things are not cloth, or are cared for by what they are and not by what they are made of. */
const CARE_FOR: Record<string, string> = { Jewellery: "Keep it dry and away from perfume. Wipe with a soft cloth and store it in its pouch.", Bags: "Wipe clean with a damp cloth. Dry in shade. Do not machine wash." };
const DRY_CLEAN = "Dry clean only. Store folded in the cotton bag provided, away from direct light.";

/* What to show under "Complete the look" for each kind of garment. When these are not sold, whatever goes with it is shown instead. */
const GOES_WITH: Record<string, string[]> = { Kurtas: ["Trousers", "Dupattas"], Sarees: ["Tops"], Lehengas: ["Dupattas", "Tops"], Dresses: ["Dupattas", "Tops"], Tops: ["Trousers"], Trousers: ["Tops", "Kurtas"], "Co-ord sets": ["Dupattas", "Tops"], Dupattas: ["Kurtas"],
  "Men’s kurtas": ["Men’s trousers"], "Men’s shirts": ["Men’s trousers"], "Men’s T-shirts": ["Men’s trousers"], "Men’s trousers": ["Men’s shirts", "Men’s T-shirts", "Men’s kurtas"],
  "Kids’ festive wear": ["Kids’ festive wear"], "Kids’ everyday wear": ["Kids’ everyday wear"], Jewellery: ["Sarees", "Kurtas"], Bags: ["Jewellery", "Kurtas"] };
const LOOK: Record<string, { ids: string[]; text: string }> = {
  Kurtas: { ids: ["p23", "p21", "p30", "p29"], text: "The palazzo or the wide-leg trousers sit well under a kurta. Add the dupatta for contrast." },
  Sarees: { ids: ["p18", "p17", "p43"], text: "A rib-knit top or a poplin shirt in place of a stitched blouse, and jhumkas to finish." },
  Lehengas: { ids: ["p29", "p30", "p18"], text: "Change the dupatta, or wear the skirt with a plain top." },
  Dresses: { ids: ["p20", "p30", "p29"], text: "A linen shirt worn open, or a dupatta as a scarf." },
  Tops: { ids: ["p21", "p24", "p22"], text: "Three trousers that work with it tucked in." },
  Trousers: { ids: ["p17", "p20", "p18", "p02"], text: "Three tops to tuck in, and a kurta to wear over them." },
  "Co-ord sets": { ids: ["p18", "p30", "p29"], text: "A plain top for the days you split the set, and a dupatta to dress it up." },
  Dupattas: { ids: ["p02", "p04", "p03"], text: "Plain kurtas that let the dupatta do the work." },
};

const quantity = (p: Product) =>
  p.category === "Jewellery" ? "1 pair" : / set\b|lehenga/i.test(p.name) ? "1 set" : /with dupatta/i.test(p.name) ? "1 kurta, 1 dupatta" : p.category === "Sarees" ? "1 saree with blouse piece" : "1 piece";

/* The address is read inside the boundary. Without it, this page cannot be rebuilt after a stock change. */
export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
  return <Suspense fallback={<ProductSkeleton />}><ProductBody params={params} /></Suspense>;
}

async function ProductBody({ params }: Pick<PageProps<"/product/[slug]">, "params">) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [reviews, products, about] = await Promise.all([getReviews(p.id), getProducts(), getAbout(p.id)]);
  const { ids, text } = LOOK[p.category] ?? { ids: [], text: "" };
  const picked = ids.flatMap((id) => products.find((x) => x.id === id && x.id !== p.id && totalStock(x) > 0) ?? []).slice(0, 3);
  const look = picked.length ? picked : products.filter((x) => x.id !== p.id && GOES_WITH[p.category]?.includes(x.category) && totalStock(x) > 0).slice(0, 3);
  const more = similarTo(products.filter((x) => !look.includes(x)), [p], 4);
  const department = departmentsIn(products).length > 1 ? departmentOf(p.category) : undefined;
  /* The first sentence is set large, the rest to be read */
  const [, lead, rest] = (about.description ?? `${p.name}, in ${p.fabric.toLowerCase()}.`).match(/^([^]+?[.!?])(?:\s+([^]+))?$/) ?? ["", about.description];
  const maker = known(store.business.manufacturer);
  const tryOut = canBuild(slots(products)) && outfitHref(p);

  return (
    <>
      {searchOpen && !p.sample && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: factsOf(p, about.description, reviews) }} />}
      <div className="wrap"><nav className="crumbs" aria-label="Breadcrumb"><ol><li><Link href="/">Home</Link></li><li><Link href={department ? departmentHref(department) : "/shop"}>{department?.name ?? "Clothing"}</Link></li><li><Link href={`/shop?category=${slugify(p.category)}`}>{p.category}</Link></li><li aria-current="page">{p.name}</li></ol></nav></div>
      <ProductView product={p} rating={reviews} care={about.care ?? CARE_FOR[p.category] ?? CARE[p.fabric] ?? DRY_CLEAN} cloth={!CARE_FOR[p.category]}>
        <section className="wrap facts" aria-label="Product information">
          <div><h2 className="sr">Description</h2><p className="facts-lead">{lead}</p>{rest && <p>{rest}</p>}</div>
          <div><h2>Details</h2><dl>{p.brand && <><dt>Brand</dt><dd>{p.brand}</dd></>}<dt>Country of origin</dt><dd>India</dd><dt>Net quantity</dt><dd>{quantity(p)}</dd><dt>Style code</dt><dd>{p.sample && "SAMPLE-"}{p.id.toUpperCase()}</dd>{maker && <><dt>Made by</dt><dd>{maker}</dd></>}</dl></div>
          <div id="returns"><h2>Returns</h2><p>Unworn, with tags, within {store.returnDays} days. We collect it from your address. Refunds go back to the way you paid; Cash on Delivery orders are refunded to your UPI ID. <Link className="link" href="/returns">Full returns policy</Link></p></div>
        </section>
      </ProductView>

      <Reviews reviews={reviews} product={p} />

      {look.length > 0 && <section className="wrap section look">
        <div className="look-text"><h2>Complete the look</h2>{picked.length > 0 && <p>{text}</p>}{tryOut && <Link className="link" href={tryOut}>Try it in an outfit</Link>}</div>
        <div className="look-row">{look.map((x) => <ProductCard key={x.id} product={x} />)}</div>
      </section>}
      {more.length > 1 && <section className="wrap section" id="more" aria-labelledby="more-title">
        <div className="head-row"><h2 id="more-title">More like this</h2><Link className="link" href={`/shop?category=${slugify(p.category)}`}>All {p.category.toLowerCase()}</Link></div>
        <div className="best-grid">{more.map((x) => <ProductCard key={x.id} product={x} />)}</div>
      </section>}
      <Recent now={p.id} />
    </>
  );
}

function Reviews({ reviews: r, product: p }: { reviews: ReviewSummary | null; product: Product }) {
  return (
    <section className={r ? "wrap section revs" : "wrap section revs is-none"} id="reviews">
      <div className="revs-sum">
        <h2>Reviews</h2>
        {r && (
          <>
            <p className="avg"><b>{r.average}</b> out of 5<br /><span>{reviewCount(r)}</span></p>
            <ul className="bars">{[5, 4, 3, 2, 1].map((s) => <li key={s}><span>{s}<span className="sr"> stars: </span></span><i style={{ "--w": `${(r.counts[s] / r.total) * 100}%` } as React.CSSProperties} /><span>{r.counts[s]}</span></li>)}</ul>
            {!r.sample && <p className="note">Only people who bought it here can review it. We read each review first, and show criticism too.</p>}
          </>
        )}
      </div>
      {r ? (
        <ul className="revs-list">{r.items.map((x, i) => (
          <li key={i}>
            <div><Stars stars={x.stars} />{x.text && <p className="words">{x.text}</p>}<p className="note">{r.sample ? "Sample customer" : "Customer"}, {x.city}, {x.date}. Bought {sizeText(x.size)}.</p></div>
            {x.hasPhoto && <Photo label="Customer photo" alt={`${p.name} in size ${x.size}. Sample picture`} photo={picturesOf(p, p.colours[i % p.colours.length])[i % 2 ? 1 : 2]} sizes="120px" />}
          </li>
        ))}{r.total > r.items.length && !r.sample && <li className="note">These are the newest {r.items.length} of {r.total}.</li>}</ul>
      ) : <p className="revs-none">No one has reviewed this yet. Only customers who bought it can leave a review.</p>}
    </section>
  );
}
