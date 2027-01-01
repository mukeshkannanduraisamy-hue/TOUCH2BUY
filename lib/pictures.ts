import { SHOTS, VIEWS } from "./sample-photos.ts";
import type { Product, ProductPhoto } from "./types.ts";

/* Which pictures a product shows: its own photos in that colour when it has some, otherwise, for a sample product, the stock photos that stand in for it,
   otherwise none, and a plain labelled box takes their place. A stock photo is never presented as a photo of the product. */

type Pictured = Pick<Product, "id" | "name" | "photos" | "sample">;

/** Where the photos that come with the shop are. */
export const image = (name: string) => `/images/${name}.webp`;
export const isStock = (photo?: ProductPhoto) => Boolean(photo?.src.startsWith("/images/"));
/** What to say beside one. */
export const STOCK_NOTE = "Stock photos from Pexels, standing in for the product.";

export function picturesOf(p: Pictured, colour: string): ProductPhoto[] {
  const own = p.photos?.filter((x) => !x.colour || x.colour === colour);
  if (own?.length) return own;
  const [name, colours] = (p.sample?.includes(colour) && SHOTS[p.id]) || [], shade = colour.toLowerCase();
  return (colours?.[colour] ?? []).map((view) => ({ src: image(`products/${p.id}-${name}-${shade}${view && `-${view}`}`), alt: `${p.name} in ${shade}${view && `, ${VIEWS[view]}`}. Stock photo` }));
}
export const pictureOf = (p: Pictured, colour: string): ProductPhoto | undefined => picturesOf(p, colour)[0];
