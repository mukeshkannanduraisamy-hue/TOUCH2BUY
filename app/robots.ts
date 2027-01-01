import type { MetadataRoute } from "next";
import { searchOpen, siteUrl } from "@/lib/site";

/** Pages about one person, and the office, are nobody else's business. While the shop is closed to search engines every page says so itself, in a header they have to be able to read. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/api/", "/bag", "/checkout", "/order/", "/track", "/wishlist"] }, ...(searchOpen && { sitemap: `${siteUrl}/sitemap.xml` }) };
}
