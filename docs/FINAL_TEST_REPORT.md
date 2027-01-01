# Final Test Report — TOUCH2BUY (`gemini/real-photos-and-ui-polish`)

- **Date:** 2027-01-01
- **Branch:** `gemini/real-photos-and-ui-polish` (base `93c27ce32d7fca5c4ba726aefa17e46cbe673754`)
- **Build target:** Next.js 16.5.3 (Turbopack, `cacheComponents`, `partialPrefetching`)

## 1. Automated Code & Build Checks

| Check | Command | Result | Details |
|---|---|---|---|
| **TypeScript** | `npm run typecheck` | **PASS** | `next typegen && tsc --noEmit`, 0 errors |
| **ESLint** | `npm run lint` | **PASS** | `eslint .`, 0 errors |
| **Prebuild SVG gen** | `npm run draw` | **PASS** | Drew 515 flat garment diagrams (retained for `/outfit` layering only) |
| **Production Build** | `npm run build` | **PASS** | Compiled in `1.34s`, TypeScript in `6.5s`, generated `95/95` routes in `5.1s` |
| **CSS Token Check** | Python regex scan of `styles/*.css` (excl. `tokens.css`) | **PASS** | `ZERO_RAW_COLOURS` outside `styles/tokens.css` |
| **Search API Test** | `node tests/search-check.js http://localhost:3000` | **PASS** | `search closed: 27 passed, 0 failed` |
| **Node Playwright Suite** | `tests/store-check.js` | **NOT RUN** | `playwright` npm package is not installed in `node_modules`; equivalent live browser checks were run via Python Playwright below. |
| **DB / Payment Suites** | `tests/orders-check.ts`, `tests/payments-check.ts`, `tests/office-check.js` | **NOT RUN** | No live PostgreSQL database, email SMTP, or Razorpay test keys configured in this session. |

## 2. Live Browser & Visual QA (Python Playwright vs Production Server)

### Routes & Status Codes
| Route | HTTP Status | Console / Page Errors |
|---|---|---|
| `/` | `200` | `0` |
| `/shop` | `200` | `0` |
| `/shop?department=men` | `200` | `0` |
| `/shop?department=kids` | `200` | `0` |
| `/shop?department=accessories` | `200` | `0` |
| `/categories` | `200` | `0` |
| `/product/kanchipuram-silk-saree-with-temple-border` | `200` | `0` |
| `/product/mens-cotton-kurta-with-band-collar` | `200` | `0` |
| `/product/mens-cotton-t-shirt?colour=black` | `200` | `0` |
| `/checkout` | `200` | `0` |
| `/admin` | `200` | `0` |
| `/outfit` | `200` | `0` |
| `/product/does-not-exist-xyz` | `404` | Intentional 404 verification only |

### Media & Cartoon SVG Elimination
| Metric | Before (`93c27ce`) | After (`gemini/real-photos-and-ui-polish`) |
|---|---|---|
| Cartoon SVG `<img>` hits on `/`, `/shop*`, `/categories`, PDPs | **83** | **0** |
| Broken **visible** images (`rect > 2px`, scrolled) across 8 routes | Untracked (lazy hover SVGs reported incomplete) | **0** (`VISIBLE_BROKEN: []`) |
| Categories with neutral placeholder on `/categories` | `Men's T-shirts` had SVG drawing | **0** (`cat_placeholders_men_kids_acc: 0`, all 16 categories photographed) |
| Newly added WebP stock photos | `0` | **84** files (`4.28 MB`, avg `52 KB`/image, `720×960` 3:4) |

*(Note: Closed desktop mega-menu / mobile drawer thumbnails use `loading="lazy"` inside hidden containers, so raw DOM queries that ignore ancestor geometry see them as unstarted until the menu opens. All visible rendered images loaded with `naturalWidth > 0`.)*

### Responsive Overflow Matrix (All 8 Required Widths)
Tested on `/`, `/shop`, `/categories`, and `/product/mens-cotton-kurta-with-band-collar`:

| Viewport Width | Max Horizontal Overflow (`scrollWidth - clientWidth`) | Result |
|---|---|---|
| `360px` | `0px` | **PASS** |
| `375px` | `0px` | **PASS** |
| `390px` | `0px` | **PASS** |
| `430px` | `0px` | **PASS** |
| `768px` | `0px` | **PASS** |
| `1024px` | `0px` | **PASS** |
| `1280px` | `0px` | **PASS** |
| `1440px` | `0px` | **PASS** |

### Interactive Workflow Verification
| Workflow | Verification Result | Details |
|---|---|---|
| Hero colour swatch switch | **PASS** | Switching swatch transitioned `data-look` from `Rani` → `Blush` |
| Search (`?q=kurta`) | **PASS** | Returned `9` matching product cards |
| `p37` default photographed colour | **PASS** | Card opens `/product/mens-cotton-t-shirt?colour=black` showing `stock-p37-black.webp` |
| Quick View (`p33`) | **PASS** | Main image decoded (`nw: 420`), 3 thumbnails, honest notice `"Sample stock photo (representative only)."` |
| Colour → Size → SKU (`p33` Indigo) | **PASS** | Generated SKU `SAMPLE-P33-IND-XS`, enabled Add to Bag |
| Unphotographed colour (`p33` Olive) | **PASS** | `0` cartoon SVGs; renders `5` clean labelled neutral placeholder frames |
| Sold-out swatch indicator (`p05` Teal) | **PASS** | `.swatch.is-out` rendered dashed border, muted opacity, strikethrough text, and `(sold out)` sr label |
| Homepage ↔ PDP review sync (`p05`, `p23`) | **PASS** | Both PDPs display real matching sample reviews instead of `"No reviews yet"` |
| Wishlist toggle | **PASS** | `aria-pressed="true"` toggled cleanly |
| In-bag pincode check (`600001`) | **PASS** | Returned `"Delivery by Tue, 5 Jan to Chennai 600001. COD available."` |
| Coupon validation (`SAMPLE10`) | **PASS** | Applied live check (`"SAMPLE10 needs items worth ₹1,500 or more"` on `₹1,299` kurta) |
| `/admin` fail-closed wording | **PASS** | Clean message with zero `.env.example` reference |
| `prefers-reduced-motion: reduce` | **PASS** | `.petals` computed `display: none` |
| `/outfit` layering page | **PASS** | Preserves flat garment technical diagrams cleanly (`flatPictureOf`) |

## 3. Visual Inspection Summary (Before vs After)

Inspected rendered screenshots at `1440px`, `1024px`, and `390px`:
- **Homepage Hero (`390px`):** Semantic jamun gradient scrim restores strong white-text contrast over the mustard saree sleeve; CTAs wrap cleanly and appear promptly.
- **Saree Rail Banner (`1440px`):** All three Sankranti kites sit fully inside the marigold banner without top-edge clipping.
- **Homepage Scroll (`1440px`):** All section headings (`Banner`, `Offers`, `ClothStory`) remain legible without full `clip-path` hiding; `"Shop by category"` panels show real photography across Women, Men, Kids, and Accessories.
- **`/shop` & Department Pages (`1440px`, `390px`):** Zero white-boxed cartoon clip-art; Men's, Kids', and Accessories banners and cards show cohesive photography. Settled `/shop` screenshot verified `p01`, `p02`, `p05`, and `p23` render crisply.
- **`/categories` (`1024px`, `1440px`):** `Kids` and `Accessories` half-width headings align cleanly on one row with *"All children's clothing"* / *"All accessories"*; all 16 category cards show real photos including `Men's T-shirts` (`Black`).
- **PDPs (`p05`, `p33`, `p37`), Quick View, Bag, `/admin`, `/outfit`:** Honest stock-photo captions, sold-out swatch marks, clean Quick View modal, and styled in-bag pincode checker confirmed visually.

## 4. Remaining Items & Honest Disclosures

1. **7 missing secondary colour photos:** Recorded with reasons in [`docs/IMAGE_SOURCES_AND_LICENCES.md`](./IMAGE_SOURCES_AND_LICENCES.md). They render clean neutral placeholders rather than wrong-colour substitutions.
2. **Real inventory photography:** The 84 Pexels photos are clearly labelled as representative sample stock imagery. Upload real inventory photos via `/admin` before launch.
3. **100%-coupon checkout & DB/Razorpay flows:** The operator-precedence fix in [`components/CheckoutView.tsx`](../components/CheckoutView.tsx) was verified via code inspection and TypeScript/build checks; live end-to-end order submission requires a connected PostgreSQL database and Razorpay test server (`npm run test:orders` / `npm run test:payments`).
4. **Minor stock photo detail:** `stock-p37-black-2.webp` (Pexels `29084946`) has a very small dark chest button/pin mark visible only on close inspection of the PDP secondary angle; replace when shooting real inventory.
5. **Pre-existing untracked file:** `docs/GEMINI_UI_UX_AUDIT.md` remains untouched in the working tree (not staged in this PR).
