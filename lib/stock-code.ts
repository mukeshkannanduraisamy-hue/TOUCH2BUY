/** The product's code for one colour and size, for labels and the stock list: P01-IND-M. */
export const skuOf = (v: { productId: string; colour: string; size: string }) => `${v.productId}-${v.colour.slice(0, 3)}-${v.size === "Free size" ? "FS" : v.size.replace(" years", "Y")}`.toUpperCase();
