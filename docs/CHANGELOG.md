# TOUCH2BUY — Changelog (`gemini/ui-ux-redesign`)

All UI/UX redesign and isolated demo dataset changes live on branch `gemini/ui-ux-redesign` (branched from `gemini/brand-assets-and-audit` `c0b576c`, PR #1). No changes were pushed to `main` or `ccr-52ab18d8-12ggc3`.

## Summary of Changes

### Brand Identity & Design System
- Integrated `Touch2BuyLogo`, `Touch2BuyLoader`, `Touch2BuyLoader.module.css`, and `app/icon.svg` (*Silk Drape 2* emerald mark).
- Rebuilt `styles/tokens.css`, `styles/base.css`, `styles/home.css`, `styles/list.css`, `styles/product.css`, `styles/shop.css` with zero raw colour literals outside `tokens.css`, `Marcellus` + `Figtree` typography, restrained `4px` radius, responsive `1024px+` header spacing, and `overflow-wrap: anywhere`.

### Realistic Isolated Demo Dataset & Photography (55 WebP Files)
- Added `public/editorial/` with **55 verified local WebP assets** (26 AI-generated studio photos + 29 verified Pexels photos, 2.3 MB total).
- Added `lib/demo-data.ts` with **51 unique Indian fashion products** (`Sarees` 10, `Kurtis & Suits` 8, `Dresses & Tops` 7, `Men's Shirts & Tees` 8, `Men's Ethnic` 5, `Kids' Clothing` 8, `Accessories` 5), **421 Colour × Size × SKU variants**, **3,213 units**, **4 demo coupons**, **20 fictional customers**, **30 reconciled demo orders**, `DEMO` reviews, and `computeDemoAdminSnapshot()`.
- Updated `lib/sample-data.ts`, `lib/catalogue.ts`, `lib/pictures.ts`, `lib/config.ts`, `lib/types.ts`, `lib/menu.ts`, `lib/filters.ts`, `lib/search.ts`, `lib/format.ts` (`formatSku`), `lib/device-store.ts`, `lib/use-quote.ts`, `lib/use-sticky-column.ts`.
- Added `DEMO_MODE=true`-gated `scripts/seed-demo.ts` and `scripts/reset-demo.ts` (`package.json` scripts `db:seed-demo`, `db:reset-demo`).
- Fixed `npm run typecheck` to run `next typegen && tsc --noEmit`.
- Renamed `Product.createdAt` → `listedAt` so `Product` remains directly assignable to Drizzle inserts in `scripts/setup-db.ts`.

### Storefront Components & Pages
- Added `AnnouncementBar.tsx`, `HeroCarousel.tsx`, `QuickView.tsx`, `RecentlyViewed.tsx`, `AdminDemoView.tsx`, and `app/admin/page.tsx`.
- Updated `SiteFrame.tsx`, `Header.tsx`, `MainNav.tsx`, `SearchForm.tsx`, `TabBar.tsx`, `Sheet.tsx`, `bits.tsx`, `ProductCard.tsx`, `QuickAdd.tsx`, `WishButton.tsx`, `FilterableList.tsx`, `Occasions.tsx`, `Rail.tsx`, `PincodeCheck.tsx`, `ProductView.tsx`, `SizeGuide.tsx`, `Summary.tsx`, `BagView.tsx`, `CheckoutView.tsx`, `OrderActions.tsx`, `AccountView.tsx`, `WishlistView.tsx`, `StoreProvider.tsx`, `icons.ts`.
- Updated `app/(tabs)/page.tsx`, `app/(tabs)/categories/page.tsx`, `app/(store)/shop/page.tsx`, `app/(store)/shop/skeleton.tsx`, `app/(store)/product/[slug]/page.tsx`, `app/(store)/order/[number]/page.tsx`, `app/(tabs)/(info)/layout.tsx`.
- Enhanced `app/api/search/route.ts` with `O(N)` category counts, synonym-first matching, and `mrp` payload.
