/* The stock photos that stand in for some of the sample products, by product and colour. The others have pictures made with AI, see pictures.ts. They are free photos from Pexels, chosen and cropped for this shop.
   Each one is listed with its photographer, its address and its licence in docs/IMAGE_LIBRARY.md. They show clothes like these, never a piece from the shop's own stock.
   A file is called public/images/products/<product>-<name>-<colour>[-<view>].webp, and the view is what is written here. */
export const VIEWS: Record<string, string> = { "": "", 2: "another view", 3: "a third view", detail: "close-up", back: "seen from behind", hem: "the hem", worn: "with the shirt" };
export const SHOTS: Record<string, [name: string, views: Record<string, string[]>]> = {
  p10: ["mirror-work-lehenga", { Teal: ["", "detail", "hem"] }],
  p11: ["block-print-lehenga", { Ivory: ["", "2", "detail"] }],
  p13: ["tiered-cotton-dress", { White: ["", "detail"] }],
  p16: ["fitted-midi-dress", { Black: ["", "detail"] }],
  p17: ["oversized-poplin-shirt", { White: ["", "2", "detail"] }],
  p18: ["rib-knit-top", { Sage: ["", "detail"] }],
  p19: ["schiffli-blouse", { White: ["", "detail"] }],
  p21: ["wide-leg-trousers", { Ivory: ["", "detail"], Beige: ["back", "detail"] }],
  p22: ["tailored-trousers", { Black: ["", "detail"], Grey: ["", "detail"] }],
  p24: ["high-rise-linen-trousers", { Ivory: ["", "detail"] }],
  p26: ["linen-waistcoat-set", { Beige: ["", "detail"] }],
  p28: ["embroidered-kurta-set", { Mustard: ["", "detail"], Rose: ["", "detail"], Green: [""], Blue: [""], Lilac: [""] }],
  p30: ["phulkari-dupatta", { Indigo: ["", "detail"] }],
  p32: ["bridal-saree", { Gold: ["", "2", "detail"] }],
  p33: ["mens-cotton-kurta", { White: ["", "detail"], Indigo: [""], Beige: ["", "detail"], Black: ["", "detail"] }],
  p34: ["mens-kurta-set", { Mustard: ["", "2", "3"], Ivory: ["", "detail"] }],
  p35: ["mens-printed-shirt", { White: ["", "detail"] }],
  p36: ["mens-linen-shirt", { Beige: ["", "detail"], White: ["", "detail"], Blue: ["", "detail"] }],
  p37: ["mens-t-shirt", { Black: ["", "2"], White: ["", "detail"] }],
  p38: ["mens-linen-trousers", { Beige: ["", "worn", "detail"] }],
  p39: ["boys-kurta-set", { Mustard: ["", "detail"] }],
  p40: ["girls-lehenga-set", { Rose: ["", "detail"], Mustard: ["", "detail"] }],
  p41: ["girls-cotton-dress", { Red: ["", "detail"], White: [""] }],
  p42: ["kids-t-shirt", { White: [""], Black: [""] }],
  p43: ["jhumka-earrings", { Gold: ["", "detail"], Silver: ["", "detail"] }],
  p44: ["cotton-tote-bag", { Maroon: ["", "detail"], Ivory: ["", "detail"] }],
  p45: ["beaded-clutch", { Gold: ["", "detail"] }],
};
