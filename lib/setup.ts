import "server-only";
import { store } from "./config.ts";
import { searchOpen, siteUrl } from "./site.ts";
import { razorpayMode, webhookReady } from "./razorpay.ts";

/* What the owner sees on the office's Settings page. Only whether something is set, never what it is set to. */

export type Connection = { name: string; ok: boolean; says: string };

export function connections(): Connection[] {
  return [
    { name: "Database", ok: true, says: "Products, orders and accounts are kept in the shop’s own database." },
    { name: "Sign-in emails", ok: true, says: "Codes are sent by email, to customers and to the team." },
    razorpayMode === "none" ? { name: "Online payments", ok: false, says: "Not connected, so checkout offers Cash on Delivery only. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET." }
      : razorpayMode === "test" ? { name: "Online payments", ok: false, says: "Connected with test keys, so no real money moves. Use live keys before the shop opens." }
        : { name: "Online payments", ok: true, says: "Connected with live keys. Payments are real." },
    ...(razorpayMode === "none" ? [] : [webhookReady ? { name: "Payment messages", ok: true, says: "Razorpay tells the shop about a payment even when the shopper closes the page." }
      : { name: "Payment messages", ok: false, says: "Not connected. A payment can go unnoticed when the shopper closes the page. Set RAZORPAY_WEBHOOK_SECRET." }]),
    searchOpen ? { name: "Search engines", ok: true, says: `They may show the shop, at ${siteUrl.replace("https://", "")}. Samples are left out.` }
      : { name: "Search engines", ok: false, says: "They are asked to leave the shop out. When it has real products, set SEARCH_ENGINES to yes, and SITE_URL to its own address." },
  ];
}

const isGap = (v: unknown): boolean => (Array.isArray(v) ? v.some(isGap) : typeof v === "string" && /^\[.*\]/.test(v));
const WORDS: Record<keyof typeof store.business, string> = { name: "Registered business name", address: "Business address", phone: "Phone number for customers", email: "Email address for customers", grievance: "Grievance officer and when they can be reached", manufacturer: "Manufacturer’s name and address, for products without their own" };
/** Details of the business that are still in [brackets] in lib/config.ts. */
export const missingDetails = () => (Object.keys(WORDS) as (keyof typeof WORDS)[]).filter((k) => isGap(store.business[k])).map((k) => WORDS[k]);

/** Pages with a sentence in [brackets] that only the owner can write. tests/office-check.js compares this with the pages. */
export const UNWRITTEN = [
  { href: "/about", name: "About", what: "Who started the shop, when and why, and who makes the pieces" },
  { href: "/shipping", name: "Shipping", what: "The courier, how many days before a parcel leaves, and what to do when one arrives damaged" },
  { href: "/returns", name: "Returns", what: "How long a refund takes, what you do not take back, and what to send you when something is wrong" },
  { href: "/privacy", name: "Privacy", what: "How long records are kept, and how someone can see, correct or delete theirs" },
  { href: "/terms", name: "Terms", what: "GSTIN, the governing law, and how complaints are handled" },
];
