/* Store settings. Text in [brackets] is a placeholder until the owner supplies verified legal values. */
export const store = {
  name: "TOUCH2BUY",
  /* Business rules below are defaults until the owner confirms them. */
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
  business: {
    name: "[Registered business name]",
    address: ["[Street, area]", "[City, state, pincode]"],
    phone: "[+91 00000 00000]",
    email: "[help@touch2buy.example]",
    grievance: ["[Name, Designation], [grievance@touch2buy.example]", "[Mon to Sat, 10 am to 6 pm]"],
    manufacturer: "[Manufacturer name and address]",
  },
};

export const DEPARTMENTS = ["Women", "Men", "Kids", "Accessories"] as const;
export const CATEGORIES = [
  "Sarees",
  "Kurtis & Suits",
  "Dresses & Tops",
  "Men's Shirts & Tees",
  "Men's Ethnic",
  "Kids' Clothing",
  "Accessories",
];
export const OCCASIONS = ["Wedding", "Festive", "Office", "Casual", "Party"];
export const FREE_SIZE = "Free size";
export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "2-3Y", "4-5Y", "6-7Y", "8-10Y", FREE_SIZE];
export const COLOURS = ["Black", "White", "Ivory", "Beige", "Mustard", "Rust", "Rose", "Maroon", "Olive", "Sage", "Teal", "Indigo"];
export const STATES = ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];
