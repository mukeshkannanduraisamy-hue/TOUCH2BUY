/* Sample data. Every product, price, stock level, pincode rule and review here is invented. The names and colours follow the stock photos
   in public/images/products (see lib/sample-photos.ts), so what a page says is what its picture shows.
   npm run db:setup puts it into an empty database. Without a database, the store shows it as it is. */
import type { Product, Review } from "./types";

type Row = Omit<Product, "stock"> & { sizes: Record<string, number> };

const rows: Row[] = [
  { id: "p01", slug: "vine-print-cotton-anarkali-kurta-with-dupatta", name: "Vine-print cotton Anarkali kurta with dupatta", category: "Kurtas", fabric: "Cotton", occasions: ["Festive", "Casual"], price: 1899, mrp: 2699, colours: ["Ivory"], sizes: {"XS": 6, "S": 2, "M": 14, "L": 9, "XL": 0, "XXL": 5}, bestRank: 1 },
  { id: "p02", slug: "cotton-kurta-with-three-quarter-sleeves", name: "Cotton kurta with three-quarter sleeves", category: "Kurtas", fabric: "Cotton", occasions: ["Office", "Casual"], price: 799, colours: ["Ivory", "Indigo", "Mustard"], sizes: {"XS": 12, "S": 20, "M": 18, "L": 16, "XL": 9, "XXL": 4}, bestRank: 2 },
  { id: "p03", slug: "chikankari-georgette-kurta-with-cotton-lining", name: "Chikankari georgette kurta with cotton lining", category: "Kurtas", fabric: "Georgette", occasions: ["Festive", "Office"], price: 1499, mrp: 1999, colours: ["White", "Rose"], sizes: {"XS": 0, "S": 5, "M": 7, "L": 3, "XL": 4, "XXL": 0} },
  { id: "p04", slug: "flared-a-line-kurta", name: "Flared A-line kurta", category: "Kurtas", fabric: "Cotton", occasions: ["Casual", "Festive"], price: 999, colours: ["White", "Lilac"], sizes: {"XS": 8, "S": 11, "M": 10, "L": 7, "XL": 5, "XXL": 0}, newRank: 3 },
  { id: "p05", slug: "kanchipuram-silk-saree-with-zari-border", name: "Kanchipuram silk saree with zari border", category: "Sarees", fabric: "Silk", occasions: ["Wedding", "Festive"], price: 8499, colours: ["Red", "Green", "Rose"], sizes: {"Free size": 7}, bestRank: 3 },
  { id: "p06", slug: "handloom-cotton-saree-with-silver-thread", name: "Handloom cotton saree with silver thread", category: "Sarees", fabric: "Cotton", occasions: ["Office", "Casual"], price: 1299, colours: ["Green", "Indigo"], sizes: {"Free size": 11}, newRank: 1 },
  { id: "p07", slug: "soft-cotton-saree-with-woven-zari-border-and-running-blouse-piece", name: "Soft cotton saree with woven zari border and running blouse piece", category: "Sarees", fabric: "Cotton", occasions: ["Office", "Festive"], price: 1799, mrp: 2299, colours: ["Maroon", "Ivory"], sizes: {"Free size": 8}, newRank: 5 },
  { id: "p08", slug: "banarasi-silk-blend-saree", name: "Banarasi silk-blend saree", category: "Sarees", fabric: "Silk blend", occasions: ["Wedding", "Festive"], price: 3499, mrp: 4999, colours: ["Red"], sizes: {"Free size": 2} },
  { id: "p09", slug: "printed-linen-saree", name: "Printed linen saree", category: "Sarees", fabric: "Linen", occasions: ["Office", "Party"], price: 2499, colours: ["Blue", "Ivory"], sizes: {"Free size": 9} },
  { id: "p10", slug: "mirror-work-lehenga-set-with-net-dupatta", name: "Mirror-work lehenga set with net dupatta", category: "Lehengas", fabric: "Georgette", occasions: ["Wedding", "Party"], price: 6999, mrp: 8999, colours: ["Teal"], sizes: {"XS": 0, "S": 3, "M": 4, "L": 4, "XL": 2, "XXL": 0} },
  { id: "p11", slug: "block-print-cotton-lehenga-with-crop-blouse", name: "Block-print cotton lehenga with crop blouse", category: "Lehengas", fabric: "Cotton", occasions: ["Festive"], price: 3299, colours: ["Ivory"], sizes: {"XS": 4, "S": 6, "M": 6, "L": 5, "XL": 0, "XXL": 0} },
  { id: "p12", slug: "raw-silk-lehenga-with-embroidered-blouse-and-matching-dupatta", name: "Raw silk lehenga with embroidered blouse and matching dupatta", category: "Lehengas", fabric: "Silk", occasions: ["Wedding"], price: 12499, colours: ["Rose", "Maroon"], sizes: {"XS": 0, "S": 1, "M": 1, "L": 0, "XL": 0, "XXL": 0} },
  { id: "p13", slug: "tiered-cotton-midi-dress", name: "Tiered cotton midi dress", category: "Dresses", fabric: "Cotton", occasions: ["Casual"], price: 1599, colours: ["White"], sizes: {"XS": 7, "S": 9, "M": 12, "L": 8, "XL": 6, "XXL": 3} },
  { id: "p14", slug: "linen-dress-with-rope-belt", name: "Linen dress with rope belt", category: "Dresses", fabric: "Linen", occasions: ["Office", "Casual"], price: 2199, colours: ["Olive"], sizes: {"XS": 5, "S": 7, "M": 7, "L": 6, "XL": 3, "XXL": 0}, newRank: 4 },
  { id: "p15", slug: "palm-print-wrap-dress", name: "Palm-print wrap dress", category: "Dresses", fabric: "Cotton", occasions: ["Casual", "Party"], price: 1699, mrp: 2199, colours: ["Mustard"], sizes: {"XS": 3, "S": 6, "M": 0, "L": 4, "XL": 4, "XXL": 0}, bestRank: 5 },
  { id: "p16", slug: "fitted-midi-dress-with-wide-straps", name: "Fitted midi dress with wide straps", category: "Dresses", fabric: "Viscose", occasions: ["Party"], price: 1899, colours: ["Black"], sizes: {"XS": 5, "S": 5, "M": 6, "L": 0, "XL": 0, "XXL": 0} },
  { id: "p17", slug: "oversized-poplin-shirt", name: "Oversized poplin shirt", category: "Tops", fabric: "Cotton", occasions: ["Office", "Casual"], price: 1099, colours: ["White"], sizes: {"XS": 9, "S": 14, "M": 15, "L": 11, "XL": 7, "XXL": 6} },
  { id: "p18", slug: "strappy-rib-knit-top", name: "Strappy rib-knit top", category: "Tops", fabric: "Cotton blend", occasions: ["Casual"], price: 599, mrp: 799, colours: ["Sage"], sizes: {"XS": 13, "S": 18, "M": 16, "L": 10, "XL": 0, "XXL": 0} },
  { id: "p19", slug: "schiffli-cotton-blouse", name: "Schiffli cotton blouse", category: "Tops", fabric: "Cotton", occasions: ["Casual", "Office"], price: 899, colours: ["White"], sizes: {"XS": 0, "S": 0, "M": 0, "L": 0, "XL": 0, "XXL": 0} },
  { id: "p20", slug: "boxy-linen-blend-shirt", name: "Boxy linen-blend shirt", category: "Tops", fabric: "Linen", occasions: ["Casual", "Office"], price: 1299, mrp: 1599, colours: ["Beige"], sizes: {"XS": 6, "S": 8, "M": 8, "L": 8, "XL": 5, "XXL": 2} },
  { id: "p21", slug: "wide-leg-cotton-trousers", name: "Wide-leg cotton trousers", category: "Trousers", fabric: "Cotton", occasions: ["Casual", "Office"], price: 1199, colours: ["Ivory", "Beige"], sizes: {"XS": 8, "S": 10, "M": 12, "L": 9, "XL": 7, "XXL": 4} },
  { id: "p22", slug: "straight-tailored-trousers", name: "Straight tailored trousers", category: "Trousers", fabric: "Viscose", occasions: ["Office"], price: 1499, colours: ["Black", "Grey"], sizes: {"XS": 6, "S": 9, "M": 9, "L": 9, "XL": 6, "XXL": 5} },
  { id: "p23", slug: "printed-rayon-palazzo", name: "Printed rayon palazzo", category: "Trousers", fabric: "Viscose", occasions: ["Casual", "Festive"], price: 899, mrp: 1199, colours: ["Mustard", "Rust", "Sage", "Black", "Green"], sizes: {"XS": 0, "S": 12, "M": 12, "L": 10, "XL": 8, "XXL": 8}, bestRank: 4 },
  { id: "p24", slug: "high-rise-linen-trousers", name: "High-rise linen trousers", category: "Trousers", fabric: "Linen", occasions: ["Office", "Casual"], price: 1799, colours: ["Ivory"], sizes: {"XS": 4, "S": 6, "M": 0, "L": 5, "XL": 3, "XXL": 0} },
  { id: "p25", slug: "cotton-co-ord-set-shirt-and-trousers", name: "Cotton co-ord set, shirt and trousers", category: "Co-ord sets", fabric: "Cotton", occasions: ["Casual"], price: 2299, mrp: 2899, colours: ["Green", "Brown"], sizes: {"XS": 5, "S": 7, "M": 9, "L": 6, "XL": 4, "XXL": 0}, newRank: 2 },
  { id: "p26", slug: "linen-waistcoat-and-trouser-set", name: "Linen waistcoat and trouser set", category: "Co-ord sets", fabric: "Linen", occasions: ["Office", "Party"], price: 2999, colours: ["Beige"], sizes: {"XS": 3, "S": 4, "M": 4, "L": 3, "XL": 0, "XXL": 0} },
  { id: "p27", slug: "embroidered-velvet-kurta", name: "Embroidered velvet kurta", category: "Kurtas", fabric: "Velvet", occasions: ["Wedding", "Party"], price: 2799, mrp: 3999, colours: ["Maroon"], sizes: {"XS": 0, "S": 4, "M": 6, "L": 6, "XL": 5, "XXL": 3} },
  { id: "p28", slug: "embroidered-cotton-silk-kurta-set-with-dupatta", name: "Embroidered cotton-silk kurta set with dupatta", category: "Kurtas", fabric: "Silk blend", occasions: ["Wedding", "Festive"], price: 3199, colours: ["Mustard", "Rose", "Green", "Blue", "Lilac"], sizes: {"XS": 3, "S": 5, "M": 8, "L": 7, "XL": 4, "XXL": 0} },
  { id: "p29", slug: "dupatta-with-gold-border", name: "Dupatta with gold border", category: "Dupattas", fabric: "Silk blend", occasions: ["Wedding", "Festive"], price: 799, colours: ["Mustard", "Orange"], sizes: {"Free size": 15}, newRank: 6 },
  { id: "p30", slug: "embroidered-phulkari-dupatta", name: "Embroidered phulkari dupatta", category: "Dupattas", fabric: "Cotton", occasions: ["Casual", "Festive"], price: 699, colours: ["Indigo"], sizes: {"Free size": 22} },
  { id: "p31", slug: "georgette-saree-with-mirror-edge", name: "Georgette saree with mirror edge", category: "Sarees", fabric: "Georgette", occasions: ["Party", "Wedding"], price: 2899, mrp: 3899, colours: ["Black"], sizes: {"Free size": 5} },
  { id: "p32", slug: "bridal-kanchipuram-silk-saree-with-pure-zari-pallu", name: "Bridal Kanchipuram silk saree with pure zari pallu", category: "Sarees", fabric: "Silk", occasions: ["Wedding"], price: 42500, colours: ["Gold"], sizes: {"Free size": 3} },
  { id: "p33", slug: "mens-cotton-kurta-with-band-collar", name: "Men’s cotton kurta with band collar", category: "Men’s kurtas", fabric: "Cotton", occasions: ["Festive", "Casual"], price: 1299, colours: ["White", "Indigo", "Beige", "Black"], sizes: {"XS": 0, "S": 7, "M": 12, "L": 14, "XL": 9, "XXL": 5} },
  { id: "p34", slug: "mens-silk-blend-kurta-set-with-pyjama", name: "Men’s silk-blend kurta set with pyjama", category: "Men’s kurtas", fabric: "Silk blend", occasions: ["Wedding", "Festive"], price: 2999, mrp: 3799, colours: ["Mustard", "Ivory"], sizes: {"XS": 0, "S": 4, "M": 6, "L": 6, "XL": 3, "XXL": 2} },
  { id: "p35", slug: "mens-printed-short-sleeve-shirt", name: "Men’s printed short-sleeve shirt", category: "Men’s shirts", fabric: "Cotton", occasions: ["Casual", "Party"], price: 1399, colours: ["White"], sizes: {"XS": 0, "S": 8, "M": 11, "L": 10, "XL": 6, "XXL": 0} },
  { id: "p36", slug: "mens-linen-shirt", name: "Men’s linen shirt", category: "Men’s shirts", fabric: "Linen", occasions: ["Office", "Casual"], price: 1899, colours: ["Beige", "White", "Blue"], sizes: {"XS": 0, "S": 6, "M": 9, "L": 9, "XL": 7, "XXL": 4} },
  { id: "p37", slug: "mens-cotton-t-shirt", name: "Men’s cotton T-shirt", category: "Men’s T-shirts", fabric: "Cotton", occasions: ["Casual"], price: 599, colours: ["Black", "White"], sizes: {"XS": 0, "S": 15, "M": 22, "L": 20, "XL": 12, "XXL": 8} },
  { id: "p38", slug: "mens-pleated-linen-trousers", name: "Men’s pleated linen trousers", category: "Men’s trousers", fabric: "Linen", occasions: ["Office", "Casual"], price: 1999, colours: ["Beige"], sizes: {"XS": 0, "S": 5, "M": 8, "L": 8, "XL": 5, "XXL": 3} },
  { id: "p39", slug: "boys-kurta-set-with-printed-waistcoat", name: "Boys’ kurta set with printed waistcoat", category: "Kids’ festive wear", fabric: "Cotton", occasions: ["Festive", "Wedding"], price: 1199, colours: ["Mustard"], sizes: {"2-3 years": 5, "4-5 years": 8, "6-7 years": 8, "8-9 years": 6, "10-11 years": 2} },
  { id: "p40", slug: "girls-embroidered-lehenga-set", name: "Girls’ embroidered lehenga set", category: "Kids’ festive wear", fabric: "Cotton", occasions: ["Festive", "Wedding"], price: 1799, mrp: 2299, colours: ["Rose", "Mustard"], sizes: {"2-3 years": 3, "4-5 years": 6, "6-7 years": 7, "8-9 years": 5, "10-11 years": 0} },
  { id: "p41", slug: "girls-cotton-dress", name: "Girls’ cotton dress", category: "Kids’ everyday wear", fabric: "Cotton", occasions: ["Casual", "Party"], price: 899, colours: ["Red", "White"], sizes: {"2-3 years": 6, "4-5 years": 9, "6-7 years": 9, "8-9 years": 7, "10-11 years": 4} },
  { id: "p42", slug: "kids-cotton-t-shirt", name: "Kids’ cotton T-shirt", category: "Kids’ everyday wear", fabric: "Cotton", occasions: ["Casual"], price: 399, colours: ["White", "Black"], sizes: {"2-3 years": 10, "4-5 years": 14, "6-7 years": 14, "8-9 years": 11, "10-11 years": 8} },
  { id: "p43", slug: "jhumka-earrings", name: "Jhumka earrings", category: "Jewellery", fabric: "Brass", occasions: ["Festive", "Wedding"], price: 499, colours: ["Gold", "Silver"], sizes: {"Free size": 18} },
  { id: "p44", slug: "cotton-tote-bag", name: "Cotton tote bag", category: "Bags", fabric: "Cotton", occasions: ["Casual", "Office"], price: 599, colours: ["Maroon", "Ivory"], sizes: {"Free size": 16} },
  { id: "p45", slug: "beaded-evening-clutch", name: "Beaded evening clutch", category: "Bags", fabric: "Metal", occasions: ["Wedding", "Party"], price: 799, mrp: 999, colours: ["Gold"], sizes: {"Free size": 7} },
  { id: "p46", slug: "satin-shirt", name: "Satin shirt", category: "Tops", fabric: "Satin", occasions: ["Party", "Office"], price: 1399, colours: ["Green"], sizes: {"XS": 4, "S": 7, "M": 8, "L": 6, "XL": 3, "XXL": 0}, newRank: 7 },
  { id: "p47", slug: "high-waist-jeans", name: "High-waist jeans", category: "Jeans", fabric: "Denim", occasions: ["Casual"], price: 1799, mrp: 2299, colours: ["Blue", "Indigo"], sizes: {"XS": 5, "S": 9, "M": 11, "L": 8, "XL": 6, "XXL": 3} },
  { id: "p48", slug: "mens-denim-jacket", name: "Men’s denim jacket", category: "Men’s jackets", fabric: "Denim", occasions: ["Casual", "Party"], price: 2799, colours: ["Grey"], sizes: {"XS": 0, "S": 4, "M": 7, "L": 7, "XL": 5, "XXL": 2}, newRank: 8 },
  { id: "p49", slug: "mens-brocade-bandhgala", name: "Men’s brocade bandhgala", category: "Men’s jackets", fabric: "Silk blend", occasions: ["Wedding", "Festive"], price: 6499, colours: ["Rose"], sizes: {"XS": 0, "S": 2, "M": 4, "L": 4, "XL": 3, "XXL": 1} },
  { id: "p50", slug: "mirror-work-leather-juttis", name: "Mirror-work leather juttis", category: "Women’s footwear", fabric: "Leather", occasions: ["Wedding", "Festive"], price: 1299, mrp: 1699, colours: ["Orange"], sizes: {"UK 3": 3, "UK 4": 6, "UK 5": 8, "UK 6": 7, "UK 7": 4, "UK 8": 0} },
  { id: "p51", slug: "studded-platform-mules", name: "Studded platform mules", category: "Women’s footwear", fabric: "Leather", occasions: ["Party", "Casual"], price: 2499, colours: ["Brown"], sizes: {"UK 3": 2, "UK 4": 5, "UK 5": 6, "UK 6": 5, "UK 7": 3, "UK 8": 1} },
  { id: "p52", slug: "mens-leather-loafers", name: "Men’s leather loafers", category: "Men’s footwear", fabric: "Leather", occasions: ["Office", "Casual"], price: 3299, colours: ["Brown"], sizes: {"UK 6": 3, "UK 7": 6, "UK 8": 8, "UK 9": 8, "UK 10": 5, "UK 11": 0} },
  { id: "p53", slug: "kids-denim-dungarees", name: "Kids’ denim dungarees", category: "Kids’ everyday wear", fabric: "Denim", occasions: ["Casual"], price: 1099, colours: ["Grey"], sizes: {"2-3 years": 4, "4-5 years": 7, "6-7 years": 8, "8-9 years": 5, "10-11 years": 3} },
];

/* The row gives stock for the first colour. Other colours get the same numbers moved along by one size each,
   so sizes really do differ by colour. Nearly sold-out products have stock in the first colour only. */
export const products: Product[] = rows.map(({ sizes, ...p }) => {
  const names = Object.keys(sizes);
  const units = Object.values(sizes);
  const scarce = units.reduce((a, b) => a + b, 0) <= 2;
  const stock = Object.fromEntries(p.colours.map((colour, c) => [colour, Object.fromEntries(names.map((size, i) => {
    if (c === 0) return [size, units[i]];
    if (scarce) return [size, 0];
    return [size, names.length === 1 ? Math.max(0, units[i] - 3 * c) : units[(i + units.length - c) % units.length]];
  }))]));
  return { ...p, stock };
});

/* A sample code to test with. Real ones are made in the admin panel (step 4). */
export const coupons = [{ code: "SAMPLE10", kind: "percent" as const, value: 10, minOrder: 1500, maxDiscount: 500 }];

export const reviews: Record<string, { counts: Record<number, number>; items: Review[] }> = {
  p01: {
    counts: { 5: 22, 4: 9, 3: 4, 2: 2, 1: 1 },
    items: [
      { stars: 5, size: "M", city: "Chennai", date: "12 Dec 2026", hasPhoto: true, text: "True to size. The cotton is light enough for Chennai and the print did not run in the first cold wash. The dupatta is long enough to pin." },
      { stars: 4, size: "L", city: "Pune", date: "4 Dec 2026", hasPhoto: false, text: "Good fall, and the skirt swings when you turn. Sleeves are slightly snug at the upper arm, so go one size up if you like them loose." },
      { stars: 3, size: "S", city: "Kochi", date: "27 Nov 2026", hasPhoto: true, text: "Print is lovely but the hem touched the floor on me at 5 ft 1 in. I had it shortened by two inches." },
    ],
  },
  p05: {
    counts: { 5: 14, 4: 5, 3: 1, 2: 0, 1: 0 },
    items: [
      { stars: 5, size: "Free size", city: "Bengaluru", date: "9 Dec 2026", hasPhoto: true, text: "Border colour matches the photo in daylight. It arrived folded with a separate blouse piece." },
      { stars: 4, size: "Free size", city: "Madurai", date: "29 Nov 2026", hasPhoto: false, text: "Rich zari sheen without feeling stiff. Holds pleats neatly for an evening wedding." },
    ],
  },
  p23: {
    counts: { 5: 9, 4: 6, 3: 2, 2: 1, 1: 0 },
    items: [
      { stars: 4, size: "XL", city: "Hyderabad", date: "10 Dec 2026", hasPhoto: false, text: "Sits properly at the waist and swings when you walk. I had to hem them for flats." },
      { stars: 5, size: "M", city: "Coimbatore", date: "1 Dec 2026", hasPhoto: false, text: "Light fabric with good drape. Pairs well with short kurtas." },
    ],
  },
};

export const homeReviews = [
  { productId: "p01", stars: 5, size: "M", city: "Chennai", text: "True to size. The cotton is light enough for Chennai and the print did not run in the first cold wash." },
  { productId: "p23", stars: 4, size: "XL", city: "Hyderabad", text: "Sits properly at the waist and swings when you walk. I had to hem them for flats." },
  { productId: "p05", stars: 5, size: "Free size", city: "Bengaluru", text: "Border colour matches the photo in daylight. It arrived folded with a separate blouse piece." },
];

/* First digit of a pincode = postal zone. Value = days to deliver. */
export const delivery = {
  zoneDays: { "6": 4, "5": 5, "4": 5, "3": 6, "1": 6, "2": 6, "8": 7, "7": 8 } as Record<string, number>,
  noCodZones: ["7"],
  notServed: ["9", "744", "194", "682555"],
  places: {"110": "Delhi", "380": "Ahmedabad", "400": "Mumbai", "411": "Pune", "500": "Hyderabad", "560": "Bengaluru", "600": "Chennai", "625": "Madurai", "641": "Coimbatore", "682": "Kochi", "700": "Kolkata", "781": "Guwahati"} as Record<string, string>,
};
