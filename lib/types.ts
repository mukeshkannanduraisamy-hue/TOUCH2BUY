export type ProductPhoto = { src: string; alt: string };

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  fabric: string;
  occasions: string[];
  /** Whole rupees, inclusive of all taxes. */
  price: number;
  /** Set only when the product is on sale. */
  mrp?: number;
  colours: string[];
  /** Units in stock for each size, in display order. */
  sizes: Record<string, number>;
  /** 1 = newest. Absent when the product is not new. */
  newRank?: number;
  /** 1 = best seller. */
  bestRank?: number;
  /** Real photos. Until there are some, a labelled placeholder is shown. */
  photos?: ProductPhoto[];
};

export type Review = { stars: number; size: string; city: string; date: string; hasPhoto: boolean; text: string };
export type ReviewSummary = { counts: Record<number, number>; total: number; average: string; items: Review[] };
export type HomeReview = { product: Product; stars: number; size: string; city: string; text: string };
