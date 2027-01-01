import { totalStock } from "./format.ts";
import { siteUrl } from "./site.ts";
import type { Product, ReviewSummary } from "./types.ts";

/** A photo from the office in a size for sharing. Those are JPEGs, and the picture service leaves them one for an app that does not ask for anything newer. */
const plainPicture = (src: string) => `${siteUrl}/_next/image?url=${encodeURIComponent(src)}&w=828&q=75`;

/** The photo for when a product is shared. A sample has none, and the shop's own picture takes its place. */
export function sharedPicture(p: Product) {
  const photo = p.photos?.find((x) => !x.colour || x.colour === p.colours[0]) ?? p.photos?.[0];
  return photo && { url: plainPicture(photo.src), alt: photo.alt };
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
