/* Three letters for each colour. Green and grey begin alike, so they have letters of their own: two products must never share a code. */
const SHORT: Record<string, string> = { Green: "GRN", Grey: "GRY" };
/** The product's code for one colour and size, for labels and the stock list: P01-IND-M. */
export const skuOf = (v: { productId: string; colour: string; size: string }) => `${v.productId}-${SHORT[v.colour] ?? v.colour.slice(0, 3)}-${v.size === "Free size" ? "FS" : v.size.replace(" years", "Y").replace(" ", "")}`.toUpperCase();
