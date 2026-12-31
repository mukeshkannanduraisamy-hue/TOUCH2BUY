/* What each person on the team may open and change. The owners, in ADMIN_EMAILS, may do everything and choose the team. */

export const RIGHTS = [
  { key: "orders", name: "Orders and returns", what: "See names, addresses and mobile numbers. Pack, send, cancel, and send refunds." },
  { key: "products", name: "Products, stock and reviews", what: "Change prices, photos and stock, and choose which reviews are shown." },
  { key: "money", name: "Money", what: "See sales, costs, GST and profit. Change expenses and coupons." },
] as const;
export type Right = (typeof RIGHTS)[number]["key"];
/** What a page or a button asks for. "owner" is only for the owners. */
export type Need = Right | "owner";
export const isRight = (v: unknown): v is Right => RIGHTS.some((r) => r.key === v);
