/* Isolated DEMO catalogue entry point.
   Re-exports the 51-product Indian fashion demo dataset (lib/demo-data.ts).
   When DATABASE_URL is configured with real inventory, live pages read PostgreSQL instead. */
import { demoCoupons, demoDelivery, demoHomeReviews, demoProducts, demoReviews } from "./demo-data.ts";

export const products = demoProducts;
export const coupons = demoCoupons.map(({ code, kind, value, minOrder, maxDiscount }) => ({
  code,
  kind,
  value,
  minOrder,
  maxDiscount,
}));
export const reviews = demoReviews;
export const homeReviews = demoHomeReviews;
export const delivery = demoDelivery;
