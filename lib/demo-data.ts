/* ============================================================================
   TOUCH2BUY ISOLATED DEMO DATASET — NEVER MIX WITH PRODUCTION DATA
   51 unique Indian fashion products (51/51 verified local editorial WebPs),
   4 simulated coupons, 20 fictional demo customers, 30 reconciled demo orders.
   Safe PostgreSQL seeding/reset: DEMO_MODE=true npm run db:seed-demo / db:reset-demo
   ============================================================================ */
import type { Product, Review } from "./types";

export const DEMO_MODE_LABEL = "DEMO DATA — Simulated catalogue, reviews, customers & orders";

export type DemoCoupon = {
  code: string;
  kind: "percent" | "amount";
  value: number;
  minOrder: number;
  maxDiscount: number;
  maxUses: number;
  used: number;
  active: boolean;
  endsAt: string;
  label: string;
};

export type DemoCustomer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  pincode: string;
  isDemo: true;
};

export type DemoOrder = {
  number: string;
  customerId: string;
  customerName: string;
  city: string;
  state: string;
  date: string;
  month: string;
  status: "awaiting_payment" | "placed" | "packed" | "shipped" | "delivered" | "cancelled";
  paymentMethod: "online" | "cod";
  paymentStatus: "pending" | "due" | "paid" | "refunded";
  items: { productId: string; name: string; category: string; sku: string; colour: string; size: string; qty: number; price: number }[];
  itemsTotal: number;
  couponCode: string | null;
  discount: number;
  deliveryFee: number;
  total: number;
  isDemo: true;
};

export function variantSku(p: Pick<Product, "id" | "skuRoot">, colour: string, size: string) {
  const root = p.skuRoot ?? `T2B-${p.id.toUpperCase()}`;
  const c = colour.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase();
  const s = size.replace(/\s+/g, "").toUpperCase();
  return `${root}-${c}-${s}`;
}

export const demoProducts: Product[] = [
  {
    "id": "p05",
    "slug": "kanchipuram-pure-silk-saree",
    "name": "Kanchipuram Pure Silk Saree",
    "category": "Sarees",
    "department": "Women",
    "subcategory": "Silk Sarees",
    "brand": "Kanchi Looms",
    "material": "Silk",
    "fabric": "Silk",
    "occasions": [
      "Wedding",
      "Festive"
    ],
    "price": 8499,
    "colours": [
      "Maroon",
      "Mustard",
      "Teal"
    ],
    "stock": {
      "Maroon": {
        "Free size": 6
      },
      "Mustard": {
        "Free size": 4
      },
      "Teal": {
        "Free size": 2
      }
    },
    "skuRoot": "T2B-P05",
    "description": "Handwoven mulberry silk from Kanchipuram with classic korvai temple borders and rich antique gold zari pallu.",
    "fit": "Traditional drape",
    "care": "Dry clean only. Store folded in the cotton bag provided.",
    "netQuantity": "1 saree (5.5 m) with 0.8 m unstitched blouse piece",
    "hsn": "5007",
    "gst": 12,
    "rating": 4.9,
    "reviewCount": 64,
    "featured": true,
    "photos": [
      {
        "src": "/editorial/saree_kanchipuram_maroon.webp",
        "alt": "Kanchipuram Pure Silk Saree in maroon (silk)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 9999,
    "bestRank": 1,
    "trendingRank": 2
  },
  {
    "id": "p08",
    "slug": "traditional-banarasi-silk-saree",
    "name": "Traditional Banarasi Silk Saree",
    "category": "Sarees",
    "department": "Women",
    "subcategory": "Silk Sarees",
    "brand": "Kashi Heritage",
    "material": "Silk",
    "fabric": "Silk",
    "occasions": [
      "Wedding",
      "Festive"
    ],
    "price": 5999,
    "colours": [
      "Indigo",
      "Maroon"
    ],
    "stock": {
      "Indigo": {
        "Free size": 4
      },
      "Maroon": {
        "Free size": 2
      }
    },
    "skuRoot": "T2B-P08",
    "description": "Royal indigo Banarasi weave dotted with floral zari bootis and an ornate brocade border suited to weddings and evening receptions.",
    "fit": "Traditional drape",
    "care": "Dry clean only. Keep away from direct perfume spray.",
    "netQuantity": "1 saree (5.5 m) with 0.8 m unstitched blouse piece",
    "hsn": "5007",
    "gst": 12,
    "rating": 4.8,
    "reviewCount": 42,
    "featured": true,
    "photos": [
      {
        "src": "/editorial/saree_banarasi_indigo.webp",
        "alt": "Traditional Banarasi Silk Saree in indigo (silk)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 7499,
    "bestRank": 4,
    "trendingRank": 1
  },
  {
    "id": "p06",
    "slug": "chettinad-handloom-check-cotton-saree",
    "name": "Chettinad Handloom Check Cotton Saree",
    "category": "Sarees",
    "department": "Women",
    "subcategory": "Cotton Sarees",
    "brand": "Coromandel Cotton",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Office",
      "Casual"
    ],
    "price": 1299,
    "colours": [
      "Rust",
      "Black"
    ],
    "stock": {
      "Rust": {
        "Free size": 12
      },
      "Black": {
        "Free size": 10
      }
    },
    "skuRoot": "T2B-P06",
    "description": "Karaikudi-inspired terracotta check weave in breathable pure cotton that softens gracefully with every wash.",
    "fit": "Crisp structured drape",
    "care": "Gentle cold hand wash separately in mild soap. Dry in shade.",
    "netQuantity": "1 saree (5.5 m) with 0.8 m running blouse piece",
    "hsn": "5208",
    "gst": 5,
    "rating": 4.7,
    "reviewCount": 39,
    "featured": true,
    "photos": [
      {
        "src": "/editorial/saree_chettinad_rust.webp",
        "alt": "Chettinad Handloom Check Cotton Saree in rust (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1599,
    "newRank": 1,
    "bestRank": 5,
    "trendingRank": 4
  },
  {
    "id": "p07",
    "slug": "mangalagiri-cotton-zari-border-saree",
    "name": "Mangalagiri Cotton Zari Border Saree",
    "category": "Sarees",
    "department": "Women",
    "subcategory": "Cotton Sarees",
    "brand": "Coromandel Cotton",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Office",
      "Festive"
    ],
    "price": 1449,
    "colours": [
      "Teal",
      "Ivory"
    ],
    "stock": {
      "Teal": {
        "Free size": 9
      },
      "Ivory": {
        "Free size": 7
      }
    },
    "skuRoot": "T2B-P07",
    "description": "Deep teal combed cotton woven with fine nizam zari temple edging for effortless office-to-festive wear.",
    "fit": "Easy everyday drape",
    "care": "Cold wash separately. Iron lightly while damp.",
    "netQuantity": "1 saree (5.5 m) with 0.8 m blouse piece",
    "hsn": "5208",
    "gst": 5,
    "rating": 4.6,
    "reviewCount": 27,
    "featured": true,
    "photos": [
      {
        "src": "/editorial/saree_mangalagiri_teal.webp",
        "alt": "Mangalagiri Cotton Zari Border Saree in teal (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1899,
    "newRank": 4
  },
  {
    "id": "p09",
    "slug": "handloom-linen-silver-selvedge-saree",
    "name": "Handloom Linen Silver Selvedge Saree",
    "category": "Sarees",
    "department": "Women",
    "subcategory": "Linen Sarees",
    "brand": "TOUCH2BUY Atelier",
    "material": "Linen",
    "fabric": "Linen",
    "occasions": [
      "Office",
      "Party"
    ],
    "price": 2499,
    "colours": [
      "Beige",
      "Sage"
    ],
    "stock": {
      "Beige": {
        "Free size": 8
      },
      "Sage": {
        "Free size": 6
      }
    },
    "skuRoot": "T2B-P09",
    "description": "Warm oatmeal linen finished with understated metallic silver selvedge borders for minimalist modern elegance.",
    "fit": "Fluid relaxed drape",
    "care": "Gentle hand wash cold or dry clean. Warm steam iron.",
    "netQuantity": "1 saree (5.5 m) with 0.8 m blouse piece",
    "hsn": "5309",
    "gst": 12,
    "rating": 4.8,
    "reviewCount": 31,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/saree_linen_beige.webp",
        "alt": "Handloom Linen Silver Selvedge Saree in beige (linen)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "trendingRank": 6
  },
  {
    "id": "s06",
    "slug": "soft-cotton-printed-mulmul-saree",
    "name": "Soft Cotton Printed Saree",
    "category": "Sarees",
    "department": "Women",
    "subcategory": "Cotton Sarees",
    "brand": "Indigo Craft",
    "material": "Mulmul",
    "fabric": "Mulmul",
    "occasions": [
      "Casual",
      "Office"
    ],
    "price": 999,
    "colours": [
      "Sage",
      "Indigo"
    ],
    "stock": {
      "Sage": {
        "Free size": 14
      },
      "Indigo": {
        "Free size": 12
      }
    },
    "skuRoot": "T2B-S06",
    "description": "Sage green pure mulmul cotton hand-stamped with delicate ivory botanical vines for humid summer comfort.",
    "fit": "Featherlight airy drape",
    "care": "Hand wash cold separately. Dry flat in shade.",
    "netQuantity": "1 saree (5.5 m) with 0.8 m printed blouse piece",
    "hsn": "5208",
    "gst": 5,
    "rating": 4.5,
    "reviewCount": 48,
    "featured": true,
    "photos": [
      {
        "src": "/editorial/saree_cotton_printed_sage.webp",
        "alt": "Soft Cotton Printed Saree in sage (mulmul)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1299,
    "newRank": 3,
    "bestRank": 6,
    "trendingRank": 5
  },
  {
    "id": "s07",
    "slug": "bhagalpuri-tussar-silk-saree",
    "name": "Bhagalpuri Tussar Silk Saree",
    "category": "Sarees",
    "department": "Women",
    "subcategory": "Silk Sarees",
    "brand": "Kashi Heritage",
    "material": "Silk blend",
    "fabric": "Silk blend",
    "occasions": [
      "Festive",
      "Office"
    ],
    "price": 3899,
    "colours": [
      "Mustard",
      "Beige"
    ],
    "stock": {
      "Mustard": {
        "Free size": 5
      },
      "Beige": {
        "Free size": 3
      }
    },
    "skuRoot": "T2B-S07",
    "description": "Warm mustard-gold tussar weave with crisp charcoal tribal borders offering organic sheen and lightweight movement.",
    "fit": "Natural slubbed drape",
    "care": "Dry clean only. Store wrapped in muslin.",
    "netQuantity": "1 saree (5.5 m) with 0.8 m blouse piece",
    "hsn": "5007",
    "gst": 12,
    "rating": 4.7,
    "reviewCount": 19,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/saree_mustard_tussar.webp",
        "alt": "Bhagalpuri Tussar Silk Saree in mustard (silk blend)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 4999
  },
  {
    "id": "s08",
    "slug": "floral-embroidered-organza-saree",
    "name": "Floral Embroidered Organza Saree",
    "category": "Sarees",
    "department": "Women",
    "subcategory": "Party Sarees",
    "brand": "TOUCH2BUY Atelier",
    "material": "Organza",
    "fabric": "Organza",
    "occasions": [
      "Party",
      "Wedding"
    ],
    "price": 3299,
    "colours": [
      "Rose",
      "Ivory"
    ],
    "stock": {
      "Rose": {
        "Free size": 6
      },
      "Ivory": {
        "Free size": 4
      }
    },
    "skuRoot": "T2B-S08",
    "description": "Dusty rose sheer organza finished with hand-guided tonal floral embroidery and pearl-beaded scalloped edging.",
    "fit": "Sculpted sheer drape",
    "care": "Dry clean only. Low steam on reverse.",
    "netQuantity": "1 saree (5.5 m) with 0.8 m silk blouse piece",
    "hsn": "5407",
    "gst": 12,
    "rating": 4.8,
    "reviewCount": 35,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/saree_organza_rose.webp",
        "alt": "Floral Embroidered Organza Saree in rose (organza)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 4299,
    "newRank": 6,
    "trendingRank": 3
  },
  {
    "id": "s09",
    "slug": "kerala-handloom-kasavu-cotton-saree",
    "name": "Kerala Handloom Kasavu Saree",
    "category": "Sarees",
    "department": "Women",
    "subcategory": "Cotton Sarees",
    "brand": "Coromandel Cotton",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Festive",
      "Wedding"
    ],
    "price": 1199,
    "colours": [
      "Ivory"
    ],
    "stock": {
      "Ivory": {
        "Free size": 10
      }
    },
    "skuRoot": "T2B-S09",
    "description": "Unbleached ivory Kerala handloom cotton framed by gleaming antique gold kasavu borders \u2014 timeless for Onam and Pongal.",
    "fit": "Graceful crisp drape",
    "care": "Gentle cold hand wash. Dry in shade.",
    "netQuantity": "1 saree (5.5 m) with 0.8 m blouse piece",
    "hsn": "5208",
    "gst": 5,
    "rating": 4.9,
    "reviewCount": 51,
    "featured": true,
    "photos": [
      {
        "src": "/editorial/saree_kasavu_ivory.webp",
        "alt": "Kerala Handloom Kasavu Saree in ivory (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "bestRank": 7
  },
  {
    "id": "p31",
    "slug": "sequinned-georgette-party-saree",
    "name": "Sequinned Georgette Party Saree",
    "category": "Sarees",
    "department": "Women",
    "subcategory": "Party Sarees",
    "brand": "Deccan Studio",
    "material": "Georgette",
    "fabric": "Georgette",
    "occasions": [
      "Party",
      "Wedding"
    ],
    "price": 2899,
    "colours": [
      "Black",
      "Maroon"
    ],
    "stock": {
      "Black": {
        "Free size": 5
      },
      "Maroon": {
        "Free size": 3
      }
    },
    "skuRoot": "T2B-P31",
    "description": "Matte jet-black georgette bordered with tonal micro-sequins that catch evening light cleanly without heavy bulk.",
    "fit": "Liquid slinky drape",
    "care": "Dry clean recommended. Do not iron sequins.",
    "netQuantity": "1 saree (5.5 m) with 0.8 m blouse piece",
    "hsn": "5407",
    "gst": 12,
    "rating": 4.6,
    "reviewCount": 29,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/saree_georgette_black.webp",
        "alt": "Sequinned Georgette Party Saree in black (georgette)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 3899,
    "trendingRank": 7
  },
  {
    "id": "p01",
    "slug": "block-print-cotton-anarkali-kurta-with-dupatta",
    "name": "Embroidered Anarkali Kurta with Dupatta",
    "category": "Kurtis & Suits",
    "department": "Women",
    "subcategory": "Anarkali Sets",
    "brand": "Indigo Craft",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Festive",
      "Casual"
    ],
    "price": 1799,
    "colours": [
      "Indigo",
      "Rust",
      "Sage"
    ],
    "stock": {
      "Indigo": {
        "XS": 6,
        "S": 2,
        "M": 14,
        "L": 9,
        "XL": 0,
        "XXL": 5
      },
      "Rust": {
        "XS": 5,
        "S": 6,
        "M": 2,
        "L": 14,
        "XL": 9,
        "XXL": 0
      },
      "Sage": {
        "XS": 0,
        "S": 5,
        "M": 6,
        "L": 2,
        "XL": 14,
        "XXL": 9
      }
    },
    "skuRoot": "T2B-P01",
    "description": "Small-batch indigo block-printed cambric cotton Anarkali with deep side pockets and a 2.3 m bordered dupatta.",
    "fit": "Flared ankle-length fit",
    "care": "Machine wash cold separately. Warm iron on reverse.",
    "netQuantity": "1 kurta, 1 matching dupatta",
    "hsn": "6204",
    "gst": 12,
    "rating": 4.8,
    "reviewCount": 72,
    "featured": true,
    "photos": [
      {
        "src": "/editorial/kurta_anarkali_indigo.webp",
        "alt": "Embroidered Anarkali Kurta with Dupatta in indigo (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 2499,
    "bestRank": 2,
    "trendingRank": 1
  },
  {
    "id": "p02",
    "slug": "straight-cotton-kurta-with-side-pockets",
    "name": "Straight Cotton Kurta with Pockets",
    "category": "Kurtis & Suits",
    "department": "Women",
    "subcategory": "Everyday Kurtis",
    "brand": "Coromandel Cotton",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Office",
      "Casual"
    ],
    "price": 799,
    "colours": [
      "Ivory",
      "Indigo",
      "Mustard"
    ],
    "stock": {
      "Ivory": {
        "XS": 12,
        "S": 20,
        "M": 18,
        "L": 16,
        "XL": 9,
        "XXL": 4
      },
      "Indigo": {
        "XS": 4,
        "S": 12,
        "M": 20,
        "L": 18,
        "XL": 16,
        "XXL": 9
      },
      "Mustard": {
        "XS": 9,
        "S": 4,
        "M": 12,
        "L": 20,
        "XL": 18,
        "XXL": 16
      }
    },
    "skuRoot": "T2B-P02",
    "description": "Crisp ivory handloom cotton kurta tailored with a neat collar neckline and phone-friendly side seam pockets.",
    "fit": "Relaxed straight fit",
    "care": "Machine wash cold with similar colours.",
    "netQuantity": "1 straight kurta",
    "hsn": "6204",
    "gst": 5,
    "rating": 4.6,
    "reviewCount": 84,
    "featured": true,
    "photos": [
      {
        "src": "/editorial/kurta_straight_white.webp",
        "alt": "Straight Cotton Kurta with Pockets in ivory (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "newRank": 5,
    "bestRank": 3
  },
  {
    "id": "p03",
    "slug": "lucknowi-chikankari-georgette-kurta",
    "name": "Lucknowi Chikankari Georgette Kurta",
    "category": "Kurtis & Suits",
    "department": "Women",
    "subcategory": "Embroidered Kurtis",
    "brand": "Kashi Heritage",
    "material": "Georgette",
    "fabric": "Georgette",
    "occasions": [
      "Festive",
      "Office"
    ],
    "price": 1499,
    "colours": [
      "Ivory",
      "Rose"
    ],
    "stock": {
      "Ivory": {
        "XS": 0,
        "S": 5,
        "M": 7,
        "L": 3,
        "XL": 4,
        "XXL": 0
      },
      "Rose": {
        "XS": 0,
        "S": 0,
        "M": 5,
        "L": 7,
        "XL": 3,
        "XXL": 4
      }
    },
    "skuRoot": "T2B-P03",
    "description": "Delicate tonal ivory Chikankari floral threadwork across breathable georgette, paired with a soft cotton inner slip.",
    "fit": "Regular straight fit",
    "care": "Hand wash cold inside out. Dry in shade.",
    "netQuantity": "1 kurta with cotton lining slip",
    "hsn": "6204",
    "gst": 12,
    "rating": 4.7,
    "reviewCount": 46,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/kurti_chikankari_ivory.webp",
        "alt": "Lucknowi Chikankari Georgette Kurta in ivory (georgette)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1999,
    "trendingRank": 8
  },
  {
    "id": "p04",
    "slug": "mulmul-pintuck-a-line-kurta",
    "name": "Mulmul Pintuck A-Line Kurta",
    "category": "Kurtis & Suits",
    "department": "Women",
    "subcategory": "Everyday Kurtis",
    "brand": "Coromandel Cotton",
    "material": "Mulmul",
    "fabric": "Mulmul",
    "occasions": [
      "Casual",
      "Office"
    ],
    "price": 999,
    "colours": [
      "Sage",
      "White"
    ],
    "stock": {
      "Sage": {
        "XS": 8,
        "S": 11,
        "M": 10,
        "L": 7,
        "XL": 5,
        "XXL": 0
      },
      "White": {
        "XS": 0,
        "S": 8,
        "M": 11,
        "L": 10,
        "XL": 7,
        "XXL": 5
      }
    },
    "skuRoot": "T2B-P04",
    "description": "Featherlight sage mulmul kurta featuring fine hand-stitched pintucks across the yoke for warm-weather everyday ease.",
    "fit": "Easy A-line fit",
    "care": "Hand wash cold. Iron slightly damp.",
    "netQuantity": "1 A-line kurta",
    "hsn": "6204",
    "gst": 5,
    "rating": 4.5,
    "reviewCount": 33,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/kurti_mulmul_sage.webp",
        "alt": "Mulmul Pintuck A-Line Kurta in sage (mulmul)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "newRank": 7
  },
  {
    "id": "p27",
    "slug": "designer-festive-velvet-kurta-set",
    "name": "Designer Festive Kurti Set",
    "category": "Kurtis & Suits",
    "department": "Women",
    "subcategory": "Festive Suits",
    "brand": "Kashi Heritage",
    "material": "Velvet",
    "fabric": "Velvet",
    "occasions": [
      "Wedding",
      "Festive"
    ],
    "price": 2499,
    "colours": [
      "Maroon",
      "Teal"
    ],
    "stock": {
      "Maroon": {
        "XS": 0,
        "S": 4,
        "M": 6,
        "L": 6,
        "XL": 5,
        "XXL": 3
      },
      "Teal": {
        "XS": 3,
        "S": 0,
        "M": 4,
        "L": 6,
        "XL": 6,
        "XXL": 5
      }
    },
    "skuRoot": "T2B-P27",
    "description": "Rich maroon silk-velvet kurta highlighted by antique gold gota-patti neckline embroidery, matching churidar and chiffon drape.",
    "fit": "Tailored straight fit",
    "care": "Dry clean only.",
    "netQuantity": "1 kurta, 1 churidar, 1 dupatta",
    "hsn": "6204",
    "gst": 12,
    "rating": 4.8,
    "reviewCount": 28,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/kurti_festive_maroon.webp",
        "alt": "Designer Festive Kurti Set in maroon (velvet)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 3299
  },
  {
    "id": "p12",
    "slug": "raw-silk-embroidered-lehenga-set",
    "name": "Raw Silk Bridal Lehenga Set",
    "category": "Kurtis & Suits",
    "department": "Women",
    "subcategory": "Lehenga Sets",
    "brand": "Kanchi Looms",
    "material": "Silk",
    "fabric": "Silk",
    "occasions": [
      "Wedding"
    ],
    "price": 8999,
    "colours": [
      "Ivory",
      "Maroon"
    ],
    "stock": {
      "Ivory": {
        "XS": 0,
        "S": 1,
        "M": 2,
        "L": 1,
        "XL": 0,
        "XXL": 0
      },
      "Maroon": {
        "XS": 0,
        "S": 0,
        "M": 0,
        "L": 0,
        "XL": 0,
        "XXL": 0
      }
    },
    "skuRoot": "T2B-P12",
    "description": "Twelve-panel ivory raw silk lehenga paired with zardosi-inspired floral embroidery and a scalloped sheer organza dupatta.",
    "fit": "Flared panelled skirt",
    "care": "Dry clean only. Store flat in garment bag.",
    "netQuantity": "1 lehenga skirt, 1 blouse, 1 organza dupatta",
    "hsn": "6204",
    "gst": 12,
    "rating": 4.9,
    "reviewCount": 17,
    "featured": true,
    "photos": [
      {
        "src": "/editorial/lehenga_raw_silk_ivory.webp",
        "alt": "Raw Silk Bridal Lehenga Set in ivory (silk)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 11999,
    "newRank": 2,
    "trendingRank": 2
  },
  {
    "id": "k07",
    "slug": "indigo-woven-festive-kurti-set",
    "name": "Indigo Woven Festive Kurti Set",
    "category": "Kurtis & Suits",
    "department": "Women",
    "subcategory": "Festive Suits",
    "brand": "Indigo Craft",
    "material": "Silk blend",
    "fabric": "Silk blend",
    "occasions": [
      "Festive",
      "Party"
    ],
    "price": 1599,
    "colours": [
      "Indigo",
      "Teal"
    ],
    "stock": {
      "Indigo": {
        "XS": 4,
        "S": 8,
        "M": 9,
        "L": 6,
        "XL": 3,
        "XXL": 2
      },
      "Teal": {
        "XS": 2,
        "S": 4,
        "M": 8,
        "L": 9,
        "XL": 6,
        "XXL": 3
      }
    },
    "skuRoot": "T2B-K07",
    "description": "Bright indigo cotton-silk woven kurti detailed with fine border motifs and coordinated festive dupatta.",
    "fit": "Regular straight fit",
    "care": "Dry clean or gentle cold hand wash.",
    "netQuantity": "1 kurta, 1 matching dupatta",
    "hsn": "6204",
    "gst": 12,
    "rating": 4.6,
    "reviewCount": 22,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/kurti_blue_embroidered.webp",
        "alt": "Indigo Woven Festive Kurti Set in indigo (silk blend)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 2199,
    "newRank": 8
  },
  {
    "id": "k08",
    "slug": "chanderi-ivory-kurta-floral-dupatta",
    "name": "Chanderi White Suit with Floral Dupatta",
    "category": "Kurtis & Suits",
    "department": "Women",
    "subcategory": "Festive Suits",
    "brand": "TOUCH2BUY Atelier",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Festive",
      "Casual"
    ],
    "price": 1899,
    "colours": [
      "White",
      "Sage"
    ],
    "stock": {
      "White": {
        "XS": 3,
        "S": 6,
        "M": 8,
        "L": 5,
        "XL": 4,
        "XXL": 2
      },
      "Sage": {
        "XS": 2,
        "S": 3,
        "M": 6,
        "L": 8,
        "XL": 5,
        "XXL": 4
      }
    },
    "skuRoot": "T2B-K08",
    "description": "Breathable crisp ivory Chanderi cotton suit offset by a breezy botanical mint-and-gold printed dupatta.",
    "fit": "Relaxed straight fit",
    "care": "Hand wash cold separately.",
    "netQuantity": "1 kurta, 1 trouser, 1 dupatta",
    "hsn": "6204",
    "gst": 12,
    "rating": 4.7,
    "reviewCount": 25,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/suit_white_green_shawl.webp",
        "alt": "Chanderi White Suit with Floral Dupatta in white (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 2399
  },
  {
    "id": "p14",
    "slug": "linen-shirt-dress-with-belt",
    "name": "Belted Linen Midi Shirt Dress",
    "category": "Dresses & Tops",
    "department": "Women",
    "subcategory": "Midi Dresses",
    "brand": "TOUCH2BUY Atelier",
    "material": "Linen",
    "fabric": "Linen",
    "occasions": [
      "Office",
      "Casual"
    ],
    "price": 2199,
    "colours": [
      "Olive",
      "Ivory"
    ],
    "stock": {
      "Olive": {
        "XS": 5,
        "S": 7,
        "M": 7,
        "L": 6,
        "XL": 3,
        "XXL": 0
      },
      "Ivory": {
        "XS": 0,
        "S": 5,
        "M": 7,
        "L": 7,
        "XL": 6,
        "XXL": 3
      }
    },
    "skuRoot": "T2B-P14",
    "description": "Washed European flax linen cut in a clean midi silhouette with wooden buttons and a waist-defining sash.",
    "fit": "Relaxed belted fit",
    "care": "Machine wash cold gentle. Steam warm.",
    "netQuantity": "1 midi dress with detachable belt",
    "hsn": "6204",
    "gst": 12,
    "rating": 4.7,
    "reviewCount": 38,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/dress_linen_olive.webp",
        "alt": "Belted Linen Midi Shirt Dress in olive (linen)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "newRank": 9,
    "trendingRank": 5
  },
  {
    "id": "p15",
    "slug": "block-print-wrap-dress",
    "name": "Block-Print Cotton Wrap Dress",
    "category": "Dresses & Tops",
    "department": "Women",
    "subcategory": "Wrap Dresses",
    "brand": "Indigo Craft",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Casual",
      "Party"
    ],
    "price": 1699,
    "colours": [
      "Rust",
      "Indigo"
    ],
    "stock": {
      "Rust": {
        "XS": 3,
        "S": 6,
        "M": 0,
        "L": 4,
        "XL": 4,
        "XXL": 0
      },
      "Indigo": {
        "XS": 0,
        "S": 3,
        "M": 6,
        "L": 0,
        "XL": 4,
        "XXL": 4
      }
    },
    "skuRoot": "T2B-P15",
    "description": "Terracotta hand block-printed cambric cotton tailored in a flattering true wrap midi with side tie.",
    "fit": "Adjustable wrap fit",
    "care": "Cold wash separately. Dry in shade.",
    "netQuantity": "1 wrap dress",
    "hsn": "6204",
    "gst": 12,
    "rating": 4.6,
    "reviewCount": 29,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/dress_wrap_rust.webp",
        "alt": "Block-Print Cotton Wrap Dress in rust (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 2199
  },
  {
    "id": "d03",
    "slug": "floral-womens-poplin-dress",
    "name": "Floral Women's Dress",
    "category": "Dresses & Tops",
    "department": "Women",
    "subcategory": "Casual Dresses",
    "brand": "Deccan Studio",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Casual",
      "Party"
    ],
    "price": 1499,
    "colours": [
      "Indigo",
      "White"
    ],
    "stock": {
      "Indigo": {
        "XS": 5,
        "S": 9,
        "M": 10,
        "L": 8,
        "XL": 4,
        "XXL": 2
      },
      "White": {
        "XS": 2,
        "S": 5,
        "M": 9,
        "L": 10,
        "XL": 8,
        "XXL": 4
      }
    },
    "skuRoot": "T2B-D03",
    "description": "Crisp cotton poplin sundress featuring crisp indigo botanical prints and a breezy knee-length skirt.",
    "fit": "Fit-and-flare silhouette",
    "care": "Machine wash cold gentle.",
    "netQuantity": "1 dress",
    "hsn": "6204",
    "gst": 12,
    "rating": 4.5,
    "reviewCount": 31,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/dress_floral_minimal.webp",
        "alt": "Floral Women's Dress in indigo (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1899
  },
  {
    "id": "d04",
    "slug": "pastel-floral-pleated-maxi-dress",
    "name": "Pleated Floral Summer Maxi Dress",
    "category": "Dresses & Tops",
    "department": "Women",
    "subcategory": "Maxi Dresses",
    "brand": "Deccan Studio",
    "material": "Viscose",
    "fabric": "Viscose",
    "occasions": [
      "Party",
      "Casual"
    ],
    "price": 1899,
    "colours": [
      "Sage",
      "Ivory"
    ],
    "stock": {
      "Sage": {
        "XS": 4,
        "S": 7,
        "M": 8,
        "L": 6,
        "XL": 3,
        "XXL": 0
      },
      "Ivory": {
        "XS": 0,
        "S": 4,
        "M": 7,
        "L": 8,
        "XL": 6,
        "XXL": 3
      }
    },
    "skuRoot": "T2B-D04",
    "description": "Airy sky-sage pleated maxi dress accented with hand-painted floral hem panels ideal for brunches and travel.",
    "fit": "Flowy maxi fit",
    "care": "Hand wash cold. Cool iron.",
    "netQuantity": "1 maxi dress",
    "hsn": "6204",
    "gst": 12,
    "rating": 4.8,
    "reviewCount": 24,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/dress_floral_summer.webp",
        "alt": "Pleated Floral Summer Maxi Dress in sage (viscose)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 2499,
    "newRank": 10,
    "trendingRank": 6
  },
  {
    "id": "p20",
    "slug": "boxy-linen-blend-shirt",
    "name": "Boxy Linen-Blend Camp Shirt",
    "category": "Dresses & Tops",
    "department": "Women",
    "subcategory": "Tops & Shirts",
    "brand": "TOUCH2BUY Atelier",
    "material": "Linen",
    "fabric": "Linen",
    "occasions": [
      "Casual",
      "Office"
    ],
    "price": 1299,
    "colours": [
      "Sage",
      "Beige"
    ],
    "stock": {
      "Sage": {
        "XS": 6,
        "S": 8,
        "M": 8,
        "L": 8,
        "XL": 5,
        "XXL": 2
      },
      "Beige": {
        "XS": 2,
        "S": 6,
        "M": 8,
        "L": 8,
        "XL": 8,
        "XXL": 5
      }
    },
    "skuRoot": "T2B-P20",
    "description": "Easy camp-collar linen-blend shirt sized to tuck neatly into high-rise trousers or wear solo over denim.",
    "fit": "Boxy relaxed crop",
    "care": "Machine wash cold gentle.",
    "netQuantity": "1 shirt",
    "hsn": "6206",
    "gst": 12,
    "rating": 4.6,
    "reviewCount": 26,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/top_boxy_linen_sage.webp",
        "alt": "Boxy Linen-Blend Camp Shirt in sage (linen)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1599
  },
  {
    "id": "p23",
    "slug": "crushed-rayon-palazzo",
    "name": "Crushed Viscose Wide-Leg Palazzo",
    "category": "Dresses & Tops",
    "department": "Women",
    "subcategory": "Bottoms",
    "brand": "Coromandel Cotton",
    "material": "Viscose",
    "fabric": "Viscose",
    "occasions": [
      "Casual",
      "Festive"
    ],
    "price": 899,
    "colours": [
      "Mustard",
      "White",
      "Black"
    ],
    "stock": {
      "Mustard": {
        "XS": 0,
        "S": 12,
        "M": 12,
        "L": 10,
        "XL": 8,
        "XXL": 8
      },
      "White": {
        "XS": 8,
        "S": 0,
        "M": 12,
        "L": 12,
        "XL": 10,
        "XXL": 8
      },
      "Black": {
        "XS": 8,
        "S": 8,
        "M": 0,
        "L": 12,
        "XL": 12,
        "XXL": 10
      }
    },
    "skuRoot": "T2B-P23",
    "description": "Fluid wide-leg trousers in crease-friendly crushed viscose with elastic drawstring waist and pockets.",
    "fit": "Wide-leg relaxed fit",
    "care": "Hand wash cold. Do not wring.",
    "netQuantity": "1 pair of trousers",
    "hsn": "6204",
    "gst": 5,
    "rating": 4.7,
    "reviewCount": 54,
    "featured": true,
    "photos": [
      {
        "src": "/editorial/trousers_palazzo_mustard.webp",
        "alt": "Crushed Viscose Wide-Leg Palazzo in mustard (viscose)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1199,
    "bestRank": 8
  },
  {
    "id": "p25",
    "slug": "block-print-co-ord-set",
    "name": "Block-Print Cotton Co-ord Set",
    "category": "Dresses & Tops",
    "department": "Women",
    "subcategory": "Co-ord Sets",
    "brand": "Indigo Craft",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Casual",
      "Office"
    ],
    "price": 2299,
    "colours": [
      "Indigo",
      "Mustard"
    ],
    "stock": {
      "Indigo": {
        "XS": 5,
        "S": 7,
        "M": 9,
        "L": 6,
        "XL": 4,
        "XXL": 0
      },
      "Mustard": {
        "XS": 0,
        "S": 5,
        "M": 7,
        "L": 9,
        "XL": 6,
        "XXL": 4
      }
    },
    "skuRoot": "T2B-P25",
    "description": "Matched indigo resist block-print cotton shirt and wide-leg trousers designed to wear together or mix apart.",
    "fit": "Relaxed two-piece fit",
    "care": "Cold wash separately.",
    "netQuantity": "1 button shirt, 1 wide-leg trouser",
    "hsn": "6204",
    "gst": 12,
    "rating": 4.8,
    "reviewCount": 36,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/coord_blockprint_indigo.webp",
        "alt": "Block-Print Cotton Co-ord Set in indigo (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 2899,
    "newRank": 11,
    "trendingRank": 4
  },
  {
    "id": "m01",
    "slug": "premium-mens-white-linen-shirt",
    "name": "Premium Men's Casual Shirt",
    "category": "Men's Shirts & Tees",
    "department": "Men",
    "subcategory": "Linen Shirts",
    "brand": "Deccan Studio",
    "material": "Linen",
    "fabric": "Linen",
    "occasions": [
      "Office",
      "Casual"
    ],
    "price": 1399,
    "colours": [
      "White",
      "Ivory"
    ],
    "stock": {
      "White": {
        "S": 10,
        "M": 16,
        "L": 14,
        "XL": 11,
        "XXL": 6
      },
      "Ivory": {
        "S": 6,
        "M": 10,
        "L": 16,
        "XL": 14,
        "XXL": 11
      }
    },
    "skuRoot": "T2B-M01",
    "description": "Airy white linen-cotton mandarin collar shirt crafted for warm Indian commutes and effortless weekend dressing.",
    "fit": "Regular relaxed fit",
    "care": "Machine wash cold gentle.",
    "netQuantity": "1 shirt",
    "hsn": "6205",
    "gst": 12,
    "rating": 4.7,
    "reviewCount": 45,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/men_shirt_white_linen.webp",
        "alt": "Premium Men's Casual Shirt in white (linen)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1799,
    "newRank": 12,
    "trendingRank": 9
  },
  {
    "id": "m02",
    "slug": "oatmeal-handloom-linen-shirt",
    "name": "Oatmeal Handloom Linen Shirt",
    "category": "Men's Shirts & Tees",
    "department": "Men",
    "subcategory": "Linen Shirts",
    "brand": "TOUCH2BUY Atelier",
    "material": "Linen",
    "fabric": "Linen",
    "occasions": [
      "Office",
      "Party"
    ],
    "price": 1599,
    "colours": [
      "Beige",
      "Olive"
    ],
    "stock": {
      "Beige": {
        "S": 8,
        "M": 12,
        "L": 12,
        "XL": 9,
        "XXL": 5
      },
      "Olive": {
        "S": 5,
        "M": 8,
        "L": 12,
        "XL": 12,
        "XXL": 9
      }
    },
    "skuRoot": "T2B-M02",
    "description": "Textured oatmeal pure handloom linen button-down with mother-of-pearl buttons and rounded hem.",
    "fit": "Tailored regular fit",
    "care": "Cold wash. Warm iron while damp.",
    "netQuantity": "1 full-sleeve shirt",
    "hsn": "6205",
    "gst": 12,
    "rating": 4.8,
    "reviewCount": 34,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/men_shirt_beige_linen.webp",
        "alt": "Oatmeal Handloom Linen Shirt in beige (linen)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1999
  },
  {
    "id": "m03",
    "slug": "breathable-cotton-band-collar-shirt",
    "name": "Cotton Band-Collar Half Shirt",
    "category": "Men's Shirts & Tees",
    "department": "Men",
    "subcategory": "Casual Shirts",
    "brand": "Coromandel Cotton",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Casual"
    ],
    "price": 1199,
    "colours": [
      "White",
      "Sage"
    ],
    "stock": {
      "White": {
        "S": 9,
        "M": 14,
        "L": 11,
        "XL": 8,
        "XXL": 4
      },
      "Sage": {
        "S": 4,
        "M": 9,
        "L": 14,
        "XL": 11,
        "XXL": 8
      }
    },
    "skuRoot": "T2B-M03",
    "description": "Lightweight combed cotton half-sleeve shirt with clean placket and soft washed handfeel.",
    "fit": "Easy regular fit",
    "care": "Machine wash cold.",
    "netQuantity": "1 half-sleeve shirt",
    "hsn": "6205",
    "gst": 12,
    "rating": 4.5,
    "reviewCount": 22,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/men_shirt_sage_hanger.webp",
        "alt": "Cotton Band-Collar Half Shirt in white (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z"
  },
  {
    "id": "m04",
    "slug": "charcoal-camp-collar-casual-shirt",
    "name": "Charcoal Camp-Collar Shirt",
    "category": "Men's Shirts & Tees",
    "department": "Men",
    "subcategory": "Casual Shirts",
    "brand": "Deccan Studio",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Casual",
      "Party"
    ],
    "price": 1299,
    "colours": [
      "Black",
      "Indigo"
    ],
    "stock": {
      "Black": {
        "S": 7,
        "M": 11,
        "L": 10,
        "XL": 8,
        "XXL": 5
      },
      "Indigo": {
        "S": 5,
        "M": 7,
        "L": 11,
        "XL": 10,
        "XXL": 8
      }
    },
    "skuRoot": "T2B-M04",
    "description": "Deep charcoal twill-cotton camp-collar shirt designed to wear untucked over chinos or linen trousers.",
    "fit": "Modern relaxed fit",
    "care": "Machine wash cold with darks.",
    "netQuantity": "1 camp-collar shirt",
    "hsn": "6205",
    "gst": 12,
    "rating": 4.6,
    "reviewCount": 28,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/men_shirt_casual_model.webp",
        "alt": "Charcoal Camp-Collar Shirt in black (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1699
  },
  {
    "id": "m05",
    "slug": "classic-combed-cotton-t-shirt",
    "name": "Classic Cotton T-Shirt",
    "category": "Men's Shirts & Tees",
    "department": "Men",
    "subcategory": "Crewneck Tees",
    "brand": "Deccan Studio",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Casual"
    ],
    "price": 599,
    "colours": [
      "Ivory",
      "Black",
      "Sage"
    ],
    "stock": {
      "Ivory": {
        "S": 18,
        "M": 24,
        "L": 22,
        "XL": 15,
        "XXL": 9
      },
      "Black": {
        "S": 9,
        "M": 18,
        "L": 24,
        "XL": 22,
        "XXL": 15
      },
      "Sage": {
        "S": 15,
        "M": 9,
        "L": 18,
        "XL": 24,
        "XXL": 22
      }
    },
    "skuRoot": "T2B-M05",
    "description": "180 GSM combed Indian cotton crewneck tee pre-shrunk for reliable fit and crisp neckline retention.",
    "fit": "Regular everyday fit",
    "care": "Machine wash cold inside out.",
    "netQuantity": "1 crewneck t-shirt",
    "hsn": "6109",
    "gst": 5,
    "rating": 4.6,
    "reviewCount": 91,
    "featured": true,
    "photos": [
      {
        "src": "/editorial/men_tee_white_studio.webp",
        "alt": "Classic Cotton T-Shirt in ivory (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 799,
    "bestRank": 9
  },
  {
    "id": "m06",
    "slug": "organic-cotton-tee-duo-pack",
    "name": "Organic Cotton Tee Duo Pack",
    "category": "Men's Shirts & Tees",
    "department": "Men",
    "subcategory": "Crewneck Tees",
    "brand": "TOUCH2BUY Atelier",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Casual"
    ],
    "price": 999,
    "colours": [
      "Black",
      "Sage"
    ],
    "stock": {
      "Black": {
        "S": 10,
        "M": 15,
        "L": 14,
        "XL": 10,
        "XXL": 6
      },
      "Sage": {
        "S": 6,
        "M": 10,
        "L": 15,
        "XL": 14,
        "XXL": 10
      }
    },
    "skuRoot": "T2B-M06",
    "description": "Essential value duo in jet black and soft mint crafted from breathable ringspun organic cotton jersey.",
    "fit": "Regular fit",
    "care": "Machine wash cold.",
    "netQuantity": "2 crewneck t-shirts",
    "hsn": "6109",
    "gst": 5,
    "rating": 4.7,
    "reviewCount": 37,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/men_tee_flatlay.webp",
        "alt": "Organic Cotton Tee Duo Pack in black (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1299,
    "newRank": 13
  },
  {
    "id": "m07",
    "slug": "navy-pique-knit-polo-tshirt",
    "name": "Navy Pique Cotton Polo",
    "category": "Men's Shirts & Tees",
    "department": "Men",
    "subcategory": "Polo Tees",
    "brand": "Deccan Studio",
    "material": "Cotton blend",
    "fabric": "Cotton blend",
    "occasions": [
      "Office",
      "Casual"
    ],
    "price": 899,
    "colours": [
      "Indigo",
      "Black"
    ],
    "stock": {
      "Indigo": {
        "S": 11,
        "M": 17,
        "L": 15,
        "XL": 10,
        "XXL": 6
      },
      "Black": {
        "S": 6,
        "M": 11,
        "L": 17,
        "XL": 15,
        "XXL": 10
      }
    },
    "skuRoot": "T2B-M07",
    "description": "Fine breathable pique knit polo with ribbed collar and clean two-button placket for smart-casual Fridays.",
    "fit": "Smart slim-regular fit",
    "care": "Machine wash cold.",
    "netQuantity": "1 polo t-shirt",
    "hsn": "6105",
    "gst": 5,
    "rating": 4.5,
    "reviewCount": 41,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/men_polo_navy.webp",
        "alt": "Navy Pique Cotton Polo in indigo (cotton blend)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1199
  },
  {
    "id": "m08",
    "slug": "mustard-pique-knit-polo-tshirt",
    "name": "Mustard Pique Cotton Polo",
    "category": "Men's Shirts & Tees",
    "department": "Men",
    "subcategory": "Polo Tees",
    "brand": "Deccan Studio",
    "material": "Cotton blend",
    "fabric": "Cotton blend",
    "occasions": [
      "Casual"
    ],
    "price": 899,
    "colours": [
      "Mustard",
      "Beige"
    ],
    "stock": {
      "Mustard": {
        "S": 8,
        "M": 12,
        "L": 11,
        "XL": 7,
        "XXL": 4
      },
      "Beige": {
        "S": 4,
        "M": 8,
        "L": 12,
        "XL": 11,
        "XXL": 7
      }
    },
    "skuRoot": "T2B-M08",
    "description": "Warm mustard pique cotton polo with subtle tipped collar and breathable side-vented hem.",
    "fit": "Smart regular fit",
    "care": "Machine wash cold.",
    "netQuantity": "1 polo t-shirt",
    "hsn": "6105",
    "gst": 5,
    "rating": 4.4,
    "reviewCount": 18,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/men_polo_yellow.webp",
        "alt": "Mustard Pique Cotton Polo in mustard (cotton blend)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1199
  },
  {
    "id": "me01",
    "slug": "mens-festive-jacquard-kurta-set",
    "name": "Men's Traditional Kurta Set",
    "category": "Men's Ethnic",
    "department": "Men",
    "subcategory": "Kurta Sets",
    "brand": "Kanchi Looms",
    "material": "Silk blend",
    "fabric": "Silk blend",
    "occasions": [
      "Wedding",
      "Festive"
    ],
    "price": 2299,
    "colours": [
      "Mustard",
      "Ivory"
    ],
    "stock": {
      "Mustard": {
        "S": 6,
        "M": 10,
        "L": 12,
        "XL": 8,
        "XXL": 4
      },
      "Ivory": {
        "S": 4,
        "M": 6,
        "L": 10,
        "XL": 12,
        "XXL": 8
      }
    },
    "skuRoot": "T2B-ME01",
    "description": "Warm festive mustard jacquard kurta set finished with tonal woven motifs and matching ivory cotton-silk pyjama.",
    "fit": "Classic straight fit",
    "care": "Dry clean only.",
    "netQuantity": "1 kurta, 1 churidar pyjama",
    "hsn": "6205",
    "gst": 12,
    "rating": 4.8,
    "reviewCount": 44,
    "featured": true,
    "photos": [
      {
        "src": "/editorial/men_kurta_yellow.webp",
        "alt": "Men's Traditional Kurta Set in mustard (silk blend)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 2999,
    "bestRank": 10,
    "trendingRank": 10
  },
  {
    "id": "me02",
    "slug": "hand-embroidered-motif-cotton-kurta",
    "name": "Embroidered Motif Cotton Kurta",
    "category": "Men's Ethnic",
    "department": "Men",
    "subcategory": "Festive Kurtas",
    "brand": "Indigo Craft",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Festive",
      "Casual"
    ],
    "price": 1499,
    "colours": [
      "Ivory",
      "Beige"
    ],
    "stock": {
      "Ivory": {
        "S": 7,
        "M": 11,
        "L": 10,
        "XL": 7,
        "XXL": 3
      },
      "Beige": {
        "S": 3,
        "M": 7,
        "L": 11,
        "XL": 10,
        "XXL": 7
      }
    },
    "skuRoot": "T2B-ME02",
    "description": "Handloom ivory cotton kurta elevated with artisanal folk-motif placket embroidery for daytime celebrations.",
    "fit": "Regular straight fit",
    "care": "Gentle cold hand wash.",
    "netQuantity": "1 kurta",
    "hsn": "6205",
    "gst": 12,
    "rating": 4.7,
    "reviewCount": 29,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/men_kurta_white_emb.webp",
        "alt": "Embroidered Motif Cotton Kurta in ivory (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1899,
    "newRank": 14
  },
  {
    "id": "me03",
    "slug": "charcoal-mandarin-kurta-with-stole",
    "name": "Charcoal Kurta with Woven Stole",
    "category": "Men's Ethnic",
    "department": "Men",
    "subcategory": "Kurta Sets",
    "brand": "Kashi Heritage",
    "material": "Silk blend",
    "fabric": "Silk blend",
    "occasions": [
      "Wedding",
      "Party"
    ],
    "price": 2199,
    "colours": [
      "Black",
      "Olive"
    ],
    "stock": {
      "Black": {
        "S": 5,
        "M": 8,
        "L": 9,
        "XL": 6,
        "XXL": 4
      },
      "Olive": {
        "S": 4,
        "M": 5,
        "L": 8,
        "XL": 9,
        "XXL": 6
      }
    },
    "skuRoot": "T2B-ME03",
    "description": "Minimalist matte charcoal mandarin kurta layered with a warm camel-toned textured stole for sangeets and dinners.",
    "fit": "Modern tailored fit",
    "care": "Dry clean recommended.",
    "netQuantity": "1 kurta, 1 woven stole",
    "hsn": "6205",
    "gst": 12,
    "rating": 4.8,
    "reviewCount": 26,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/men_kurta_studio.webp",
        "alt": "Charcoal Kurta with Woven Stole in black (silk blend)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 2799
  },
  {
    "id": "me04",
    "slug": "jaipur-rose-linen-festive-kurta",
    "name": "Jaipur Rose Festive Kurta",
    "category": "Men's Ethnic",
    "department": "Men",
    "subcategory": "Festive Kurtas",
    "brand": "Indigo Craft",
    "material": "Linen",
    "fabric": "Linen",
    "occasions": [
      "Festive",
      "Wedding"
    ],
    "price": 1699,
    "colours": [
      "Rose",
      "White"
    ],
    "stock": {
      "Rose": {
        "S": 6,
        "M": 9,
        "L": 8,
        "XL": 5,
        "XXL": 3
      },
      "White": {
        "S": 3,
        "M": 6,
        "L": 9,
        "XL": 8,
        "XXL": 5
      }
    },
    "skuRoot": "T2B-ME04",
    "description": "Vibrant Jaipur rose linen-cotton festive kurta cut cleanly for daytime weddings and haldi gatherings.",
    "fit": "Regular fit",
    "care": "Gentle wash cold.",
    "netQuantity": "1 kurta",
    "hsn": "6205",
    "gst": 12,
    "rating": 4.5,
    "reviewCount": 21,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/men_kurta_pink.webp",
        "alt": "Jaipur Rose Festive Kurta in rose (linen)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 2199
  },
  {
    "id": "me05",
    "slug": "classic-handloom-ivory-pathani-kurta",
    "name": "Classic Ivory Pathani Kurta",
    "category": "Men's Ethnic",
    "department": "Men",
    "subcategory": "Casual Kurtas",
    "brand": "Coromandel Cotton",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Festive",
      "Casual"
    ],
    "price": 1299,
    "colours": [
      "Ivory"
    ],
    "stock": {
      "Ivory": {
        "S": 9,
        "M": 13,
        "L": 12,
        "XL": 8,
        "XXL": 5
      }
    },
    "skuRoot": "T2B-ME05",
    "description": "Crisp handloom ivory Pathani silhouette with concealed placket and breathable everyday weight.",
    "fit": "Relaxed straight fit",
    "care": "Machine wash cold.",
    "netQuantity": "1 kurta",
    "hsn": "6205",
    "gst": 12,
    "rating": 4.6,
    "reviewCount": 32,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/men_kurta_classic_white.webp",
        "alt": "Classic Ivory Pathani Kurta in ivory (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z"
  },
  {
    "id": "kd01",
    "slug": "kids-mirror-work-chaniya-choli",
    "name": "Kids' Festive Ethnic Set",
    "category": "Kids' Clothing",
    "department": "Kids",
    "subcategory": "Girls Ethnic",
    "brand": "Tiny Threads",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Festive",
      "Wedding"
    ],
    "price": 1299,
    "colours": [
      "Maroon",
      "Rose"
    ],
    "stock": {
      "Maroon": {
        "2-3Y": 7,
        "4-5Y": 10,
        "6-7Y": 8,
        "8-10Y": 6
      },
      "Rose": {
        "2-3Y": 6,
        "4-5Y": 7,
        "6-7Y": 10,
        "8-10Y": 8
      }
    },
    "skuRoot": "T2B-KD01",
    "description": "Joyful hand-embroidered festive chaniya choli set lined in soft breathable cotton for all-day celebrations.",
    "fit": "Comfortable kids fit",
    "care": "Gentle cold hand wash.",
    "netQuantity": "1 choli, 1 flared skirt, 1 dupatta",
    "hsn": "6209",
    "gst": 12,
    "rating": 4.9,
    "reviewCount": 34,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/kids_ethnic_girl.webp",
        "alt": "Kids' Festive Ethnic Set in maroon (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1699,
    "newRank": 15
  },
  {
    "id": "kd02",
    "slug": "boys-cotton-mundu-shirt-set",
    "name": "Boys' Cotton Mundu & Shirt Set",
    "category": "Kids' Clothing",
    "department": "Kids",
    "subcategory": "Boys Ethnic",
    "brand": "Tiny Threads",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Festive",
      "Wedding"
    ],
    "price": 999,
    "colours": [
      "White",
      "Ivory"
    ],
    "stock": {
      "White": {
        "2-3Y": 9,
        "4-5Y": 12,
        "6-7Y": 10,
        "8-10Y": 7
      },
      "Ivory": {
        "2-3Y": 7,
        "4-5Y": 9,
        "6-7Y": 12,
        "8-10Y": 10
      }
    },
    "skuRoot": "T2B-KD02",
    "description": "Soft South Indian handloom shirt paired with an easy-wrap gold-bordered cotton mundu built for active kids.",
    "fit": "Easy festive fit",
    "care": "Cold wash separately.",
    "netQuantity": "1 shirt, 1 velcro-fit mundu",
    "hsn": "6205",
    "gst": 5,
    "rating": 4.8,
    "reviewCount": 28,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/kids_ethnic_boy_white.webp",
        "alt": "Boys' Cotton Mundu & Shirt Set in white (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1299
  },
  {
    "id": "kd03",
    "slug": "siblings-festive-handloom-combo",
    "name": "Kids' Traditional Handloom Set",
    "category": "Kids' Clothing",
    "department": "Kids",
    "subcategory": "Festive Sets",
    "brand": "Tiny Threads",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Festive"
    ],
    "price": 1199,
    "colours": [
      "Rust",
      "Ivory"
    ],
    "stock": {
      "Rust": {
        "2-3Y": 6,
        "4-5Y": 9,
        "6-7Y": 8,
        "8-10Y": 5
      },
      "Ivory": {
        "2-3Y": 5,
        "4-5Y": 6,
        "6-7Y": 9,
        "8-10Y": 8
      }
    },
    "skuRoot": "T2B-KD03",
    "description": "Handloom checks and soft zari-bordered weaves designed for coordinated family festive photographs.",
    "fit": "Relaxed breathable fit",
    "care": "Machine wash cold gentle.",
    "netQuantity": "1 ethnic shirt & bottom set",
    "hsn": "6209",
    "gst": 12,
    "rating": 4.7,
    "reviewCount": 23,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/kids_festive_children.webp",
        "alt": "Kids' Traditional Handloom Set in rust (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1499
  },
  {
    "id": "kd04",
    "slug": "toddler-embroidered-kurta-dhoti-set",
    "name": "Toddler Kurta & Dhoti Set",
    "category": "Kids' Clothing",
    "department": "Kids",
    "subcategory": "Boys Ethnic",
    "brand": "Tiny Threads",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Festive",
      "Wedding"
    ],
    "price": 899,
    "colours": [
      "Ivory",
      "Mustard"
    ],
    "stock": {
      "Ivory": {
        "2-3Y": 10,
        "4-5Y": 12,
        "6-7Y": 9,
        "8-10Y": 6
      },
      "Mustard": {
        "2-3Y": 6,
        "4-5Y": 10,
        "6-7Y": 12,
        "8-10Y": 9
      }
    },
    "skuRoot": "T2B-KD04",
    "description": "Lightly embroidered white cotton kurta paired with an ultra-soft elasticated dhoti for effortless dressing.",
    "fit": "Soft pull-on fit",
    "care": "Gentle cold wash.",
    "netQuantity": "1 kurta, 1 elasticated dhoti",
    "hsn": "6209",
    "gst": 5,
    "rating": 4.8,
    "reviewCount": 19,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/kids_ethnic_child.webp",
        "alt": "Toddler Kurta & Dhoti Set in ivory (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1199
  },
  {
    "id": "kd05",
    "slug": "girls-silk-blend-pattu-pavadai",
    "name": "Girls' Silk-Blend Pattu Pavadai",
    "category": "Kids' Clothing",
    "department": "Kids",
    "subcategory": "Girls Ethnic",
    "brand": "Kanchi Looms",
    "material": "Silk blend",
    "fabric": "Silk blend",
    "occasions": [
      "Wedding",
      "Festive"
    ],
    "price": 1499,
    "colours": [
      "Maroon",
      "Mustard"
    ],
    "stock": {
      "Maroon": {
        "2-3Y": 5,
        "4-5Y": 7,
        "6-7Y": 6,
        "8-10Y": 4
      },
      "Mustard": {
        "2-3Y": 4,
        "4-5Y": 5,
        "6-7Y": 7,
        "8-10Y": 6
      }
    },
    "skuRoot": "T2B-KD05",
    "description": "Rich traditional crimson and gold pattu pavadai skirt set with soft cotton lining inside to prevent itching.",
    "fit": "Lined soft fit",
    "care": "Dry clean recommended.",
    "netQuantity": "1 blouse, 1 woven skirt",
    "hsn": "6209",
    "gst": 12,
    "rating": 4.9,
    "reviewCount": 27,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/kids_traditional_girl.webp",
        "alt": "Girls' Silk-Blend Pattu Pavadai in maroon (silk blend)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1999
  },
  {
    "id": "kd06",
    "slug": "kids-sunshine-cotton-crew-tee",
    "name": "Kids' Soft Cotton Crew Tee",
    "category": "Kids' Clothing",
    "department": "Kids",
    "subcategory": "Casual Wear",
    "brand": "Tiny Threads",
    "material": "Cotton",
    "fabric": "Cotton",
    "occasions": [
      "Casual"
    ],
    "price": 399,
    "colours": [
      "Mustard",
      "White"
    ],
    "stock": {
      "Mustard": {
        "2-3Y": 16,
        "4-5Y": 20,
        "6-7Y": 18,
        "8-10Y": 12
      },
      "White": {
        "2-3Y": 12,
        "4-5Y": 16,
        "6-7Y": 20,
        "8-10Y": 18
      }
    },
    "skuRoot": "T2B-KD06",
    "description": "Super-soft combed cotton everyday tee in cheerful sunshine mustard designed for repeated wash cycles.",
    "fit": "Playful regular fit",
    "care": "Machine wash cold.",
    "netQuantity": "1 cotton t-shirt",
    "hsn": "6109",
    "gst": 5,
    "rating": 4.6,
    "reviewCount": 41,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/kids_casual_yellow_shirt.webp",
        "alt": "Kids' Soft Cotton Crew Tee in mustard (cotton)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 499
  },
  {
    "id": "kd07",
    "slug": "boys-ivory-nehru-jacket-kurta-set",
    "name": "Boys' Nehru Jacket Kurta Set",
    "category": "Kids' Clothing",
    "department": "Kids",
    "subcategory": "Boys Ethnic",
    "brand": "Kashi Heritage",
    "material": "Silk blend",
    "fabric": "Silk blend",
    "occasions": [
      "Wedding",
      "Festive"
    ],
    "price": 1449,
    "colours": [
      "Ivory",
      "Beige"
    ],
    "stock": {
      "Ivory": {
        "2-3Y": 4,
        "4-5Y": 7,
        "6-7Y": 8,
        "8-10Y": 5
      },
      "Beige": {
        "2-3Y": 5,
        "4-5Y": 4,
        "6-7Y": 7,
        "8-10Y": 8
      }
    },
    "skuRoot": "T2B-KD07",
    "description": "Regal ivory jacquard waistcoat layered over crisp matching kurta and pyjama for family weddings.",
    "fit": "Smart tailored fit",
    "care": "Dry clean only.",
    "netQuantity": "1 kurta, 1 Nehru jacket, 1 pyjama",
    "hsn": "6205",
    "gst": 12,
    "rating": 4.9,
    "reviewCount": 22,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/kids_festive_boy_outdoors.webp",
        "alt": "Boys' Nehru Jacket Kurta Set in ivory (silk blend)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1899,
    "newRank": 16
  },
  {
    "id": "kd08",
    "slug": "kids-festive-brocade-ethnic-set",
    "name": "Kids' Brocade Festive Set",
    "category": "Kids' Clothing",
    "department": "Kids",
    "subcategory": "Girls Ethnic",
    "brand": "Tiny Threads",
    "material": "Silk blend",
    "fabric": "Silk blend",
    "occasions": [
      "Festive",
      "Wedding"
    ],
    "price": 1349,
    "colours": [
      "Rust",
      "Teal"
    ],
    "stock": {
      "Rust": {
        "2-3Y": 5,
        "4-5Y": 6,
        "6-7Y": 7,
        "8-10Y": 4
      },
      "Teal": {
        "2-3Y": 4,
        "4-5Y": 5,
        "6-7Y": 6,
        "8-10Y": 7
      }
    },
    "skuRoot": "T2B-KD08",
    "description": "Vibrant heritage drape pairing emerald brocade blouse with woven saffron-red festive borders.",
    "fit": "Easy adjustable fit",
    "care": "Dry clean or gentle hand wash.",
    "netQuantity": "1 draped ethnic outfit set",
    "hsn": "6209",
    "gst": 12,
    "rating": 4.7,
    "reviewCount": 16,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/kids_festive_turban.webp",
        "alt": "Kids' Brocade Festive Set in rust (silk blend)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1799
  },
  {
    "id": "p29",
    "slug": "organza-dupatta-with-scalloped-edge",
    "name": "Scalloped Organza Dupatta",
    "category": "Accessories",
    "department": "Accessories",
    "subcategory": "Dupattas",
    "brand": "TOUCH2BUY Atelier",
    "material": "Organza",
    "fabric": "Organza",
    "occasions": [
      "Wedding",
      "Festive"
    ],
    "price": 799,
    "colours": [
      "Rose",
      "Ivory",
      "Sage"
    ],
    "stock": {
      "Rose": {
        "Free size": 15
      },
      "Ivory": {
        "Free size": 13
      },
      "Sage": {
        "Free size": 11
      }
    },
    "skuRoot": "T2B-P29",
    "description": "Sheer glass organza finished with fine tonal thread embroidery along delicate scalloped borders.",
    "fit": "Full drape",
    "care": "Dry clean only.",
    "netQuantity": "1 dupatta (2.3 m x 0.9 m)",
    "hsn": "6214",
    "gst": 5,
    "rating": 4.7,
    "reviewCount": 30,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/dupatta_organza_rose.webp",
        "alt": "Scalloped Organza Dupatta in rose (organza)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z"
  },
  {
    "id": "ac02",
    "slug": "antique-gold-ruby-temple-jhumkas",
    "name": "Antique Gold Temple Jhumkas",
    "category": "Accessories",
    "department": "Accessories",
    "subcategory": "Jewellery",
    "brand": "Kanchi Looms",
    "material": "Brass alloy",
    "fabric": "Brass alloy",
    "occasions": [
      "Wedding",
      "Festive"
    ],
    "price": 599,
    "colours": [
      "Mustard"
    ],
    "stock": {
      "Mustard": {
        "Free size": 18
      }
    },
    "skuRoot": "T2B-AC02",
    "description": "Hand-finished matte antique gold bell jhumkas highlighted with deep ruby-tone Kemp stones.",
    "fit": "Statement drop",
    "care": "Wipe clean with dry cloth; keep in pouch.",
    "netQuantity": "1 pair of earrings",
    "hsn": "7117",
    "gst": 3,
    "rating": 4.8,
    "reviewCount": 52,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/acc_jhumka_gold.webp",
        "alt": "Antique Gold Temple Jhumkas in mustard (brass alloy)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 799
  },
  {
    "id": "ac03",
    "slug": "kundan-pearl-bridal-drop-earrings",
    "name": "Kundan Pearl Bridal Earrings",
    "category": "Accessories",
    "department": "Accessories",
    "subcategory": "Jewellery",
    "brand": "Kanchi Looms",
    "material": "Brass alloy",
    "fabric": "Brass alloy",
    "occasions": [
      "Wedding",
      "Party"
    ],
    "price": 899,
    "colours": [
      "Ivory",
      "Rose"
    ],
    "stock": {
      "Ivory": {
        "Free size": 12
      },
      "Rose": {
        "Free size": 10
      }
    },
    "skuRoot": "T2B-AC03",
    "description": "Ornate floral kundan studs suspending lustrous baroque faux pearl drops \u2014 pairs effortlessly with silk sarees.",
    "fit": "Bridal drop",
    "care": "Store in dry airtight box away from moisture.",
    "netQuantity": "1 pair of earrings",
    "hsn": "7117",
    "gst": 3,
    "rating": 4.9,
    "reviewCount": 41,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/acc_bridal_pearl_earrings.webp",
        "alt": "Kundan Pearl Bridal Earrings in ivory (brass alloy)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1199
  },
  {
    "id": "ac04",
    "slug": "handcrafted-gold-tone-festive-drops",
    "name": "Handcrafted Gold Festive Drops",
    "category": "Accessories",
    "department": "Accessories",
    "subcategory": "Jewellery",
    "brand": "Deccan Studio",
    "material": "Brass alloy",
    "fabric": "Brass alloy",
    "occasions": [
      "Festive",
      "Party"
    ],
    "price": 449,
    "colours": [
      "Mustard"
    ],
    "stock": {
      "Mustard": {
        "Free size": 20
      }
    },
    "skuRoot": "T2B-AC04",
    "description": "Featherlight gold-plated crescent drop earrings accented with delicate rose-cut crystal details.",
    "fit": "Lightweight drop",
    "care": "Keep away from perfume and water.",
    "netQuantity": "1 pair of earrings",
    "hsn": "7117",
    "gst": 3,
    "rating": 4.5,
    "reviewCount": 24,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/acc_marble_earrings.webp",
        "alt": "Handcrafted Gold Festive Drops in mustard (brass alloy)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 599
  },
  {
    "id": "ac05",
    "slug": "hand-beaded-zari-potli-clutch",
    "name": "Hand-Beaded Bridal Clutch",
    "category": "Accessories",
    "department": "Accessories",
    "subcategory": "Bags & Clutches",
    "brand": "Kashi Heritage",
    "material": "Silk blend",
    "fabric": "Silk blend",
    "occasions": [
      "Wedding",
      "Party"
    ],
    "price": 999,
    "colours": [
      "Beige",
      "Maroon"
    ],
    "stock": {
      "Beige": {
        "Free size": 9
      },
      "Maroon": {
        "Free size": 7
      }
    },
    "skuRoot": "T2B-AC05",
    "description": "Champagne silk evening clutch richly hand-beaded with antique seed pearls and subtle gold zari framing.",
    "fit": "Compact evening size",
    "care": "Spot clean gently.",
    "netQuantity": "1 clutch with detachable chain",
    "hsn": "4202",
    "gst": 12,
    "rating": 4.8,
    "reviewCount": 33,
    "featured": false,
    "photos": [
      {
        "src": "/editorial/acc_beaded_clutch.webp",
        "alt": "Hand-Beaded Bridal Clutch in beige (silk blend)"
      }
    ],
    "isDemo": true,
    "listedAt": "2026-12-15T10:00:00Z",
    "mrp": 1399,
    "newRank": 17
  }
];

export const demoCoupons: DemoCoupon[] = [
  {
    "code": "WELCOME10",
    "kind": "percent",
    "value": 10,
    "minOrder": 999,
    "maxDiscount": 500,
    "maxUses": 500,
    "used": 48,
    "active": true,
    "endsAt": "2027-03-31T23:59:59Z",
    "label": "10% off orders \u20b9999+ (up to \u20b9500) [DEMO]"
  },
  {
    "code": "FIRSTBUY15",
    "kind": "percent",
    "value": 15,
    "minOrder": 1499,
    "maxDiscount": 750,
    "maxUses": 300,
    "used": 29,
    "active": true,
    "endsAt": "2027-03-31T23:59:59Z",
    "label": "15% off first buy \u20b91,499+ (up to \u20b9750) [DEMO]"
  },
  {
    "code": "FASHION20",
    "kind": "percent",
    "value": 20,
    "minOrder": 2999,
    "maxDiscount": 1200,
    "maxUses": 200,
    "used": 14,
    "active": true,
    "endsAt": "2027-02-28T23:59:59Z",
    "label": "20% off orders \u20b92,999+ (up to \u20b91,200) [DEMO]"
  },
  {
    "code": "FESTIVE25",
    "kind": "percent",
    "value": 25,
    "minOrder": 4999,
    "maxDiscount": 2000,
    "maxUses": 100,
    "used": 11,
    "active": true,
    "endsAt": "2027-01-31T23:59:59Z",
    "label": "25% off festive orders \u20b94,999+ (up to \u20b92,000) [DEMO]"
  }
];

export const demoReviews: Record<string, { counts: Record<number, number>; items: Review[] }> = {
  "p01": {
    "counts": {
      "5": 44,
      "4": 18,
      "3": 7,
      "2": 2,
      "1": 1
    },
    "items": [
      {
        "stars": 5,
        "title": "Crisp print & breathable cotton",
        "author": "Ananya S. (DEMO)",
        "size": "M",
        "city": "Chennai",
        "date": "18 Dec 2026",
        "hasPhoto": true,
        "text": "DEMO REVIEW: True to size, breathable for humid weather and zero colour bleed in a cold wash. The dupatta drapes generously.",
        "isDemo": true
      },
      {
        "stars": 4,
        "title": "Useful pockets, snug sleeves",
        "author": "Priya V. (DEMO)",
        "size": "L",
        "city": "Pune",
        "date": "10 Dec 2026",
        "hasPhoto": false,
        "text": "DEMO REVIEW: Great flare and sturdy side pockets. Sleeves are slightly tailored, so size up if you prefer a loose armhole.",
        "isDemo": true
      }
    ]
  },
  "p05": {
    "counts": {
      "5": 50,
      "4": 10,
      "3": 3,
      "2": 1,
      "1": 0
    },
    "items": [
      {
        "stars": 5,
        "title": "Rich zari border in daylight",
        "author": "Meera K. (DEMO)",
        "size": "Free size",
        "city": "Bengaluru",
        "date": "14 Dec 2026",
        "hasPhoto": true,
        "text": "DEMO REVIEW: Authentic deep maroon shade and clean antique temple weave. Arrived neatly folded with separate blouse piece.",
        "isDemo": true
      }
    ]
  },
  "me01": {
    "counts": {
      "5": 30,
      "4": 10,
      "3": 3,
      "2": 1,
      "1": 0
    },
    "items": [
      {
        "stars": 5,
        "title": "Comfortable festive fit",
        "author": "Karthik M. (DEMO)",
        "size": "L",
        "city": "Coimbatore",
        "date": "08 Dec 2026",
        "hasPhoto": false,
        "text": "DEMO REVIEW: Subtle festive sheen without feeling stiff or heavy during evening family events.",
        "isDemo": true
      }
    ]
  }
};

export const demoHomeReviews = [
  {
    "productId": "p05",
    "author": "Meera K. (DEMO)",
    "title": "Rich temple zari",
    "stars": 5,
    "size": "Free size",
    "city": "Bengaluru",
    "text": "Deep maroon shade matches daylight closely. Arrived neatly folded with a separate blouse piece.",
    "isDemo": true
  },
  {
    "productId": "p01",
    "author": "Ananya S. (DEMO)",
    "title": "Light & breathable",
    "stars": 5,
    "size": "M",
    "city": "Chennai",
    "text": "Comfortable cotton for humid weather, useful deep pockets, and the indigo did not run.",
    "isDemo": true
  },
  {
    "productId": "me01",
    "author": "Karthik M. (DEMO)",
    "title": "Festive comfort",
    "stars": 4,
    "size": "L",
    "city": "Coimbatore",
    "text": "Clean shoulder fit and breathable lining suitable for long family functions.",
    "isDemo": true
  }
];

export const demoCustomers: DemoCustomer[] = [
  {
    "id": "DEMO-CUST-001",
    "name": "Ananya Subramanian (Demo)",
    "email": "demo.customer01@touch2buy.example",
    "phone": "9000010000",
    "city": "Chennai",
    "state": "Tamil Nadu",
    "pincode": "600004",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-002",
    "name": "Karthik Menon (Demo)",
    "email": "demo.customer02@touch2buy.example",
    "phone": "9000010111",
    "city": "Bengaluru",
    "state": "Karnataka",
    "pincode": "560038",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-003",
    "name": "Divya Nair (Demo)",
    "email": "demo.customer03@touch2buy.example",
    "phone": "9000010222",
    "city": "Hyderabad",
    "state": "Telangana",
    "pincode": "500034",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-004",
    "name": "Rohan Kulkarni (Demo)",
    "email": "demo.customer04@touch2buy.example",
    "phone": "9000010333",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400050",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-005",
    "name": "Meera Krishnan (Demo)",
    "email": "demo.customer05@touch2buy.example",
    "phone": "9000010444",
    "city": "Pune",
    "state": "Maharashtra",
    "pincode": "411001",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-006",
    "name": "Aditya Sharma (Demo)",
    "email": "demo.customer06@touch2buy.example",
    "phone": "9000010555",
    "city": "Delhi",
    "state": "Delhi",
    "pincode": "110003",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-007",
    "name": "Nithya Raman (Demo)",
    "email": "demo.customer07@touch2buy.example",
    "phone": "9000010666",
    "city": "Kochi",
    "state": "Kerala",
    "pincode": "682016",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-008",
    "name": "Vikram Patel (Demo)",
    "email": "demo.customer08@touch2buy.example",
    "phone": "9000010777",
    "city": "Coimbatore",
    "state": "Tamil Nadu",
    "pincode": "641018",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-009",
    "name": "Sneha Iyer (Demo)",
    "email": "demo.customer09@touch2buy.example",
    "phone": "9000010888",
    "city": "Kolkata",
    "state": "West Bengal",
    "pincode": "700019",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-010",
    "name": "Arjun Rao (Demo)",
    "email": "demo.customer10@touch2buy.example",
    "phone": "9000010999",
    "city": "Ahmedabad",
    "state": "Gujarat",
    "pincode": "380009",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-011",
    "name": "Lakshmi Narayanan (Demo)",
    "email": "demo.customer11@touch2buy.example",
    "phone": "9000011110",
    "city": "Chennai",
    "state": "Tamil Nadu",
    "pincode": "600004",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-012",
    "name": "Priya Verma (Demo)",
    "email": "demo.customer12@touch2buy.example",
    "phone": "9000011221",
    "city": "Bengaluru",
    "state": "Karnataka",
    "pincode": "560038",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-013",
    "name": "Siddharth Bose (Demo)",
    "email": "demo.customer13@touch2buy.example",
    "phone": "9000011332",
    "city": "Hyderabad",
    "state": "Telangana",
    "pincode": "500034",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-014",
    "name": "Kavya Reddy (Demo)",
    "email": "demo.customer14@touch2buy.example",
    "phone": "9000011443",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400050",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-015",
    "name": "Deepak Gupta (Demo)",
    "email": "demo.customer15@touch2buy.example",
    "phone": "9000011554",
    "city": "Pune",
    "state": "Maharashtra",
    "pincode": "411001",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-016",
    "name": "Harini Balaji (Demo)",
    "email": "demo.customer16@touch2buy.example",
    "phone": "9000011665",
    "city": "Delhi",
    "state": "Delhi",
    "pincode": "110003",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-017",
    "name": "Nikhil Joshi (Demo)",
    "email": "demo.customer17@touch2buy.example",
    "phone": "9000011776",
    "city": "Kochi",
    "state": "Kerala",
    "pincode": "682016",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-018",
    "name": "Shruti Desai (Demo)",
    "email": "demo.customer18@touch2buy.example",
    "phone": "9000011887",
    "city": "Coimbatore",
    "state": "Tamil Nadu",
    "pincode": "641018",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-019",
    "name": "Varun Hegde (Demo)",
    "email": "demo.customer19@touch2buy.example",
    "phone": "9000011998",
    "city": "Kolkata",
    "state": "West Bengal",
    "pincode": "700019",
    "isDemo": true
  },
  {
    "id": "DEMO-CUST-020",
    "name": "Gayathri Sundar (Demo)",
    "email": "demo.customer20@touch2buy.example",
    "phone": "9000012109",
    "city": "Ahmedabad",
    "state": "Gujarat",
    "pincode": "380009",
    "isDemo": true
  }
];

export const demoOrders: DemoOrder[] = [
  {
    "number": "DEMO-1001",
    "customerId": "DEMO-CUST-001",
    "customerName": "Ananya Subramanian (Demo)",
    "city": "Chennai",
    "state": "Tamil Nadu",
    "date": "2026-10-03",
    "month": "2026-10",
    "status": "delivered",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "p05",
        "name": "Kanchipuram Pure Silk Saree",
        "category": "Sarees",
        "sku": "T2B-P05-MAR-FREESIZE",
        "colour": "Maroon",
        "size": "Free size",
        "qty": 1,
        "price": 8499
      },
      {
        "productId": "p04",
        "name": "Mulmul Pintuck A-Line Kurta",
        "category": "Kurtis & Suits",
        "sku": "T2B-P04-SAG-XS",
        "colour": "Sage",
        "size": "XS",
        "qty": 1,
        "price": 999
      }
    ],
    "itemsTotal": 9498,
    "couponCode": "WELCOME10",
    "discount": 500,
    "deliveryFee": 0,
    "total": 8998,
    "isDemo": true
  },
  {
    "number": "DEMO-1002",
    "customerId": "DEMO-CUST-002",
    "customerName": "Karthik Menon (Demo)",
    "city": "Bengaluru",
    "state": "Karnataka",
    "date": "2026-11-04",
    "month": "2026-11",
    "status": "delivered",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "p06",
        "name": "Chettinad Handloom Check Cotton Saree",
        "category": "Sarees",
        "sku": "T2B-P06-RUS-FREESIZE",
        "colour": "Rust",
        "size": "Free size",
        "qty": 2,
        "price": 1299
      }
    ],
    "itemsTotal": 2598,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 2598,
    "isDemo": true
  },
  {
    "number": "DEMO-1003",
    "customerId": "DEMO-CUST-003",
    "customerName": "Divya Nair (Demo)",
    "city": "Hyderabad",
    "state": "Telangana",
    "date": "2026-12-05",
    "month": "2026-12",
    "status": "delivered",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "p01",
        "name": "Embroidered Anarkali Kurta with Dupatta",
        "category": "Kurtis & Suits",
        "sku": "T2B-P01-IND-XS",
        "colour": "Indigo",
        "size": "XS",
        "qty": 1,
        "price": 1799
      },
      {
        "productId": "p23",
        "name": "Crushed Viscose Wide-Leg Palazzo",
        "category": "Dresses & Tops",
        "sku": "T2B-P23-MUS-XS",
        "colour": "Mustard",
        "size": "XS",
        "qty": 1,
        "price": 899
      }
    ],
    "itemsTotal": 2698,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 2698,
    "isDemo": true
  },
  {
    "number": "DEMO-1004",
    "customerId": "DEMO-CUST-004",
    "customerName": "Rohan Kulkarni (Demo)",
    "city": "Mumbai",
    "state": "Maharashtra",
    "date": "2026-10-06",
    "month": "2026-10",
    "status": "shipped",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "p02",
        "name": "Straight Cotton Kurta with Pockets",
        "category": "Kurtis & Suits",
        "sku": "T2B-P02-IVO-XS",
        "colour": "Ivory",
        "size": "XS",
        "qty": 2,
        "price": 799
      }
    ],
    "itemsTotal": 1598,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 1598,
    "isDemo": true
  },
  {
    "number": "DEMO-1005",
    "customerId": "DEMO-CUST-005",
    "customerName": "Meera Krishnan (Demo)",
    "city": "Pune",
    "state": "Maharashtra",
    "date": "2026-11-07",
    "month": "2026-11",
    "status": "packed",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "m01",
        "name": "Premium Men's Casual Shirt",
        "category": "Men's Shirts & Tees",
        "sku": "T2B-M01-WHI-S",
        "colour": "White",
        "size": "S",
        "qty": 1,
        "price": 1399
      },
      {
        "productId": "kd01",
        "name": "Kids' Festive Ethnic Set",
        "category": "Kids' Clothing",
        "sku": "T2B-KD01-MAR-2-3Y",
        "colour": "Maroon",
        "size": "2-3Y",
        "qty": 1,
        "price": 1299
      }
    ],
    "itemsTotal": 2698,
    "couponCode": "WELCOME10",
    "discount": 269,
    "deliveryFee": 0,
    "total": 2429,
    "isDemo": true
  },
  {
    "number": "DEMO-1006",
    "customerId": "DEMO-CUST-006",
    "customerName": "Aditya Sharma (Demo)",
    "city": "Delhi",
    "state": "Delhi",
    "date": "2026-12-08",
    "month": "2026-12",
    "status": "placed",
    "paymentMethod": "cod",
    "paymentStatus": "due",
    "items": [
      {
        "productId": "me01",
        "name": "Men's Traditional Kurta Set",
        "category": "Men's Ethnic",
        "sku": "T2B-ME01-MUS-S",
        "colour": "Mustard",
        "size": "S",
        "qty": 2,
        "price": 2299
      }
    ],
    "itemsTotal": 4598,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 4598,
    "isDemo": true
  },
  {
    "number": "DEMO-1007",
    "customerId": "DEMO-CUST-007",
    "customerName": "Nithya Raman (Demo)",
    "city": "Kochi",
    "state": "Kerala",
    "date": "2026-10-09",
    "month": "2026-10",
    "status": "delivered",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "kd01",
        "name": "Kids' Festive Ethnic Set",
        "category": "Kids' Clothing",
        "sku": "T2B-KD01-MAR-2-3Y",
        "colour": "Maroon",
        "size": "2-3Y",
        "qty": 1,
        "price": 1299
      },
      {
        "productId": "p05",
        "name": "Kanchipuram Pure Silk Saree",
        "category": "Sarees",
        "sku": "T2B-P05-MAR-FREESIZE",
        "colour": "Maroon",
        "size": "Free size",
        "qty": 1,
        "price": 8499
      }
    ],
    "itemsTotal": 9798,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 9798,
    "isDemo": true
  },
  {
    "number": "DEMO-1008",
    "customerId": "DEMO-CUST-008",
    "customerName": "Vikram Patel (Demo)",
    "city": "Coimbatore",
    "state": "Tamil Nadu",
    "date": "2026-11-10",
    "month": "2026-11",
    "status": "cancelled",
    "paymentMethod": "online",
    "paymentStatus": "refunded",
    "items": [
      {
        "productId": "p29",
        "name": "Scalloped Organza Dupatta",
        "category": "Accessories",
        "sku": "T2B-P29-ROS-FREESIZE",
        "colour": "Rose",
        "size": "Free size",
        "qty": 2,
        "price": 799
      }
    ],
    "itemsTotal": 1598,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 1598,
    "isDemo": true
  },
  {
    "number": "DEMO-1009",
    "customerId": "DEMO-CUST-009",
    "customerName": "Sneha Iyer (Demo)",
    "city": "Kolkata",
    "state": "West Bengal",
    "date": "2026-12-11",
    "month": "2026-12",
    "status": "awaiting_payment",
    "paymentMethod": "online",
    "paymentStatus": "pending",
    "items": [
      {
        "productId": "ac02",
        "name": "Antique Gold Temple Jhumkas",
        "category": "Accessories",
        "sku": "T2B-AC02-MUS-FREESIZE",
        "colour": "Mustard",
        "size": "Free size",
        "qty": 1,
        "price": 599
      },
      {
        "productId": "p31",
        "name": "Sequinned Georgette Party Saree",
        "category": "Sarees",
        "sku": "T2B-P31-BLA-FREESIZE",
        "colour": "Black",
        "size": "Free size",
        "qty": 1,
        "price": 2899
      }
    ],
    "itemsTotal": 3498,
    "couponCode": "WELCOME10",
    "discount": 349,
    "deliveryFee": 0,
    "total": 3149,
    "isDemo": true
  },
  {
    "number": "DEMO-1010",
    "customerId": "DEMO-CUST-010",
    "customerName": "Arjun Rao (Demo)",
    "city": "Ahmedabad",
    "state": "Gujarat",
    "date": "2026-10-12",
    "month": "2026-10",
    "status": "delivered",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "p08",
        "name": "Traditional Banarasi Silk Saree",
        "category": "Sarees",
        "sku": "T2B-P08-IND-FREESIZE",
        "colour": "Indigo",
        "size": "Free size",
        "qty": 2,
        "price": 5999
      }
    ],
    "itemsTotal": 11998,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 11998,
    "isDemo": true
  },
  {
    "number": "DEMO-1011",
    "customerId": "DEMO-CUST-011",
    "customerName": "Lakshmi Narayanan (Demo)",
    "city": "Chennai",
    "state": "Tamil Nadu",
    "date": "2026-11-13",
    "month": "2026-11",
    "status": "delivered",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "p07",
        "name": "Mangalagiri Cotton Zari Border Saree",
        "category": "Sarees",
        "sku": "T2B-P07-TEA-FREESIZE",
        "colour": "Teal",
        "size": "Free size",
        "qty": 1,
        "price": 1449
      },
      {
        "productId": "k07",
        "name": "Indigo Woven Festive Kurti Set",
        "category": "Kurtis & Suits",
        "sku": "T2B-K07-IND-XS",
        "colour": "Indigo",
        "size": "XS",
        "qty": 1,
        "price": 1599
      }
    ],
    "itemsTotal": 3048,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 3048,
    "isDemo": true
  },
  {
    "number": "DEMO-1012",
    "customerId": "DEMO-CUST-012",
    "customerName": "Priya Verma (Demo)",
    "city": "Bengaluru",
    "state": "Karnataka",
    "date": "2026-12-14",
    "month": "2026-12",
    "status": "delivered",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "p27",
        "name": "Designer Festive Kurti Set",
        "category": "Kurtis & Suits",
        "sku": "T2B-P27-MAR-XS",
        "colour": "Maroon",
        "size": "XS",
        "qty": 2,
        "price": 2499
      }
    ],
    "itemsTotal": 4998,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 4998,
    "isDemo": true
  },
  {
    "number": "DEMO-1013",
    "customerId": "DEMO-CUST-013",
    "customerName": "Siddharth Bose (Demo)",
    "city": "Hyderabad",
    "state": "Telangana",
    "date": "2026-10-15",
    "month": "2026-10",
    "status": "delivered",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "p14",
        "name": "Belted Linen Midi Shirt Dress",
        "category": "Dresses & Tops",
        "sku": "T2B-P14-OLI-XS",
        "colour": "Olive",
        "size": "XS",
        "qty": 1,
        "price": 2199
      },
      {
        "productId": "m07",
        "name": "Navy Pique Cotton Polo",
        "category": "Men's Shirts & Tees",
        "sku": "T2B-M07-IND-S",
        "colour": "Indigo",
        "size": "S",
        "qty": 1,
        "price": 899
      }
    ],
    "itemsTotal": 3098,
    "couponCode": "WELCOME10",
    "discount": 309,
    "deliveryFee": 0,
    "total": 2789,
    "isDemo": true
  },
  {
    "number": "DEMO-1014",
    "customerId": "DEMO-CUST-014",
    "customerName": "Kavya Reddy (Demo)",
    "city": "Mumbai",
    "state": "Maharashtra",
    "date": "2026-11-16",
    "month": "2026-11",
    "status": "shipped",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "p20",
        "name": "Boxy Linen-Blend Camp Shirt",
        "category": "Dresses & Tops",
        "sku": "T2B-P20-SAG-XS",
        "colour": "Sage",
        "size": "XS",
        "qty": 2,
        "price": 1299
      }
    ],
    "itemsTotal": 2598,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 2598,
    "isDemo": true
  },
  {
    "number": "DEMO-1015",
    "customerId": "DEMO-CUST-015",
    "customerName": "Deepak Gupta (Demo)",
    "city": "Pune",
    "state": "Maharashtra",
    "date": "2026-12-17",
    "month": "2026-12",
    "status": "packed",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "m05",
        "name": "Classic Cotton T-Shirt",
        "category": "Men's Shirts & Tees",
        "sku": "T2B-M05-IVO-S",
        "colour": "Ivory",
        "size": "S",
        "qty": 1,
        "price": 599
      },
      {
        "productId": "kd05",
        "name": "Girls' Silk-Blend Pattu Pavadai",
        "category": "Kids' Clothing",
        "sku": "T2B-KD05-MAR-2-3Y",
        "colour": "Maroon",
        "size": "2-3Y",
        "qty": 1,
        "price": 1499
      }
    ],
    "itemsTotal": 2098,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 2098,
    "isDemo": true
  },
  {
    "number": "DEMO-1016",
    "customerId": "DEMO-CUST-016",
    "customerName": "Harini Balaji (Demo)",
    "city": "Delhi",
    "state": "Delhi",
    "date": "2026-10-18",
    "month": "2026-10",
    "status": "placed",
    "paymentMethod": "cod",
    "paymentStatus": "due",
    "items": [
      {
        "productId": "me02",
        "name": "Embroidered Motif Cotton Kurta",
        "category": "Men's Ethnic",
        "sku": "T2B-ME02-IVO-S",
        "colour": "Ivory",
        "size": "S",
        "qty": 2,
        "price": 1499
      }
    ],
    "itemsTotal": 2998,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 2998,
    "isDemo": true
  },
  {
    "number": "DEMO-1017",
    "customerId": "DEMO-CUST-017",
    "customerName": "Nikhil Joshi (Demo)",
    "city": "Kochi",
    "state": "Kerala",
    "date": "2026-11-19",
    "month": "2026-11",
    "status": "delivered",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "kd04",
        "name": "Toddler Kurta & Dhoti Set",
        "category": "Kids' Clothing",
        "sku": "T2B-KD04-IVO-2-3Y",
        "colour": "Ivory",
        "size": "2-3Y",
        "qty": 1,
        "price": 899
      },
      {
        "productId": "p07",
        "name": "Mangalagiri Cotton Zari Border Saree",
        "category": "Sarees",
        "sku": "T2B-P07-TEA-FREESIZE",
        "colour": "Teal",
        "size": "Free size",
        "qty": 1,
        "price": 1449
      }
    ],
    "itemsTotal": 2348,
    "couponCode": "WELCOME10",
    "discount": 234,
    "deliveryFee": 0,
    "total": 2114,
    "isDemo": true
  },
  {
    "number": "DEMO-1018",
    "customerId": "DEMO-CUST-018",
    "customerName": "Shruti Desai (Demo)",
    "city": "Coimbatore",
    "state": "Tamil Nadu",
    "date": "2026-12-20",
    "month": "2026-12",
    "status": "cancelled",
    "paymentMethod": "online",
    "paymentStatus": "refunded",
    "items": [
      {
        "productId": "ac04",
        "name": "Handcrafted Gold Festive Drops",
        "category": "Accessories",
        "sku": "T2B-AC04-MUS-FREESIZE",
        "colour": "Mustard",
        "size": "Free size",
        "qty": 2,
        "price": 449
      }
    ],
    "itemsTotal": 898,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 79,
    "total": 977,
    "isDemo": true
  },
  {
    "number": "DEMO-1019",
    "customerId": "DEMO-CUST-019",
    "customerName": "Varun Hegde (Demo)",
    "city": "Kolkata",
    "state": "West Bengal",
    "date": "2026-10-21",
    "month": "2026-10",
    "status": "awaiting_payment",
    "paymentMethod": "online",
    "paymentStatus": "pending",
    "items": [
      {
        "productId": "s06",
        "name": "Soft Cotton Printed Saree",
        "category": "Sarees",
        "sku": "T2B-S06-SAG-FREESIZE",
        "colour": "Sage",
        "size": "Free size",
        "qty": 1,
        "price": 999
      },
      {
        "productId": "p14",
        "name": "Belted Linen Midi Shirt Dress",
        "category": "Dresses & Tops",
        "sku": "T2B-P14-OLI-XS",
        "colour": "Olive",
        "size": "XS",
        "qty": 1,
        "price": 2199
      }
    ],
    "itemsTotal": 3198,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 3198,
    "isDemo": true
  },
  {
    "number": "DEMO-1020",
    "customerId": "DEMO-CUST-020",
    "customerName": "Gayathri Sundar (Demo)",
    "city": "Ahmedabad",
    "state": "Gujarat",
    "date": "2026-11-22",
    "month": "2026-11",
    "status": "delivered",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "s08",
        "name": "Floral Embroidered Organza Saree",
        "category": "Sarees",
        "sku": "T2B-S08-ROS-FREESIZE",
        "colour": "Rose",
        "size": "Free size",
        "qty": 2,
        "price": 3299
      }
    ],
    "itemsTotal": 6598,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 6598,
    "isDemo": true
  },
  {
    "number": "DEMO-1021",
    "customerId": "DEMO-CUST-001",
    "customerName": "Ananya Subramanian (Demo)",
    "city": "Chennai",
    "state": "Tamil Nadu",
    "date": "2026-12-23",
    "month": "2026-12",
    "status": "delivered",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "p03",
        "name": "Lucknowi Chikankari Georgette Kurta",
        "category": "Kurtis & Suits",
        "sku": "T2B-P03-IVO-XS",
        "colour": "Ivory",
        "size": "XS",
        "qty": 1,
        "price": 1499
      },
      {
        "productId": "m01",
        "name": "Premium Men's Casual Shirt",
        "category": "Men's Shirts & Tees",
        "sku": "T2B-M01-WHI-S",
        "colour": "White",
        "size": "S",
        "qty": 1,
        "price": 1399
      }
    ],
    "itemsTotal": 2898,
    "couponCode": "WELCOME10",
    "discount": 289,
    "deliveryFee": 0,
    "total": 2609,
    "isDemo": true
  },
  {
    "number": "DEMO-1022",
    "customerId": "DEMO-CUST-002",
    "customerName": "Karthik Menon (Demo)",
    "city": "Bengaluru",
    "state": "Karnataka",
    "date": "2026-10-24",
    "month": "2026-10",
    "status": "delivered",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "p15",
        "name": "Block-Print Cotton Wrap Dress",
        "category": "Dresses & Tops",
        "sku": "T2B-P15-RUS-XS",
        "colour": "Rust",
        "size": "XS",
        "qty": 2,
        "price": 1699
      }
    ],
    "itemsTotal": 3398,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 3398,
    "isDemo": true
  },
  {
    "number": "DEMO-1023",
    "customerId": "DEMO-CUST-003",
    "customerName": "Divya Nair (Demo)",
    "city": "Hyderabad",
    "state": "Telangana",
    "date": "2026-11-25",
    "month": "2026-11",
    "status": "delivered",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "m02",
        "name": "Oatmeal Handloom Linen Shirt",
        "category": "Men's Shirts & Tees",
        "sku": "T2B-M02-BEI-S",
        "colour": "Beige",
        "size": "S",
        "qty": 1,
        "price": 1599
      },
      {
        "productId": "kd02",
        "name": "Boys' Cotton Mundu & Shirt Set",
        "category": "Kids' Clothing",
        "sku": "T2B-KD02-WHI-2-3Y",
        "colour": "White",
        "size": "2-3Y",
        "qty": 1,
        "price": 999
      }
    ],
    "itemsTotal": 2598,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 2598,
    "isDemo": true
  },
  {
    "number": "DEMO-1024",
    "customerId": "DEMO-CUST-004",
    "customerName": "Rohan Kulkarni (Demo)",
    "city": "Mumbai",
    "state": "Maharashtra",
    "date": "2026-12-26",
    "month": "2026-12",
    "status": "shipped",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "me03",
        "name": "Charcoal Kurta with Woven Stole",
        "category": "Men's Ethnic",
        "sku": "T2B-ME03-BLA-S",
        "colour": "Black",
        "size": "S",
        "qty": 2,
        "price": 2199
      }
    ],
    "itemsTotal": 4398,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 4398,
    "isDemo": true
  },
  {
    "number": "DEMO-1025",
    "customerId": "DEMO-CUST-005",
    "customerName": "Meera Krishnan (Demo)",
    "city": "Pune",
    "state": "Maharashtra",
    "date": "2026-10-03",
    "month": "2026-10",
    "status": "packed",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "kd05",
        "name": "Girls' Silk-Blend Pattu Pavadai",
        "category": "Kids' Clothing",
        "sku": "T2B-KD05-MAR-2-3Y",
        "colour": "Maroon",
        "size": "2-3Y",
        "qty": 1,
        "price": 1499
      },
      {
        "productId": "p09",
        "name": "Handloom Linen Silver Selvedge Saree",
        "category": "Sarees",
        "sku": "T2B-P09-BEI-FREESIZE",
        "colour": "Beige",
        "size": "Free size",
        "qty": 1,
        "price": 2499
      }
    ],
    "itemsTotal": 3998,
    "couponCode": "WELCOME10",
    "discount": 399,
    "deliveryFee": 0,
    "total": 3599,
    "isDemo": true
  },
  {
    "number": "DEMO-1026",
    "customerId": "DEMO-CUST-006",
    "customerName": "Aditya Sharma (Demo)",
    "city": "Delhi",
    "state": "Delhi",
    "date": "2026-11-04",
    "month": "2026-11",
    "status": "placed",
    "paymentMethod": "cod",
    "paymentStatus": "due",
    "items": [
      {
        "productId": "ac03",
        "name": "Kundan Pearl Bridal Earrings",
        "category": "Accessories",
        "sku": "T2B-AC03-IVO-FREESIZE",
        "colour": "Ivory",
        "size": "Free size",
        "qty": 2,
        "price": 899
      }
    ],
    "itemsTotal": 1798,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 1798,
    "isDemo": true
  },
  {
    "number": "DEMO-1027",
    "customerId": "DEMO-CUST-007",
    "customerName": "Nithya Raman (Demo)",
    "city": "Kochi",
    "state": "Kerala",
    "date": "2026-12-05",
    "month": "2026-12",
    "status": "delivered",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "s09",
        "name": "Kerala Handloom Kasavu Saree",
        "category": "Sarees",
        "sku": "T2B-S09-IVO-FREESIZE",
        "colour": "Ivory",
        "size": "Free size",
        "qty": 1,
        "price": 1199
      },
      {
        "productId": "d04",
        "name": "Pleated Floral Summer Maxi Dress",
        "category": "Dresses & Tops",
        "sku": "T2B-D04-SAG-XS",
        "colour": "Sage",
        "size": "XS",
        "qty": 1,
        "price": 1899
      }
    ],
    "itemsTotal": 3098,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 3098,
    "isDemo": true
  },
  {
    "number": "DEMO-1028",
    "customerId": "DEMO-CUST-008",
    "customerName": "Vikram Patel (Demo)",
    "city": "Coimbatore",
    "state": "Tamil Nadu",
    "date": "2026-10-06",
    "month": "2026-10",
    "status": "cancelled",
    "paymentMethod": "online",
    "paymentStatus": "refunded",
    "items": [
      {
        "productId": "p31",
        "name": "Sequinned Georgette Party Saree",
        "category": "Sarees",
        "sku": "T2B-P31-BLA-FREESIZE",
        "colour": "Black",
        "size": "Free size",
        "qty": 2,
        "price": 2899
      }
    ],
    "itemsTotal": 5798,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 5798,
    "isDemo": true
  },
  {
    "number": "DEMO-1029",
    "customerId": "DEMO-CUST-009",
    "customerName": "Sneha Iyer (Demo)",
    "city": "Kolkata",
    "state": "West Bengal",
    "date": "2026-11-07",
    "month": "2026-11",
    "status": "awaiting_payment",
    "paymentMethod": "online",
    "paymentStatus": "pending",
    "items": [
      {
        "productId": "p12",
        "name": "Raw Silk Bridal Lehenga Set",
        "category": "Kurtis & Suits",
        "sku": "T2B-P12-IVO-XS",
        "colour": "Ivory",
        "size": "XS",
        "qty": 1,
        "price": 8999
      },
      {
        "productId": "m04",
        "name": "Charcoal Camp-Collar Shirt",
        "category": "Men's Shirts & Tees",
        "sku": "T2B-M04-BLA-S",
        "colour": "Black",
        "size": "S",
        "qty": 1,
        "price": 1299
      }
    ],
    "itemsTotal": 10298,
    "couponCode": "WELCOME10",
    "discount": 500,
    "deliveryFee": 0,
    "total": 9798,
    "isDemo": true
  },
  {
    "number": "DEMO-1030",
    "customerId": "DEMO-CUST-010",
    "customerName": "Arjun Rao (Demo)",
    "city": "Ahmedabad",
    "state": "Gujarat",
    "date": "2026-12-08",
    "month": "2026-12",
    "status": "delivered",
    "paymentMethod": "online",
    "paymentStatus": "paid",
    "items": [
      {
        "productId": "m06",
        "name": "Organic Cotton Tee Duo Pack",
        "category": "Men's Shirts & Tees",
        "sku": "T2B-M06-BLA-S",
        "colour": "Black",
        "size": "S",
        "qty": 2,
        "price": 999
      }
    ],
    "itemsTotal": 1998,
    "couponCode": null,
    "discount": 0,
    "deliveryFee": 0,
    "total": 1998,
    "isDemo": true
  }
];

export const demoDelivery = {
  zoneDays: { "6": 4, "5": 5, "4": 5, "3": 6, "1": 6, "2": 6, "8": 7, "7": 8 } as Record<string, number>,
  noCodZones: ["7"],
  notServed: ["9", "744", "194", "682555"],
  places: { "110": "Delhi", "380": "Ahmedabad", "400": "Mumbai", "411": "Pune", "500": "Hyderabad", "560": "Bengaluru", "600": "Chennai", "625": "Madurai", "641": "Coimbatore", "682": "Kochi", "700": "Kolkata", "781": "Guwahati" } as Record<string, string>,
};

/** Dynamically reconciles every Admin Dashboard figure directly from demoProducts + demoOrders + demoCustomers. */
export function computeDemoAdminSnapshot() {
  const validOrders = demoOrders.filter((o) => o.status !== "cancelled");
  const paidOrders = demoOrders.filter((o) => o.paymentStatus === "paid");
  const totalSales = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const grossBooked = validOrders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = demoOrders.filter((o) => ["awaiting_payment", "placed", "packed", "shipped"].includes(o.status)).length;
  const deliveredOrders = demoOrders.filter((o) => o.status === "delivered").length;
  const cancelledOrders = demoOrders.filter((o) => o.status === "cancelled").length;

  const lowStockVariants: { productId: string; name: string; category: string; colour: string; size: string; sku: string; stock: number }[] = [];
  let totalVariants = 0;
  let totalUnits = 0;
  for (const p of demoProducts) {
    for (const [colour, sizes] of Object.entries(p.stock)) {
      for (const [size, stock] of Object.entries(sizes)) {
        totalVariants += 1;
        totalUnits += stock;
        if (stock <= 3) lowStockVariants.push({ productId: p.id, name: p.name, category: p.category, colour, size, sku: variantSku(p, colour, size), stock });
      }
    }
  }

  const catSales = new Map<string, number>();
  const monthSales = new Map<string, number>();
  const prodUnits = new Map<string, { name: string; category: string; units: number; revenue: number }>();
  for (const o of paidOrders) {
    monthSales.set(o.month, (monthSales.get(o.month) ?? 0) + o.total);
    for (const item of o.items) {
      catSales.set(item.category, (catSales.get(item.category) ?? 0) + item.price * item.qty);
      const prev = prodUnits.get(item.productId) ?? { name: item.name, category: item.category, units: 0, revenue: 0 };
      prev.units += item.qty;
      prev.revenue += item.price * item.qty;
      prodUnits.set(item.productId, prev);
    }
  }

  return {
    productCount: demoProducts.length,
    customerCount: demoCustomers.length,
    totalVariants,
    totalUnits,
    totalOrders: demoOrders.length,
    totalSales,
    grossBooked,
    pendingOrders,
    deliveredOrders,
    cancelledOrders,
    lowStockCount: lowStockVariants.length,
    lowStockVariants: lowStockVariants.sort((a, b) => a.stock - b.stock),
    categorySales: [...catSales.entries()].map(([category, revenue]) => ({ category, revenue })).sort((a, b) => b.revenue - a.revenue),
    monthlySales: [...monthSales.entries()].map(([month, revenue]) => ({ month, revenue })).sort((a, b) => a.month.localeCompare(b.month)),
    bestSellers: [...prodUnits.entries()].map(([id, v]) => ({ id, ...v })).sort((a, b) => b.revenue - a.revenue).slice(0, 6),
    recentOrders: [...demoOrders].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10),
  };
}
