import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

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
          /* Remove when the store has real products and prices. */
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      { source: "/(samples|sample-photos|brand)/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    ];
  },
};

export default nextConfig;
