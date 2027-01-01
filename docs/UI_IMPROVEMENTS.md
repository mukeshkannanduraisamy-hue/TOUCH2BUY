# UI, Media & Functional Improvements — TOUCH2BUY

Branch: `gemini/real-photos-and-ui-polish` (base `93c27ce`)

## 1. Real Stock Photography Integration (Zero Cartoon Drawings on Storefront)

- **Replaced cartoon SVGs on all 27 previously drawn sample products** (`p10, p11, p13, p16–p19, p21, p22, p24, p26, p28, p30, p32–p45`) with **84 curated, commercially licensed Pexels photographs**, smart-cropped to `720×960` (3:4 portrait) WebP (`quality=82`, `method=6`, 4.28 MB total, ~52 KB avg/file) under `public/sample-photos/stock-*.webp`.
- **Strict CSP & caching compatibility:** Stored locally so `img-src 'self' blob: data:` remains tight and Next.js `/sample-photos/` cache headers apply with zero overwritten filenames.
- **Smart crop framing:** Portraits use top-biased cropping (`focus_y: 0.10–0.20`) so heads and faces stay cleanly framed; trousers and accessories use center/lower crops so garments/products fill the card.
- **Honest imagery labels & fallback:** Added `STOCK` manifest and `isStock()` helper to [`lib/pictures.ts`](../lib/pictures.ts).
  - Real DB uploads (`p.photos`) retain highest priority.
  - Stock photos show *"Sample stock photo (representative only). Photos of the real product will take their place."* on [`ProductView.tsx`](../components/ProductView.tsx) and [`QuickView.tsx`](../components/QuickView.tsx).
  - AI sample pictures continue to show *"Sample pictures made with AI..."*.
  - The 7 secondary colours without a colour-accurate unbranded stock match honestly display a clean neutral placeholder box (no wrong-colour substitution, no cartoon SVGs).
  - [`ProductCard.tsx`](../components/ProductCard.tsx) defaults unpicked cards to the first in-stock colour with a real photo (e.g., `p37` Men's cotton T-shirt opens on **Black** with `?colour=black`), keeping cards visually rich while staying accurate.
- **List banners & `/categories`:** Men's, Kids', and Accessories banners (`lib/band.ts`) and category thumbnails now automatically pull real photographs instead of white-boxed SVG drawings; [`lib/menu.ts`](../lib/menu.ts) was also updated to point `Men’s T-shirts` to `["p37", "Black"]` so all 16 categories on `/categories` show real photography.
- **`/outfit` preserved:** `flatPictureOf()` checks `isMade(photo) || isStock(photo)` so the outfit-builder reel keeps clean flat garment layering diagrams while every storefront browse/buy surface shows real photography.
- Full provenance, URLs, licences, and missing-colour details are logged in [`docs/IMAGE_SOURCES_AND_LICENCES.md`](./IMAGE_SOURCES_AND_LICENCES.md).

## 2. Visual, Responsive & Motion Improvements

- **Mobile Hero Readability ([`styles/tokens.css`](../styles/tokens.css), [`styles/hero.css`](../styles/hero.css)):**
  - Added semantic scrim tokens (`--hero-scrim-dark`, `--hero-scrim-marigold`, `--hero-scrim-blush`) behind `.hero-words` below `1024px`, preventing white text from disappearing over the yellow-mustard saree sleeve.
  - Allowed `.hero-go` buttons to wrap cleanly and widened mobile copy/link rail to `min(68vw, 320px)`.
  - Tightened `.hero-line`/`.hero-go`/`.hero-piece` entrance delays from `520ms/640ms` (`600ms` duration) to `220ms/320ms` (`480ms` duration) so CTAs appear promptly while keeping the silk/petal reveal smooth.
- **`/categories` Heading Fit ([`styles/shop.css`](../styles/shop.css)):**
  - Added `.cat-part.is-small .head-row h2 { font-size: clamp(44px, 4.4vw, 68px); line-height: 1.05; }` so half-width `Accessories` and `Kids` sections fit comfortably alongside their *"All ..."* links at `1024–1440px`.
- **Homepage Heading Reveal ([`styles/home.css`](../styles/home.css)):**
  - Replaced `@keyframes rise-in`'s aggressive `clip-path: inset(0 -10% 100% -10%)` (which hid headings 100% invisible prior to scroll progress) with subtle `opacity: 0.92; transform: translateY(20px)` → `opacity: 1; transform: none`.
- **Sankranti Kites Framing ([`components/SeasonSky.tsx`](../components/SeasonSky.tsx), [`styles/home.css`](../styles/home.css)):**
  - Lowered kite starting offsets from `7/5/9%` to `14/12/17%` and tightened parallax vertical travel from `90px / -140px` to `48px / -24px` so full kites remain visible inside the banner frame.
- **Sold-Out Colour Indicators ([`components/ColourDots.tsx`](../components/ColourDots.tsx), [`components/Swatches.tsx`](../components/Swatches.tsx), [`styles/base.css`](../styles/base.css), [`styles/product.css`](../styles/product.css)):**
  - Styled out-of-stock colour dots with reduced opacity + diagonal slash and out-of-stock swatches with dashed border + strikethrough label + screen-reader ` (sold out)` suffix.
  - Stopped `ColourDots` from mutating committed radio selection on mouse hover (`onPointerEnter`) and removed the raw `new Image().src` preload that bypassed `/_next/image`.
- **Zero Raw Colours:** Verified `ZERO_RAW_COLOURS` across all stylesheets outside `styles/tokens.css`.

## 3. Workflow, Correctness & Performance Fixes

- **Checkout 100%-Coupon Precedence Fix ([`components/CheckoutView.tsx`](../components/CheckoutView.tsx)):** Fixed `canPay = free || (method === "online" ? q.online : !q.codBlocked)` so `₹0` coupon orders can proceed even when online payment keys are unconfigured.
- **Mobile Checkout Improvements ([`components/CheckoutView.tsx`](../components/CheckoutView.tsx)):**
  - Shown total `₹0` on the mobile sticky bottom bar when `free` is true.
  - Added `<CouponBox id="coupon-pay" />` inside the mobile Payment-stage order review.
  - Guarded `toAddress()` with a `pushed` ref so direct loads of `/checkout?step=payment` return cleanly to `/checkout` via `history.replaceState` instead of leaving the page via `history.back()`.
- **In-Bag Pincode Delivery Check ([`components/BagView.tsx`](../components/BagView.tsx), [`styles/shop.css`](../styles/shop.css)):** Added `BagPinCheck` inside the Shopping Bag summary reusing `checkDelivery` and `pinStore` so shoppers see ETA and COD eligibility before entering Checkout.
- **Hero Bandwidth Optimization ([`components/Hero.tsx`](../components/Hero.tsx)):** Removed `setTimeout(() => setAll(true), 2500)` eager preload of hidden hero saree colours; alternate colours now load on `pointerenter` or keyboard `focus`. Also fixed headline word key to `${w}-${i}`.
- **Homepage ↔ PDP Review Consistency ([`lib/sample-data.ts`](../lib/sample-data.ts)):** Added matching sample `reviews` records for `p05` and `p23` so items quoted in `homeReviews` never show `"No reviews yet"` on their product pages.
- **Defensive & Cleanup Fixes:**
  - [`components/ClothStory.tsx`](../components/ClothStory.tsx): guarded `indexOf >= 0` in `IntersectionObserver` callback.
  - [`components/Strip.tsx`](../components/Strip.tsx): changed key to `${m.href}-${i}`.
  - [`components/office/Office.tsx`](../components/office/Office.tsx): replaced internal `.env.example` mention on public `/admin` gate with friendly store-owner copy.

## 4. What Was NOT Changed

- No 3D GLB/GLTF models were fabricated; existing lightweight WebGL cloth simulations remain clearly labelled as drawings (*"not of this piece"*) with static image fallbacks and reduced-motion pause controls.
- No fake checkout success, fake production data, or unverified payment states were introduced.
- Backend API routes, Drizzle schema, authentication, Razorpay verification, and RBAC logic remain intact.
