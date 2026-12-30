# TOUCH2BUY Brand Assets — Next.js 16 Integration Guide

These components are delivered separately so your existing repository remains untouched.

## 1. Copy files into your Next.js 16 project
- `Touch2BuyLogo.tsx` → `components/Touch2BuyLogo.tsx`
- `Touch2BuyLoader.tsx` → `components/Touch2BuyLoader.tsx`
- `Touch2BuyLoader.module.css` → `components/Touch2BuyLoader.module.css`
- `../svg/touch2buy-icon-square-emerald.svg` → `app/icon.svg`
- `../png/apple-touch-icon-180.png` → `app/apple-icon.png`

## 2. Wire the Loader into `app/layout.tsx`
```tsx
import { Touch2BuyLoader } from "@/components/Touch2BuyLoader";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${figtree.variable} ${marcellus.variable}`}>
      <body>
        <Touch2BuyLoader theme="light" oncePerSession minDurationMs={950} maxDurationMs={2200} />
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
```

## 3. Use the Brand Logo in `components/Header.tsx` & `SiteFrame.tsx`
```tsx
import { Touch2BuyLogo } from "@/components/Touch2BuyLogo";

// Desktop & mobile header
<Link href="/" aria-label="TOUCH2BUY home">
  <Touch2BuyLogo variant="primary" theme="light" height={40} />
</Link>

// Footer or dark banners
<Touch2BuyLogo variant="stacked" theme="dark" showTagline height={92} />

// Compact app/mobile mark
<Touch2BuyLogo variant="icon" badge="emerald" height={36} />
```

## Design & Accessibility Guarantees
- **Zero layout shift (CLS 0):** Fixed viewport overlay leaves page DOM undisturbed underneath.
- **SEO & crawl safe:** Next.js streams actual page markup immediately behind the loader.
- **Reduced motion:** Honours `prefers-reduced-motion: reduce` in both CSS and JS (displays complete static logo calmly for 240 ms, then fades out).
- **Performance:** GPU-composited `transform`/`opacity` + SVG `stroke-dashoffset` only; zero external image or JS animation library dependencies.
- **Failsafe exit:** Hard `maxDurationMs` guarantees shoppers are never stuck waiting on a slow third-party script.
