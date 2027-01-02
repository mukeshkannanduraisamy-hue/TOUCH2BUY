import "server-only";
import { store } from "./config.ts";
import { searchOpen, siteUrl } from "./site.ts";
import { razorpayMode, webhookReady } from "./razorpay.ts";
import { known } from "./unwritten.ts";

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

const WORDS: Record<keyof typeof store.business, string> = { name: "Registered business name", address: "Business address", phone: "Phone number for customers", email: "Email address for customers", grievance: "Grievance officer and when they can be reached", manufacturer: "Manufacturer’s name and address, for products without their own" };
/** Details of the business that are still in [brackets] in lib/config.ts. */
export const missingDetails = () => (Object.keys(WORDS) as (keyof typeof WORDS)[]).filter((k) => !known(store.business[k])).map((k) => WORDS[k]);
