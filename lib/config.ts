/* Store settings. Text in [brackets] is a placeholder until the owner supplies it. */
export const store = {
  name: "Your Brand",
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
  /** Stock at or below this counts as low in the office. */
  lowStock: 3,
  /** GST on clothing, by the price of one piece after discounts. [An accountant must confirm the rates before they are used for filing.] */
  gst: { upTo: 2500, low: 5, high: 18 },
  business: {
    name: "[Registered business name]",
    address: ["[Street, area]", "[City, state, pincode]"],
    phone: "[+91 00000 00000]",
    email: "[help@yourbrand.example]",
    grievance: ["[Name], [grievance@yourbrand.example]", "[Mon to Sat, 10 am to 6 pm]"],
    manufacturer: "[Manufacturer name and address]",
  },
};

export const CATEGORIES = ["Kurtas", "Sarees", "Lehengas", "Dresses", "Tops", "Trousers", "Co-ord sets", "Dupattas"];
export const OCCASIONS = ["Wedding", "Festive", "Office", "Casual", "Party"];
export const FREE_SIZE = "Free size";
export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", FREE_SIZE];
export const COLOURS = ["Black", "White", "Ivory", "Beige", "Mustard", "Rust", "Rose", "Maroon", "Olive", "Sage", "Teal", "Indigo"];
export const STATES = ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];
