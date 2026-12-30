/* Sample data for the design mockup. Every product, price, stock level, pincode rule and review here is invented. */
(function () {
  const APPAREL = ["XS", "S", "M", "L", "XL", "XXL"];
  const stock = (...n) => Object.fromEntries(APPAREL.map((s, i) => [s, n[i]]));
  const free = (n) => ({ "Free size": n });

  const PRODUCTS = [
    { id: "p01", name: "Block-print cotton Anarkali kurta with dupatta", cat: "Kurtas", fabric: "Cotton", occ: ["Festive", "Casual"], price: 1899, mrp: 2699, colours: ["Indigo", "Rust", "Sage"], sizes: stock(6, 2, 14, 9, 0, 5), best: 1 },
    { id: "p02", name: "Straight cotton kurta with side pockets", cat: "Kurtas", fabric: "Cotton", occ: ["Office", "Casual"], price: 799, colours: ["White", "Indigo", "Mustard", "Black"], sizes: stock(12, 20, 18, 16, 9, 4), best: 2 },
    { id: "p03", name: "Chikankari georgette kurta with cotton lining", cat: "Kurtas", fabric: "Georgette", occ: ["Festive", "Office"], price: 1499, mrp: 1999, colours: ["Ivory", "Rose"], sizes: stock(0, 5, 7, 3, 4, 0) },
    { id: "p04", name: "Mulmul A-line kurta", cat: "Kurtas", fabric: "Mulmul", occ: ["Casual"], price: 999, colours: ["Sage", "White"], sizes: stock(8, 11, 10, 7, 5, 0), isNew: 3 },
    { id: "p05", name: "Kanchipuram silk saree with temple border", cat: "Sarees", fabric: "Silk", occ: ["Wedding", "Festive"], price: 8499, colours: ["Maroon", "Mustard", "Teal"], sizes: free(6), best: 3 },
    { id: "p06", name: "Chettinad cotton saree in checks", cat: "Sarees", fabric: "Cotton", occ: ["Office", "Casual"], price: 1299, colours: ["Rust", "Black"], sizes: free(11), isNew: 1 },
    { id: "p07", name: "Mangalagiri cotton saree with zari border and running blouse piece", cat: "Sarees", fabric: "Cotton", occ: ["Office", "Festive"], price: 1799, mrp: 2299, colours: ["Teal", "Ivory"], sizes: free(8), isNew: 5 },
    { id: "p08", name: "Banarasi silk-blend saree", cat: "Sarees", fabric: "Silk blend", occ: ["Wedding", "Festive"], price: 3499, mrp: 4999, colours: ["Maroon", "Indigo"], sizes: free(2) },
    { id: "p09", name: "Linen saree with silver selvedge", cat: "Sarees", fabric: "Linen", occ: ["Office", "Party"], price: 2499, colours: ["Beige", "Sage"], sizes: free(9) },
    { id: "p10", name: "Mirror-work lehenga set with net dupatta", cat: "Lehengas", fabric: "Georgette", occ: ["Wedding", "Party"], price: 6999, mrp: 8999, colours: ["Teal", "Rose"], sizes: stock(0, 3, 4, 4, 2, 0) },
    { id: "p11", name: "Block-print cotton lehenga with crop blouse", cat: "Lehengas", fabric: "Cotton", occ: ["Festive"], price: 3299, colours: ["Indigo", "Maroon"], sizes: stock(4, 6, 6, 5, 0, 0), isNew: 2 },
    { id: "p12", name: "Raw silk lehenga with embroidered blouse and organza dupatta", cat: "Lehengas", fabric: "Silk", occ: ["Wedding"], price: 12499, colours: ["Maroon", "Ivory"], sizes: stock(0, 1, 1, 0, 0, 0) },
    { id: "p13", name: "Tiered cotton midi dress", cat: "Dresses", fabric: "Cotton", occ: ["Casual"], price: 1599, colours: ["Black", "White", "Rust"], sizes: stock(7, 9, 12, 8, 6, 3), best: 5 },
    { id: "p14", name: "Linen shirt dress with belt", cat: "Dresses", fabric: "Linen", occ: ["Office", "Casual"], price: 2199, colours: ["Olive", "Ivory"], sizes: stock(5, 7, 7, 6, 3, 0), isNew: 4 },
    { id: "p15", name: "Block-print wrap dress", cat: "Dresses", fabric: "Cotton", occ: ["Casual", "Party"], price: 1699, mrp: 2199, colours: ["Rust", "Indigo"], sizes: stock(3, 6, 0, 4, 4, 0) },
    { id: "p16", name: "Satin slip dress", cat: "Dresses", fabric: "Satin", occ: ["Party"], price: 1899, colours: ["Black", "Maroon"], sizes: stock(5, 5, 6, 0, 0, 0) },
    { id: "p17", name: "Poplin shirt with pintucks", cat: "Tops", fabric: "Cotton", occ: ["Office"], price: 1099, colours: ["White", "Black"], sizes: stock(9, 14, 15, 11, 7, 6) },
    { id: "p18", name: "Rib-knit top", cat: "Tops", fabric: "Cotton blend", occ: ["Casual"], price: 599, mrp: 799, colours: ["Black", "Ivory", "Olive", "Rose"], sizes: stock(13, 18, 16, 10, 0, 0) },
    { id: "p19", name: "Schiffli cotton blouse", cat: "Tops", fabric: "Cotton", occ: ["Casual", "Office"], price: 899, colours: ["White"], sizes: stock(0, 0, 0, 0, 0, 0) },
    { id: "p20", name: "Boxy linen-blend shirt", cat: "Tops", fabric: "Linen", occ: ["Casual", "Office"], price: 1299, mrp: 1599, colours: ["Beige", "Sage"], sizes: stock(6, 8, 8, 8, 5, 2), isNew: 7 },
    { id: "p21", name: "Wide-leg cotton trousers", cat: "Trousers", fabric: "Cotton", occ: ["Casual", "Office"], price: 1199, colours: ["Ivory", "Black", "Olive"], sizes: stock(8, 10, 12, 9, 7, 4), best: 4 },
    { id: "p22", name: "Straight ponte trousers", cat: "Trousers", fabric: "Viscose", occ: ["Office"], price: 1499, colours: ["Black", "Beige"], sizes: stock(6, 9, 9, 9, 6, 5) },
    { id: "p23", name: "Crushed rayon palazzo", cat: "Trousers", fabric: "Viscose", occ: ["Casual", "Festive"], price: 899, mrp: 1199, colours: ["Mustard", "White", "Maroon"], sizes: stock(0, 12, 12, 10, 8, 8) },
    { id: "p24", name: "High-rise linen trousers", cat: "Trousers", fabric: "Linen", occ: ["Office", "Casual"], price: 1799, colours: ["Beige", "White"], sizes: stock(4, 6, 0, 5, 3, 0), isNew: 8 },
    { id: "p25", name: "Block-print co-ord set, shirt and trousers", cat: "Co-ord sets", fabric: "Cotton", occ: ["Casual"], price: 2299, mrp: 2899, colours: ["Indigo", "Mustard"], sizes: stock(5, 7, 9, 6, 4, 0), isNew: 6 },
    { id: "p26", name: "Linen waistcoat and trouser set", cat: "Co-ord sets", fabric: "Linen", occ: ["Office", "Party"], price: 2999, colours: ["Ivory", "Olive"], sizes: stock(3, 4, 4, 3, 0, 0) },
    { id: "p27", name: "Velvet kurta with gota-patti work", cat: "Kurtas", fabric: "Velvet", occ: ["Wedding", "Party"], price: 2799, mrp: 3999, colours: ["Maroon", "Teal", "Black"], sizes: stock(0, 4, 6, 6, 5, 3) },
    { id: "p28", name: "Cotton-silk kurta set with palazzo and dupatta", cat: "Kurtas", fabric: "Silk blend", occ: ["Wedding", "Festive"], price: 3199, colours: ["Mustard", "Rose"], sizes: stock(3, 5, 8, 7, 4, 0) },
    { id: "p29", name: "Organza dupatta with scalloped edge", cat: "Dupattas", fabric: "Organza", occ: ["Wedding", "Festive"], price: 799, colours: ["Ivory", "Rose", "Sage"], sizes: free(15) },
    { id: "p30", name: "Block-print cotton dupatta", cat: "Dupattas", fabric: "Cotton", occ: ["Casual", "Festive"], price: 699, colours: ["Rust", "Indigo"], sizes: free(22) },
    { id: "p31", name: "Sequinned georgette saree", cat: "Sarees", fabric: "Georgette", occ: ["Party", "Wedding"], price: 2899, mrp: 3899, colours: ["Black", "Rose"], sizes: free(5) },
    { id: "p32", name: "Bridal Kanchipuram silk saree with pure zari pallu", cat: "Sarees", fabric: "Silk", occ: ["Wedding"], price: 42500, colours: ["Maroon"], sizes: free(3) },
  ];

  const REVIEWS = {
    p01: {
      counts: { 5: 22, 4: 9, 3: 4, 2: 2, 1: 1 },
      items: [
        { stars: 5, size: "M", city: "Chennai", date: "12 Dec 2026", photo: true, text: "True to size. The cotton is light enough for Chennai and the indigo did not run in the first cold wash. The dupatta is long enough to pin." },
        { stars: 4, size: "L", city: "Pune", date: "4 Dec 2026", photo: false, text: "Good fall and the pockets are useful. Sleeves are slightly snug at the upper arm, so go one size up if you like them loose." },
        { stars: 3, size: "S", city: "Kochi", date: "27 Nov 2026", photo: true, text: "Print is lovely but the hem touched the floor on me at 5 ft 1 in. I had it shortened by two inches." },
      ],
    },
  };

  const HOME_REVIEWS = [
    { product: "p01", stars: 5, size: "M", city: "Chennai", text: "True to size. The cotton is light enough for Chennai and the indigo did not run in the first cold wash." },
    { product: "p21", stars: 4, size: "XL", city: "Hyderabad", text: "Sits properly at the waist and the pockets hold a phone. I had to hem them for flats." },
    { product: "p05", stars: 5, size: "Free size", city: "Bengaluru", text: "Border colour matches the photo in daylight. It arrived folded with a separate blouse piece." },
  ];

  /* Delivery rules for the pincode check. First digit = postal zone. */
  const DELIVERY = {
    zones: { 6: 4, 5: 5, 4: 5, 3: 6, 1: 6, 2: 6, 8: 7, 7: 8 },
    noCod: ["7"],
    notServed: ["9", "744", "194", "682555"],
    places: { "600": "Chennai", "641": "Coimbatore", "625": "Madurai", "560": "Bengaluru", "500": "Hyderabad", "400": "Mumbai", "411": "Pune", "110": "Delhi", "700": "Kolkata", "682": "Kochi", "781": "Guwahati", "380": "Ahmedabad" },
  };

  window.STORE = {
    brand: "Your Brand",
    freeDeliveryOver: 999, returnDays: 7, codLimit: 5000,
    products: PRODUCTS, reviews: REVIEWS, homeReviews: HOME_REVIEWS, delivery: DELIVERY,
    categories: ["Kurtas", "Sarees", "Lehengas", "Dresses", "Tops", "Trousers", "Co-ord sets", "Dupattas"],
    occasions: ["Wedding", "Festive", "Office", "Casual", "Party"],
    sizes: [...APPAREL, "Free size"],
    colours: ["Black", "White", "Ivory", "Beige", "Mustard", "Rust", "Rose", "Maroon", "Olive", "Sage", "Teal", "Indigo"],
    prices: [["0-999", "Under ₹1,000"], ["1000-1999", "₹1,000 to ₹1,999"], ["2000-3999", "₹2,000 to ₹3,999"], ["4000-9999", "₹4,000 to ₹9,999"], ["10000-", "₹10,000 and above"]],
    discounts: [["", "Any price"], ["10", "10% off or more"], ["20", "20% off or more"], ["30", "30% off or more"]],
  };
})();
