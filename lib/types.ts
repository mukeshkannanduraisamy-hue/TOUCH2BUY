export type ProductPhoto = { src: string; alt: string; label?: string };

/** Units in stock for each size, in display order. */
export type SizeStock = Record<string, number>;

export type Department = "Women" | "Men" | "Kids" | "Accessories";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  department?: Department;
  subcategory?: string;
  brand?: string;
  material?: string;
  fabric: string;
  occasions: string[];
  /** Whole rupees, inclusive of all taxes. */
  price: number;
  /** Set only when the product is on sale. */
  mrp?: number;
  colours: string[];
  /** Units in stock for each colour, then each size in display order. */
  stock: Record<string, SizeStock>;
  /** Short unique SKU root, e.g. T2B-SAR-01 */
  skuRoot?: string;
  /** Rich retail description shown on PDP */
  description?: string;
  fit?: string;
  care?: string;
  netQuantity?: string;
  hsn?: string;
  gst?: number;
  /** Demo rating summary — always marked DEMO in UI */
  rating?: number;
  reviewCount?: number;
  /** 1 = newest. Absent when the product is not new. */
  newRank?: number;
  /** 1 = best seller. */
  bestRank?: number;
  /** 1 = trending now. */
  trendingRank?: number;
  featured?: boolean;
  /** Real or verified local editorial photos. They always come first. */
  photos?: ProductPhoto[];
  /** There is a sample drawing of it in every colour. */
  drawn?: boolean;
  /** Clearly separates demonstration records from production records. */
  isDemo?: boolean;
  listedAt?: string;
};

export type Review = {
  stars: number;
  title?: string;
  author?: string;
  size: string;
  city: string;
  date: string;
  hasPhoto: boolean;
  text: string;
  isDemo?: boolean;
};
export type ReviewSummary = { counts: Record<number, number>; total: number; average: string; items: Review[]; isDemo?: boolean };
export type HomeReview = { product: Product; author?: string; title?: string; stars: number; size: string; city: string; text: string; isDemo?: boolean };

/** One thing in the bag. Prices are never kept here: the server looks them up. */
export type BagLine = { id: string; colour: string; size: string; qty: number };
