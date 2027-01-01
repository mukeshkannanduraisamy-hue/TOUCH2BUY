import type { Metadata } from "next";
import { store } from "./config.ts";

/* Where the shop lives on the web, and whether search engines may show it. Both are decided where the shop is hosted. */

const own = process.env.SITE_URL?.trim().replace(/\/+$/, ""), vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
/** The shop's address, without a slash at the end. SITE_URL when it is set, otherwise the one Vercel gave it. */
export const siteUrl = own && /^https:\/\/[^/\s]+$/.test(own) ? own : vercel ? `https://${vercel}` : "http://localhost:3000";

/** False until the owner says SEARCH_ENGINES=yes: a shop of samples does not belong in Google. Never true for a trial version. next.config.ts has the same rule. */
export const searchOpen = process.env.SEARCH_ENGINES === "yes" && process.env.VERCEL_ENV !== "preview";

/** What an app such as WhatsApp shows when a page is shared. Each page that has its own has to say all of it. */
export const shared = (more: Metadata["openGraph"] = {}): Metadata["openGraph"] => ({ siteName: store.name, locale: "en_IN", type: "website", ...more });
