/* Store settings. Text in [brackets] is a placeholder until the owner supplies it. */
export const store = {
  /** The logo is a drawing (brand/drawing.ts). If the name changes, draw a new one. */
  name: "TOUCH2BUY",
  /** The festival on the home page. Change it when the season changes. */
  season: "Pongal and Sankranti",
  /* Business rules below are placeholders until the owner confirms them. */
  freeDeliveryOver: 999,
  deliveryFee: 79,
  returnDays: 7,
  codLimit: 5000,
  /** Most of one item in one order. */
  maxQty: 10,
  maxLines: 30,
  /** How long stock is held while someone pays online. */
  holdMinutes: 20,
  /** A payment that arrives later than this after the hold ended is refunded, whatever is in stock. */
  latePaymentMinutes: 60,
  /* Limits that stop anyone emptying the shelves with orders they never pay for.
     Phones on one mobile network can share an internet connection, so those limits are higher. */
  piecesPerOrder: 40,
  ordersPerDay: 5,
  unpaidPerDay: 5,
  ordersPerDayPerConnection: 30,
  heldPiecesPerConnection: 40,
  /* Accounts and the office */
  signedInDays: 60,
  /** The team signs in again after this many days. */
  teamDays: 7,
  maxAddresses: 10,
  /** Pieces one account can keep in its wishlist. Past it the oldest make room. */
  maxWishes: 200,
  /** Stock at or below this counts as low in the office. */
  lowStock: 3,
  /** GST on clothing, by the price of one piece after discounts. A category under `fixed` has one rate whatever it costs.
      [An accountant must confirm the rates before they are used for filing.] */
  gst: { upTo: 2500, low: 5, high: 18, fixed: { Jewellery: 3, Bags: 18 } as Record<string, number> },
  /** Full addresses that start with https://. The footer shows only the ones that are filled in. */
  social: { Instagram: "", Facebook: "", YouTube: "", WhatsApp: "" } as Record<string, string>,
  business: {
    name: "[Registered business name]",
    address: ["[Street, area]", "[City, state, pincode]"],
    phone: "[+91 00000 00000]",
    email: "[help@touch2buy.example]",
    grievance: ["[Name], [grievance@touch2buy.example]", "[Mon to Sat, 10 am to 6 pm]"],
    manufacturer: "[Manufacturer name and address]",
  },
};

/* What the shop sells, by department. Each category is in one department, so the category of a product says which department it is in.
   A department or category with nothing in it is never shown to shoppers. `whose` goes in front of "clothing" in titles. */
export type Department = { name: string; whose?: string; categories: string[] };
export const DEPARTMENTS: Department[] = [
  { name: "Women", whose: "Women’s", categories: ["Kurtas", "Sarees", "Lehengas", "Dresses", "Tops", "Trousers", "Jeans", "Co-ord sets", "Dupattas"] },
  { name: "Men", whose: "Men’s", categories: ["Men’s kurtas", "Men’s shirts", "Men’s T-shirts", "Men’s trousers", "Men’s jackets"] },
  { name: "Kids", whose: "Children’s", categories: ["Kids’ festive wear", "Kids’ everyday wear"] },
  { name: "Footwear", categories: ["Women’s footwear", "Men’s footwear"] },
  { name: "Accessories", categories: ["Jewellery", "Bags"] },
];
/** Categories from several departments that shoppers look for together. Each is a link in the menu and a title on its list. */
export const COLLECTIONS: { name: string; categories: string[] }[] = [
  { name: "Ethnic wear", categories: ["Sarees", "Kurtas", "Lehengas", "Dupattas", "Men’s kurtas", "Kids’ festive wear"] },
];
export const CATEGORIES = DEPARTMENTS.flatMap((d) => d.categories);
export const OCCASIONS = ["Wedding", "Festive", "Office", "Casual", "Party"];
export const FREE_SIZE = "Free size";
const ADULT = ["XS", "S", "M", "L", "XL", "XXL"], AGES = ["2-3 years", "4-5 years", "6-7 years", "8-9 years", "10-11 years"], SHOES = ["UK 3", "UK 4", "UK 5", "UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"];
export const SIZES = [...ADULT, ...AGES, ...SHOES, FREE_SIZE];
/** The sizes that make sense in a department. */
export const sizesOf = (department?: string) => (department === "Kids" ? [...AGES, FREE_SIZE] : department === "Footwear" ? SHOES : department === "Accessories" ? [FREE_SIZE] : department ? [...ADULT, FREE_SIZE] : SIZES);
export const COLOURS = ["Black", "Grey", "White", "Ivory", "Beige", "Brown", "Mustard", "Orange", "Rust", "Red", "Rose", "Maroon", "Olive", "Green", "Sage", "Teal", "Blue", "Indigo", "Lilac", "Gold", "Silver"];
export const STATES = ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];
