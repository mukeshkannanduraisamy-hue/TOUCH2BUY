import { readFileSync } from "node:fs";
import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

/* A shop of samples stays out of search engines until the owner says so. lib/site.ts has the same rule. */
const searchOpen = process.env.SEARCH_ENGINES === "yes" && process.env.VERCEL_ENV !== "preview";
/* Two colours are needed outside the styles, for the browser's own bar. styles/tokens.css stays the only place they are defined. */
const tokens = readFileSync("styles/tokens.css", "utf8"), colour = (name: string) => tokens.match(new RegExp(`--${name}:\\s*([^;]+);`))![1];

/* Razorpay is the only outside service a page may load from. */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://checkout.razorpay.com${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "frame-src https://api.razorpay.com https://checkout.razorpay.com",
  `connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com${dev ? " ws:" : ""}`,
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  env: { COLOUR_INK: colour("ink"), COLOUR_WHITE: colour("white") },
  /* Pictures in the lightest form the browser knows, in no more widths than are needed, and kept for 31 days. So a picture that is replaced needs a new name. */
  images: { formats: ["image/avif", "image/webp"], deviceSizes: [640, 828, 1080, 1440, 1920], minimumCacheTTL: 2678400 },
  /* Product photos go through a Server Action. The browser makes them smaller first, and the store refuses any over 2 MB. */
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          ...(searchOpen ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
        ],
      },
      { source: "/(samples|sample-photos|brand)/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    ];
  },
};

export default nextConfig;
