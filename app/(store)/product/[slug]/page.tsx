import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Stars } from "@/components/bits";
import { ProductCard } from "@/components/ProductCard";
import { ProductView } from "@/components/ProductView";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import { getAbout, getProduct, getProducts, getReviews } from "@/lib/catalogue";
import { store } from "@/lib/config";
import { isFreeSize, slugify } from "@/lib/format";
import type { Product, ReviewSummary } from "@/lib/types";
import ProductSkeleton from "./skeleton";

export async function generateStaticParams() {
  return (await getProducts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p
    ? { title: p.name, description: p.description ?? `${p.name}. ${p.fabric}, in ${p.colours.join(", ").toLowerCase()}.` }
    : { title: "Product not found" };
}

const CARE: Record<string, string> = {
  Cotton: "Machine wash cold with similar colours. Dry in shade. Warm iron on reverse.",
  Mulmul: "Hand wash cold. Dry in shade. Iron while slightly damp.",
  Linen: "Machine wash cold on gentle cycle. Dry in shade. Steam or warm iron.",
  "Cotton blend": "Machine wash cold. Dry flat. Do not iron directly on embroidery or prints.",
  Viscose: "Hand wash cold. Do not wring. Cool iron.",
};
const DRY_CLEAN = "Dry clean recommended. Store folded in a breathable cotton bag away from direct light.";

const quantity = (p: Product) =>
  p.netQuantity
    ? p.netQuantity
    : /with dupatta/i.test(p.name)
      ? "1 kurta, 1 dupatta"
      : p.category === "Sarees"
        ? "1 saree with unstitched blouse piece"
        : /set|lehenga/i.test(p.name)
          ? "1 set"
          : "1 piece";

export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductBody params={params} />
    </Suspense>
  );
}

async function ProductBody({ params }: Pick<PageProps<"/product/[slug]">, "params">) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [reviews, products] = await Promise.all([getReviews(p.id), getProducts()]);
  const related = products
    .filter((x) => x.id !== p.id && (x.category === p.category || (p.department && x.department === p.department)))
    .slice(0, 4);

  return (
    <>
      <div className="wrap page" style={{ paddingBottom: 0 }}>
        <nav className="crumbs" aria-label="Breadcrumb">
          <ol>
            <li><Link href="/">Home</Link></li>
            {p.department && <li><Link href={`/shop?department=${slugify(p.department)}`}>{p.department}</Link></li>}
            <li><Link href={`/shop?category=${slugify(p.category)}`}>{p.category}</Link></li>
            <li aria-current="page">{p.name}</li>
          </ol>
        </nav>
      </div>

      <ProductView product={p} rating={reviews} />

      <section className="wrap facts" aria-label="Product information">
        <div>
          <h2>Description</h2>
          <p>{p.description ?? getAbout(p.id) ?? `${p.name}, crafted in ${p.fabric.toLowerCase()}.`}</p>
        </div>
        <div>
          <h2>Fabric &amp; care</h2>
          <p>{p.fabric}. {p.care ?? CARE[p.fabric] ?? DRY_CLEAN}</p>
        </div>
        <div id="returns">
          <h2>Delivery &amp; returns</h2>
          <p>
            Unworn, with original tags, within {store.returnDays} days of delivery. Doorstep pickup arranged where serviceable.{" "}
            <Link className="link" href="/returns">Returns policy</Link>
          </p>
        </div>
        <div>
          <h2>Specifications</h2>
          <dl>
            {p.brand && <><dt>Brand</dt><dd>{p.brand}</dd></>}
            {p.fit && <><dt>Fit</dt><dd>{p.fit}</dd></>}
            <dt>Net qty</dt><dd>{quantity(p)}</dd>
            <dt>SKU root</dt><dd>{p.skuRoot ?? p.id.toUpperCase()}</dd>
            {p.hsn && <><dt>HSN</dt><dd>{p.hsn}{p.gst ? ` (GST ${p.gst}%)` : ""}</dd></>}
            <dt>Origin</dt><dd>India</dd>
            {!isFreeSize(p) && <><dt>Model note</dt><dd>Demo sizing reference</dd></>}
          </dl>
        </div>
      </section>

      <Reviews reviews={reviews} />

      <section className="wrap section look">
        <div className="head-row">
          <div>
            <p className="kicker">More to explore</p>
            <h2>Related styles</h2>
          </div>
          <Link className="link" href={`/shop?category=${slugify(p.category)}`}>See all {p.category}</Link>
        </div>
        <div className="look-row">
          {related.map((x) => <ProductCard key={x.id} product={x} />)}
        </div>
      </section>

      <RecentlyViewed currentId={p.id} />
    </>
  );
}

function Reviews({ reviews: r }: { reviews: ReviewSummary | null }) {
  return (
    <section className="wrap section revs" id="reviews">
      <div>
        <h2 style={{ fontSize: 28 }}>Customer reviews</h2>
        <p className="note" style={{ marginTop: 6 }}>DEMO DATA — simulated sample reviews only.</p>
        {r && (
          <>
            <p className="avg" style={{ marginTop: 14 }}>
              <b>{r.average}</b> out of 5<br />
              <span className="note">{r.total} demo reviews</span>
            </p>
            <ul className="bars">
              {[5, 4, 3, 2, 1].map((s) => (
                <li key={s}>
                  <span>{s}★</span>
                  <i style={{ "--w": `${((r.counts[s] ?? 0) / Math.max(1, r.total)) * 100}%` } as React.CSSProperties} />
                  <span className="note">{r.counts[s] ?? 0}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      {r ? (
        <ul className="rev-list">
          {r.items.map((x, i) => (
            <li key={`${x.date}-${x.city}-${i}`}>
              <Stars stars={x.stars} />
              {x.title && <b style={{ fontSize: 15 }}>{x.title}</b>}
              <p>{x.text}</p>
              <p className="note">DEMO reviewer ({x.author ?? "Sample"}), {x.city} · {x.date} · Bought {x.size}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="note">No demo reviews recorded for this product yet.</p>
      )}
    </section>
  );
}
