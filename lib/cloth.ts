import type { Kind } from "./cloth-gl.ts";
import { plural } from "./format.ts";
import { lowest } from "./menu.ts";
import { CLOTH_PHOTO, type Scene } from "./scenes.ts";
import type { Product } from "./types.ts";

/* The cloths the home page tells about: what is true of the cloth itself, not of one product. */
const CLOTHS: { fabric: Kind; says: string }[] = [
  { fabric: "Silk", says: "Holds a pleat, and catches the light on every fold. Made for the days people take photos." },
  { fabric: "Cotton", says: "Lets air through when it is hot, and gets softer with every wash. Prints and checks sit best on it." },
  { fabric: "Linen", says: "Spun from flax. It dries fast and stays cool, and its creases are part of how it looks." },
];

export type Cloth = { fabric: Kind; says: string; href: string; count: string; from: string; photo: Scene };

/** Only cloths with at least two pieces for sale. */
export const clothsOf = (products: Product[]): Cloth[] => CLOTHS.flatMap(({ fabric, says }) => {
  const list = products.filter((p) => p.fabric === fabric);
  return list.length > 1 ? [{ fabric, says, href: `/shop?fabric=${fabric.toLowerCase()}`, count: plural(list.length, "style", "styles"), from: lowest(list), photo: CLOTH_PHOTO[fabric] }] : [];
});
