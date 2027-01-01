export type ProductPhoto = { src: string; alt: string; /** Absent when it suits every colour. */ colour?: string };

/** Units in stock for each size, in display order. */
export type SizeStock = Record<string, number>;

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  fabric: string;
  brand?: string;
  occasions: string[];
  /** Whole rupees, inclusive of all taxes. */
  price: number;
  /** Set only when the product is on sale. */
  mrp?: number;
  colours: string[];
  /** Units in stock for each colour, then each size in display order. */
  stock: Record<string, SizeStock>;
  /** 1 = newest. Absent when the product is not new. */
  newRank?: number;
  /** 1 = best seller. */
  bestRank?: number;
  /** Average stars and how many reviews. Absent when there are none. `sample` when they are made up, to try the shop with. */
  rating?: { average: string; total: number; sample: boolean };
  /** Real photos. They always come first. */
  photos?: ProductPhoto[];
  /** Only on a sample product: the colours that have a stock photo. */
  sample?: string[];
};

export type Review = { stars: number; size: string; city: string; date: string; hasPhoto: boolean; text: string };
export type ReviewSummary = { counts: Record<number, number>; total: number; average: string; items: Review[]; sample: boolean };
export type HomeReview = { product: Product; stars: number; size: string; city: string; text: string };

/** One thing in the bag. Prices are never kept here: the server looks them up. */
export type BagLine = { id: string; colour: string; size: string; qty: number };
