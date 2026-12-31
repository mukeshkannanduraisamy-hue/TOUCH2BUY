import type { Kind } from "./cloth-gl.ts";
import { leadColour, plural } from "./format.ts";
import { lowest } from "./menu.ts";
import { picturesOf } from "./pictures.ts";
import type { Product, ProductPhoto } from "./types.ts";

/* The cloths the home page tells about: what is true of the cloth itself, not of one product. */
const CLOTHS: { fabric: Kind; says: string; face: [id: string, colour: string, picture: number] }[] = [
  { fabric: "Silk", says: "Holds a pleat, and catches the light on every fold. Made for the days people take photos.", face: ["p05", "Maroon", 2] },
  { fabric: "Cotton", says: "Lets air through when it is hot, and gets softer with every wash. Prints and checks sit best on it.", face: ["p01", "Indigo", 2] },
  { fabric: "Linen", says: "Spun from flax. It dries fast and stays cool, and its creases are part of how it looks.", face: ["p14", "Olive", 1] },
];

export type Cloth = { fabric: Kind; says: string; href: string; count: string; from: string; piece: string; photo: ProductPhoto };

/** Only cloths with at least two pieces for sale and a picture. */
export const clothsOf = (products: Product[]): Cloth[] => CLOTHS.flatMap(({ fabric, says, face: [id, colour, at] }) => {
  const list = products.filter((p) => p.fabric === fabric);
  const face = list.find((p) => p.id === id && p.colours.includes(colour)), piece = face ?? list.find((p) => picturesOf(p, leadColour(p)).length);
  const pictures = piece ? picturesOf(piece, face ? colour : leadColour(piece)) : [];
  const photo = pictures[face ? at : 0] ?? pictures[0];
  return list.length > 1 && piece && photo ? [{ fabric, says, href: `/shop?fabric=${fabric.toLowerCase()}`, count: plural(list.length, "style", "styles"), from: lowest(list), piece: piece.name, photo }] : [];
});
