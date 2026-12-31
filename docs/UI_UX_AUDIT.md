# TOUCH2BUY — UI/UX Audit (Before & After Redesign)

**Branch:** `gemini/ui-ux-redesign` (branched from `gemini/brand-assets-and-audit` `c0b576c`)  
**Stack preserved:** Next.js 16.5.3 (App Router, Turbopack, `cacheComponents`), React 19.3.1, TypeScript 5.9.3, Tailwind CSS 4.3.5, PostgreSQL + Drizzle ORM 0.45.4, Razorpay SDK 2.9.9.  
**Note:** No backend payment, order, DB, or server-action business logic was modified or migrated.

## 1. Baseline Issues Audited (Pre-Redesign `b6dbf9f`)

| Ref | Priority | Area | Finding | Resolution on `gemini/ui-ux-redesign` |
| --- | --- | --- | --- | --- |
| P1-8 | P1 | Tooling | `npm run typecheck` failed (`TS2304 PageProps/LayoutProps`) without `next typegen` | Fixed `package.json`: `"typecheck": "next typegen && tsc --noEmit"` |
| P1-9 | P1 | Checkout | Submit button stayed clickable during pending quote / double submit | Disabled while `busy || pending` plus synchronous `submittingRef` guard in `CheckoutView.tsx` |
| P1-10 | P1 | Sticky Side | `useStickyColumn` used `useRef`, so it never attached after loading skeletons | Refactored `lib/use-sticky-column.ts` to return a callback ref; updated `BagView`, `CheckoutView`, `ProductView`, `FilterableList` |
| P1-11 | P1 | Filters | Discount filter showed `"Any price"` instead of `"Any discount"` | Added `anyLabel` to `FilterGroup` in `lib/filters.ts` and rendered `g.anyLabel ?? "Any"` in `FilterableList.tsx` |
| P1-12 | P1 | Media / A11y | `Photo` ignored caller-provided `alt` when `photo` existed | Fixed `components/bits.tsx` to prefer caller `alt` (including `""` for decorative images) |
| P1-13 | P1 | Orders | Held-order messaging & next step links unclear on empty/unlinked order page | Added checkout step 3 indicator and `View Demo Orders` link in `app/(store)/order/[number]/page.tsx` |
| P1-14 | P1 | Navigation | Module-level `pagesSeen` counter in `Header.tsx` drifted across reloads/HMR | Replaced with `StoreProvider` pathname history array exposing `canGoBack` |
| P2-15 | P2 | PDP | `PincodeCheck` had race condition on rapid submit and ignored `slug` change | Added sequence counter `seqRef` and `[slug]` dependency in `components/PincodeCheck.tsx` |
| P2-16 | P2 | Search | `SearchForm` lacked `r.ok` check, left stale suggestions during debounce, and could blur prematurely in WebKit | Added `r.ok`, derived `loading`/`options` cleanly by `fetched.q === trimmed`, added `onMouseDown` `preventDefault`, plus recent searches & popular categories |
| P2-17 | P2 | Mobile Shop | Mobile Sort radio auto-closed on arrow keys; sheets stayed open when resizing to desktop; `"Show N"` stale while pending | Switched close trigger to `onClick`, added `matchMedia("(min-width: 1024px)")` auto-close, showed `"Updating…"` while `pending`, auto-expanded active accordions |
| P2-18 | P2 | QuickAdd | Missing `focusin` outside close and non-unique `#pick-title` IDs | Added `focusin` listener and `useId()` `titleId` in `components/QuickAdd.tsx` |
| P2-19 | P2 | Checkout | `crypto.randomUUID()` unguarded; nested `.field`; stale pincode on backspace; missing `aria-required` | Added fallback ID generator, unwrapped nested `.field`, cleared `pinStore` on `<6` digits, added `aria-required="true"` |
| P2-20 | P2 | PDP | Missing `aria-describedby` for `#size-error`, free-size guard gaps, no SKU/quantity/Buy Now/zoom | Linked `aria-describedby`, guarded free-size colour swaps, added `formatSku`, qty stepper, Buy Now, full-screen zoom `<dialog>` |
| P2-21 | P2 | Order Polling | `FinishPaying` polled even when `!open` and never reset retry count per order | Guarded effect with `if (!open) return;` and reset `tries.current = 0` |
| P2-22 | P2 | Semantics | Hover photo duplicated descriptive `alt`; Wishlist lacked `h2` | Decorative `alt=""` on hover photo in `ProductCard`; added `<h2 className="sr">Saved items</h2>` in `WishlistView` |
| P2-23 | P2 | Responsive | Potential `100vw` scrollbar overflow & tight `1024px` header | Replaced `100vw` wrappers with `width: 100%`, tuned `1024px` nav spacing, added `overflow-wrap: anywhere` |
| P2-24 | P2 | Mega Menu | Hardcoded 5 fabrics drifted from catalogue | Added dynamic `fabricMenu(products)` listing all active fabrics with live counts |
| P2-25 | P2 | Bag / Notes | Stale bag adjustment notes persisted after resolution; invalid coupon code omitted | Cleared `notes` on clean quote in `lib/use-quote.ts`; displayed `{code}: {q.couponError}` in `Summary.tsx` |
| P2-26 | P2 | Conversion | No pincode check or free-shipping meter in Bag; no coupon box in Checkout; mobile sticky bar hid savings | Added Free Delivery progress bar, in-bag pincode checker, coupon chips in Bag & Checkout, and mobile coupon savings readout |

## 2. Storefront Experience Enhancements

- **Brand integration:** Integrated the *Silk Drape 2* identity (`Touch2BuyLogo`, `Touch2BuyLoader`, `app/icon.svg`) across header, footer, favicon, and initial splash screen (with `prefers-reduced-motion` and `sessionStorage` once-per-tab guard).
- **Photography upgrade:** Replaced generic SVG sample drawings on the default demo catalogue with **51 unique verified WebP fashion photographs** + **3 campaign hero banners** + **1 block-print editorial flatlay** (55 files total under `public/editorial/`).
- **Catalogue expansion:** Expanded from women's-only sample items to **51 unique Indian fashion products** across Women (`Sarees`, `Kurtis & Suits`, `Dresses & Tops`), Men (`Men's Shirts & Tees`, `Men's Ethnic`), `Kids' Clothing`, and `Accessories` with **421 unique Colour × Size × SKU variants**.
- **Interactive discovery:** Added 3-slide `HeroCarousel`, click-triggered mega-menu with photo tiles & dynamic fabrics, mobile drawer navigation, `QuickView` modal, recent searches, popular categories, `RecentlyViewed`, and `AdminDemoView` (`/admin`).
