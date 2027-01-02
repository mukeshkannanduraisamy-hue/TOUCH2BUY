/* What only the owner of the shop can write. Until it is there, shoppers are told that it is coming, and the office lists it under Settings. */

const isGap = (v: unknown): boolean => (Array.isArray(v) ? v.some(isGap) : typeof v === "string" && /^\[.*\]/.test(v));

/** A detail from lib/config.ts, or nothing while it is still in [brackets]. */
export const known = <T extends string | string[]>(detail: T): T | null => (isGap(detail) ? null : detail);

/** Pages with a <Later> in them. tests/office-check.js compares this with the pages. */
export const UNWRITTEN = [
  { href: "/about", name: "About", what: "Who started the shop, when and why, and who makes the pieces" },
  { href: "/shipping", name: "Shipping", what: "The courier, how many days before a parcel leaves, and what to do when one arrives damaged" },
  { href: "/returns", name: "Returns", what: "How long a refund takes, what you do not take back, and what to send you when something is wrong" },
  { href: "/privacy", name: "Privacy", what: "How long records are kept, and how someone can see, correct or delete theirs" },
  { href: "/terms", name: "Terms", what: "GSTIN, the governing law, and how complaints are handled" },
];
