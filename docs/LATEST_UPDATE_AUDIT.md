# Latest Update Audit — TOUCH2BUY (`93c27ce`)

- **Reviewed branch:** `gemini/real-photos-and-ui-polish` (branched from `origin/ccr-52ab18d8-12ggc3` at commit `93c27ce32d7fca5c4ba726aefa17e46cbe673754`)
- **Audit date:** 2027-01-01
- **Stack preserved:** Next.js 16.5.3 (App Router, `cacheComponents`, `partialPrefetching`), React 19, TypeScript, PostgreSQL / Drizzle ORM, strict CSP (`img-src 'self' blob: data:`), single colour-token source (`styles/tokens.css`).
- **Baseline verification:** `npm run typecheck && npm run lint && npm run build` passed on `93c27ce` (95 routes). Zero raw hex/rgb/hsl colours found outside `styles/tokens.css`.

## 1. What Has Improved in `93c27ce`

- **Cohesive Indian fashion visual identity:** Replaced earlier generic storefront styling with a distinctive rani pink (`#C4004F`), jamun (`#2E0A2A`), and marigold (`#F2A516`) palette on white, paired with `Kalnia` display typography, `Anek` body typography, and the folded-cloth `2` logo geometry (`--turn`, `--turn-s`, `--turn-l`).
- **Strict CSS token discipline:** All colours live exclusively in `styles/tokens.css` (`ZERO_RAW_COLOURS` across all other CSS files).
- **Strong backend & security posture:** Preserves Drizzle/PostgreSQL schema, RBAC office gate (`components/office/Office.tsx`), idempotent checkout attempt tracking, Razorpay server verification, and strict CSP headers (`next.config.ts`).
- **Baseline responsiveness:** Zero horizontal overflow measured at all 8 tested widths (`360`, `375`, `390`, `430`, `768`, `1024`, `1280`, `1440px`).
- **Thoughtful motion/reduced-motion architecture:** Interactive hero silk, petals, `ClothStory`, `SeasonSky` kites, and `ViewTransition` morphs all include CSS `@media (prefers-reduced-motion: reduce)` fallbacks and pause buttons where autonomous motion exists.
- **18 AI-photographed women's sample products:** Clean studio/editorial photography already present for `p01`–`p09`, `p12`, `p14`, `p15`, `p20`, `p23`, `p25`, `p27`, `p29`, `p31`, plus `hero-*`, `banner.webp`, and `block-print.webp`.

## 2. Problems Identified (Before Fixes)

### Visual & Media Quality
| Priority | Area / File | Problem | Impact |
|---|---|---|---|
| **P1** | `lib/pictures.ts`, `public/samples/*.svg` | **27 of 45 sample products rendered flat cartoon SVG drawings** (`83` `<img>` hits across `/shop`, `/shop?department=men`, `/shop?department=kids`, `/shop?department=accessories`, `/categories`). | Men's, Kids', Accessories, and 14 Women's items clashed severely with the 18 photographed products, especially inside coloured list banners where white rectangular SVG backgrounds stood out like clip-art. |
| **P2** | `styles/shop.css` (`L278`, `L288`) | Half-width `.cat-part.is-small` sections on `/categories` inherited `clamp(72px, 7vw, 112px)` headings. | `"Accessories"` crowded the column edge and wrapped `"All accessories"` awkwardly at `1024–1440px`. |
| **P2** | `styles/hero.css` (`L52–63`) | On mobile (`390px`), white hero copy sat directly over the bright yellow-mustard saree sleeve with low contrast; entrance delays (`520ms`/`640ms` + `600ms` fade) left text/CTAs barely visible at `500ms` post-load. | Poor above-the-fold legibility and perceived slowness on phones. |
| **P2** | `styles/home.css` (`L272–275`) | `@keyframes rise-in` started at `clip-path: inset(0 -10% 100% -10%)` (100% clipped invisible). | Headings (`.banner h2`, `.offers-most`, `.cloth-list h3`) disappeared in full-page screenshots and jumped scroll positions until scroll-timeline progressed. |
| **P2** | `components/SeasonSky.tsx` (`L9`), `styles/home.css` (`L76`) | Saree rail kites started at `top: 5–9%` and translated up to `-140px`. | Top points of all three Sankranti kites were clipped off the upper edge of `.banner`. |

### Functional, Workflow & Accessibility Defects
| Priority | Area / File | Problem | Impact |
|---|---|---|---|
| **P0/P1** | `components/CheckoutView.tsx` (`L64`) | Operator precedence bug: `free \|\| method === "online" ? q.online : !q.codBlocked`. | For 100%-coupon orders (`free === true`), `canPay` evaluated to `q.online`, blocking checkout whenever Razorpay keys were absent. |
| **P1** | `components/CheckoutView.tsx` (`L183`) | Mobile bottom bar hid the total when `free && method === "online"`. | Customers completing a `₹0` coupon order lost visual confirmation of the total in the sticky CTA bar. |
| **P2** | `components/CheckoutView.tsx` (`L170`) | Missing `<CouponBox>` on the mobile Payment stage. | Mobile shoppers could not apply or adjust a coupon after entering their address without navigating back. |
| **P2** | `components/CheckoutView.tsx` (`L77`) | `toAddress()` unconditionally called `window.history.back()`. | Direct navigation to `/checkout?step=payment` could bounce shoppers outside checkout instead of returning to the Address stage. |
| **P2** | `components/BagView.tsx` | No pincode delivery check inside the Shopping Bag summary. | Shoppers had to visit PDP or Checkout to learn delivery ETA or COD eligibility. |
| **P2** | `components/ColourDots.tsx` (`L13`, `L17`) & `components/Swatches.tsx` | `ColourDots` mutated the selected radio state on `onPointerEnter` and preloaded raw `new Image().src` (bypassing `/_next/image`). Neither component visually marked sold-out colours (e.g., `p05` Teal). | Unintended state changes when moving a mouse across cards; bypassed image optimization; sold-out colours looked available until clicked. |
| **P2** | `lib/sample-data.ts` (`L83–87`) | `homeReviews` referenced `p05` and `p23`, which had no entries in `reviews` (only `p01` did). | Clicking homepage review cards led to `"No reviews yet"` on those PDPs. |
| **P3** | `components/Hero.tsx` (`L26`, `L40`) | `setTimeout(() => setAll(true), 2500)` eagerly downloaded hidden hero saree colours; word key used bare `w`. | Unnecessary bandwidth on mobile/initial visit; potential duplicate React key if headline words repeat. |
| **P3** | `components/ClothStory.tsx` (`L16`) | Unchecked `[...box.current!.children].indexOf(e.target)` could pass `-1` to `setAt`. | Potential `cloths[-1]` crash if observer fires unexpectedly. |
| **P3** | `components/Strip.tsx` (`L27`) | Announcement list used `key={m.href}`. | Potential React key collision when two announcements link to the same route. |
| **P3** | `components/office/Office.tsx` (`L18`) | Public `/admin` gate referenced internal repo filename `.env.example`. | Unnecessary implementation detail leaked to store visitors/owners. |

## 3. What Was Preserved Intentionally

- **Backend, APIs, database schema, auth, Razorpay, RBAC, and CSP:** Zero breaking changes.
- **Brand identity (`Kalnia` + `Anek` + folded-cloth `2` logo + rani/jamun/marigold tokens):** Kept intact and refined.
- **Flat garment diagrams on `/outfit` (`flatPictureOf`):** Kept exclusively inside the outfit-layering reel, where transparent/flat garments intentionally stack vertically as top + trousers + dupatta. Removed from every card, PDP, Quick View, banner, and category grid.
- **Pre-existing untracked `docs/GEMINI_UI_UX_AUDIT.md`:** Preserved untouched.
