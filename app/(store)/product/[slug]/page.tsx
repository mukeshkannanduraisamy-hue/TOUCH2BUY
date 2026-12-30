import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Photo, Stars } from "@/components/bits";
import { ProductCard } from "@/components/ProductCard";
import { ProductView } from "@/components/ProductView";
import { SoonButton } from "@/components/SoonButton";
import { getProduct, getProducts, getReviews } from "@/lib/catalogue";
import { store } from "@/lib/config";
import { slugify } from "@/lib/format";
import type { Product, ReviewSummary } from "@/lib/types";

export async function generateStaticParams() {
  return (await getProducts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p ? { title: p.name, description: `${p.name}. ${p.fabric}, in ${p.colours.join(", ").toLowerCase()}.` } : { title: "Product not found" };
}

const CARE: Record<string, string> = {
  Cotton: "Machine wash cold with similar colours. Dry in shade. Warm iron on the reverse.",
  Mulmul: "Hand wash cold. Dry in shade. Iron while slightly damp.",
  Linen: "Machine wash cold on gentle. Dry in shade. Hot iron while damp.",
  "Cotton blend": "Machine wash cold. Dry flat. Do not iron on the rib.",
  Viscose: "Hand wash cold. Do not wring. Cool iron.",
};
const DRY_CLEAN = "Dry clean only. Store folded in the cotton bag provided, away from direct light.";

/* Sample copy for the one product written up in full. Real text comes from the product sheet. */
const FEATURED = {
  id: "p01",
  about: "A floor-skimming Anarkali cut from sixteen panels of 60s cotton, printed with a small buta and a wider border at the hem. Side pockets, back zip, and a 2.3 m dupatta in the same print.",
  look: ["p23", "p21", "p30"],
  lookText: "The palazzo or the wide-leg trousers sit well under the Anarkali. Swap in the rust dupatta for contrast.",
};

const quantity = (p: Product) =>
  p.id === FEATURED.id ? "1 kurta, 1 dupatta" : p.category === "Sarees" ? "1 saree with blouse piece" : / set|lehenga/i.test(p.name) ? "1 set" : "1 piece";

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [reviews, products] = await Promise.all([getReviews(p.id), getProducts()]);
  const featured = p.id === FEATURED.id;
  const look = (featured ? FEATURED.look : ["p21", "p29", "p17", "p30"]).filter((id) => id !== p.id).slice(0, 3).flatMap((id) => products.find((x) => x.id === id) ?? []);

  return (
    <>
      <div className="wrap"><nav className="crumbs" aria-label="Breadcrumb"><ol><li><Link href="/">Home</Link></li><li><Link href="/shop">Women</Link></li><li><Link href={`/shop?category=${slugify(p.category)}`}>{p.category}</Link></li><li aria-current="page">{p.name}</li></ol></nav></div>
      <ProductView product={p} rating={reviews} />

      <section className="wrap facts" aria-label="Product information">
        <div><h2>Description</h2><p>{featured ? FEATURED.about : `${p.name}. The full description, with cut, length and details, will come from your product sheet.`}</p></div>
        <div><h2>Fabric and care</h2><p>{featured ? "100% cotton, lined to the knee" : p.fabric}. {CARE[p.fabric] ?? DRY_CLEAN}</p></div>
        <div id="returns"><h2>Returns</h2><p>Unworn, with tags, within {store.returnDays} days. We collect it from your address. Refunds go back to the way you paid; Cash on Delivery orders are refunded to your UPI ID. <SoonButton page="returns policy" className="link">Full returns policy</SoonButton></p></div>
        <div><h2>Details</h2><dl><dt>Country of origin</dt><dd>India</dd><dt>Net quantity</dt><dd>{quantity(p)}</dd><dt>Product code</dt><dd>SAMPLE-{p.id.toUpperCase()}</dd><dt>Made by</dt><dd>{store.business.manufacturer}</dd></dl></div>
      </section>

      <Reviews reviews={reviews} />

      <section className="wrap section look">
        <div className="look-text"><h2>Complete the look</h2><p>{featured ? FEATURED.lookText : "Pieces that go with this one."}</p></div>
        <div className="look-row">{look.map((x) => <ProductCard key={x.id} product={x} />)}</div>
      </section>
    </>
  );
}

function Reviews({ reviews: r }: { reviews: ReviewSummary | null }) {
  return (
    <section className="wrap section revs" id="reviews">
      <div className="revs-sum">
        <h2>Reviews</h2>
        {r && (
          <>
            <p className="avg"><b>{r.average}</b> out of 5<br /><span>{r.total} sample reviews</span></p>
            <ul className="bars">{[5, 4, 3, 2, 1].map((s) => <li key={s}><span>{s}<span className="sr"> stars: </span></span><i style={{ "--w": `${(r.counts[s] / r.total) * 100}%` } as React.CSSProperties} /><span>{r.counts[s]}</span></li>)}</ul>
          </>
        )}
      </div>
      {r ? (
        <ul className="revs-list">{r.items.map((x) => (
          <li key={x.date}>
            <div><Stars stars={x.stars} /><p>{x.text}</p><p className="note">Sample customer, {x.city}, {x.date}. Bought size {x.size}.</p></div>
            {x.hasPhoto && <Photo label="Customer photo" alt={`Customer photo of the kurta in size ${x.size}`} />}
          </li>
        ))}</ul>
      ) : <p className="revs-none">No one has reviewed this yet. Only customers who bought it can leave a review.</p>}
    </section>
  );
}
