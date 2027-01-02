import { inStockIn, leadColour } from "./format.ts";
import { pictureOf } from "./pictures.ts";
import type { Product, ProductPhoto } from "./types.ts";

/* A page with many rows shows the same piece more than once: it is new, on sale and liked at the same time. Each time it stands there in another of its colours,
   so nobody sees one photo again and again. A piece with no other colour left keeps the one it always has. */

export function spread(shown: (ProductPhoto | undefined)[]) {
  const seen = new Set(shown.flatMap((photo) => photo?.src ?? []));
  return (p: Product): string => {
    const ready = p.colours.filter((c) => inStockIn(p, c) && pictureOf(p, c));
    const colour = ready.find((c) => !seen.has(pictureOf(p, c)!.src)) ?? ready[0] ?? leadColour(p), photo = pictureOf(p, colour);
    if (photo) seen.add(photo.src);
    return colour;
  };
}
