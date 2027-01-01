import { totalStock } from "./format.ts";
import { pictureOf } from "./pictures.ts";
import { siteUrl } from "./site.ts";
import type { Product, ReviewSummary } from "./types.ts";

/** A picture as a file that every app can open: the picture service answers with a JPEG to those that do not ask for anything newer. */
const plainPicture = (src: string) => `${siteUrl}/_next/image?url=${encodeURIComponent(src)}&w=828&q=75`;

/** The picture for when a product is shared. A drawing is left out, and the shop's own picture takes its place. */
export function sharedPicture(p: Product) {
  const photo = pictureOf(p, p.colours[0]);
  return photo && !photo.src.endsWith(".svg") ? { url: plainPicture(photo.src), alt: photo.alt } : undefined;
}

/** What a search engine may show beside the link: price, stock and stars, the same as on the page. Only for real products, and only stars that customers gave. */
export function factsOf(p: Product, description: string | null, reviews: ReviewSummary | null) {
  const photos = (p.photos ?? []).map((x) => plainPicture(x.src));
  return JSON.stringify({
    "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.id, category: p.category, material: p.fabric, color: p.colours.join(", "), ...(description && { description }), ...(photos.length && { image: photos }), ...(p.brand && { brand: { "@type": "Brand", name: p.brand } }),
    offers: { "@type": "Offer", url: `${siteUrl}/product/${p.slug}`, priceCurrency: "INR", price: p.price, availability: `https://schema.org/${totalStock(p) > 0 ? "InStock" : "OutOfStock"}`, itemCondition: "https://schema.org/NewCondition" },
    ...(reviews && !reviews.sample && { aggregateRating: { "@type": "AggregateRating", ratingValue: reviews.average, reviewCount: reviews.total } }),
  }).replaceAll("<", "\\u003c");
}
