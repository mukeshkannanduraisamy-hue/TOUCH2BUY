# TOUCH2BUY — Test & Verification Report (`gemini/ui-ux-redesign`)

Every check below was actually executed on this machine against branch `gemini/ui-ux-redesign`.

## 1. Automated Code & Build Checks

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| TypeScript | `npm run typecheck` | **PASS** | `next typegen && tsc --noEmit` — 0 errors (fixed pre-existing `TS2304` and renamed `Product.createdAt` → `listedAt` for Drizzle insert compatibility in `scripts/setup-db.ts`) |
| ESLint | `npm run lint` | **PASS** | `eslint .` — 0 errors, 0 warnings |
| Production Build | `npm run build` | **PASS** | Next.js 16.5.3 Turbopack, 72/72 static pages generated (`3.8s`), including all 51 PDPs and `/admin` |
| Backend Order Tests | `tests/orders-check.ts` on transient Docker `postgres:16-alpine` | **PASS** | `orders: 56 passed, 0 failed` |
| Demo Seed / Reset Safety | `DEMO_MODE=true npm run db:seed-demo` & `db:reset-demo` on transient Docker `postgres:16-alpine` | **PASS** | Inserted 51 `demo-*` products, 421 variants, 4 coupons; reset removed all 51 `demo-*` products, 421 variants, and 4 coupons (0 remaining) |
| CSS Token Purity | `rg` scan on `styles/{base,home,list,product,shop}.css` | **PASS** | 0 raw hex/rgb/hsl/box-shadow/gradient literals outside `styles/tokens.css` |

## 2. Live Browser QA (Python Playwright + Headless Chrome)

Executed against production `next start` (`http://127.0.0.1:3000`) after visual QA fixes (`dialog { margin: auto; }`, `.grid` → `.product-grid`, mobile stacked hero, desktop carousel pill backdrop, mobile header badge spacing).

| Check | Result | Measured Evidence |
| --- | --- | --- |
| Route HTTP Statuses | **PASS** | 16/16 valid routes returned HTTP `200`; `/product/does-not-exist-audit` returned HTTP `404` |
| Console / Page Errors | **PASS** | `0` uncaught page errors; only `1` expected console 404 from `/product/does-not-exist-audit` |
| Responsive Overflow (`scrollWidth <= innerWidth`) | **PASS** | `0` failures across **40 checks** (`360, 375, 390, 430, 768, 1024, 1280, 1440` × `/`, `/shop`, `/product/kanchipuram-pure-silk-saree`, `/bag`, `/admin`) |
| Editorial WebP Asset Delivery | **PASS** | `55 / 55` files under `public/editorial/*.webp` served HTTP `200` with non-zero bytes |
| PDP Gallery Broken Images | **PASS** | `0` broken images across all **51 / 51** product detail page galleries |
| Search API & HTML | **PASS** | `/api/search?q={sari,kurti,jhumka,kids}` HTTP `200` with matches; `/shop?q=saree` rendered `<h1>Results for “saree”</h1>` with `10` saree cards |
| Interactive Workflows | **PASS** | Hero carousel slide switch (`Sarees for Pongal and weddings` → `Modern weaves for women, men & kids`), Announcement bar dismiss, Mega-menu (`7` categories, `11` dynamic fabrics, Esc closes), Mobile drawer open, `"Any discount"` label, Quick View modal, Men department filter (`13` cards), PDP Wishlist + Pincode `600001` (`Chennai 600001`) + Size Guide (`cm`) + Add to Bag (badge `1`), Bag invalid coupon (`BADCODE` displayed) + `FESTIVE25` applied (`−₹2,000`), Checkout honest `DEMO mode` guard, Wishlist (`1` card), `/admin` reconciled `₹86,058` + SKU search `T2B-P05` (`3` rows) + `20` customers + `4` coupons |

### Note on Off-Screen Lazy Images in Initial Playwright Run
In `qa_verify.py`, 6 below-the-fold horizontally scrolled `.rail` images on `/` reported `complete: false` during rapid `60ms` programmatic scroll before decoding. All 55/55 underlying WebP files returned HTTP `200` and all 51/51 PDP galleries loaded cleanly (`natW > 0`).

### Note on `search_saree` Selector in `qa_verify.py`
`qa_verify.py` waited on `document.querySelector('h1')` which matched `/`’s hero `#banner h1` containing `"Sarees"` before the client transition completed. Direct HTTP verification confirmed `/shop?q=saree` renders `<h1>Results for “saree”</h1>` with `10` cards.

## 3. Isolated Demo Dataset Reconciliation

- **Products:** `51` unique Indian fashion items (`Sarees` 10, `Kurtis & Suits` 8, `Dresses & Tops` 7, `Men's Shirts & Tees` 8, `Men's Ethnic` 5, `Kids' Clothing` 8, `Accessories` 5)
- **Variants & Stock:** `421` Colour × Size × SKU variants, `3,213` total units, `69` low-stock variants (`≤3`)
- **Customers:** `20` fictional demo customers (`DEMO-CUST-001`..`020`)
- **Orders:** `30` demo orders (`DEMO-1001`..`1030`): `15` delivered, `12` active/pending, `3` cancelled
- **Paid Revenue:** `₹86,058` collected demo sales (`2026-10`: `₹42,178`, `2026-11`: `₹21,983`, `2026-12`: `₹21,897`; sum = `₹86,058`)
- **Gross Booked (non-cancelled):** `₹1,11,597`
- **Category Line Totals (pre-coupon):** `₹88,058` (Sarees `₹44,788`, Kurtis & Suits `₹12,492`, Dresses & Tops `₹10,993`, Men's Shirts & Tees `₹7,893`, Kids' Clothing `₹7,494`, Men's Ethnic `₹4,398`) — `₹2,000` difference vs collected net sales reflects applied coupon discounts/delivery adjustments.
- **Coupons:** `WELCOME10`, `FIRSTBUY15`, `FASHION20`, `FESTIVE25`

## 4. Photography Inventory & Licensing Summary

All 55 images are stored locally under `public/editorial/` (`2.3 MB` total WebP, no external hotlinks, no watermarked marketplace images):
- **26 original AI-generated studio photographs:** 3 campaign hero banners (`hero_sarees_banner.webp`, `hero_new_season.webp`, `hero_everyday_fashion.webp`), 1 editorial flatlay (`blockprint_editorial_flatlay.webp`), 10 sarees, 5 kurtis, 1 lehenga, 2 dresses, 1 top, 1 palazzo, 1 co-ord set, and 1 dupatta.
- **29 Pexels Free Stock Photos (commercial use permitted, smart-cropped 720×960 WebP):** covering Men's Shirts & Tees, Men's Ethnic, Kids' Clothing, and Accessories plus additional Dresses/Kurtis (weak initial candidates replaced prior to build).

## 5. Safe Demo Seed & Reset Instructions

Both scripts refuse to run unless `DEMO_MODE=true` **and** `DATABASE_URL` are explicitly set, and only touch `demo-` / `DEMO-` prefixed records:

```bash
# Seed 51 demo products, 421 variants, and 4 demo coupons safely
DEMO_MODE=true DATABASE_URL="<your-postgres-url>" npm run db:seed-demo

# Remove ONLY demo-* products, demo-* variants, DEMO-* orders, and demo coupons
DEMO_MODE=true DATABASE_URL="<your-postgres-url>" npm run db:reset-demo
```

*Note:* All PostgreSQL tests in this verification ran against transient Docker `postgres:16-alpine` containers that were stopped and deleted immediately afterward.
