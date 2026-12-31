# TOUCH2BUY — Page Implementation Status

| Route | Component / Page | Status | Notes |
| --- | --- | --- | --- |
| `/` | `app/(tabs)/page.tsx` | Redesigned & Implemented | 3-slide `HeroCarousel`, 7 categories, New Arrivals rail, Trending Now, Occasions, Block-Print Craft Spotlight, Best Sellers, Dual Promo Cards, Special Offers, Recommended, DEMO Reviews, Trust Strip |
| `/categories` | `app/(tabs)/categories/page.tsx` | Redesigned & Implemented | 7 image-led categories, 4 departments, 5 occasions, dynamic fabrics with counts |
| `/shop` | `app/(store)/shop/page.tsx` | Redesigned & Implemented | Department/category/occasion/fabric/colour/size/price/discount/availability filters, sorting (`recommended`, `new`, `trending`, `low`, `high`, `off`), chips, mobile drawers, empty state, pagination |
| `/product/[slug]` | `app/(store)/product/[slug]/page.tsx` | Redesigned & Implemented | Gallery + full-screen zoom modal, colour→size→SKU→stock, qty stepper, Add to Bag + Buy Now, pincode checker, Size Guide, specs (brand/fit/HSN/GST/SKU root), DEMO reviews, Related Styles, Recently Viewed |
| `/bag` | `app/(store)/bag/page.tsx` | Redesigned & Implemented | Step 1 indicator, free-shipping progress bar, qty select, move to wishlist, remove, in-bag pincode checker, demo coupon chips, mobile savings summary |
| `/checkout` | `app/(store)/checkout/page.tsx` | Redesigned & Implemented | Step 2 indicator, coupon box, address validation (`aria-required`), pincode sync, Razorpay/COD honest status — gracefully shows DEMO mode notice when `DATABASE_URL` is unset |
| `/order/[number]` | `app/(store)/order/[number]/page.tsx` | Redesigned & Implemented | Step 3 indicator, order summary, payment status, safe `FinishPaying` polling scoped to held orders |
| `/wishlist` | `app/(tabs)/wishlist/page.tsx` | Redesigned & Implemented | Persistent device wishlist via `getSaved`, `sr` `<h2>`, discontinued-item handling, Quick View & Add to Bag |
| `/account` | `app/(tabs)/account/page.tsx` | Redesigned & Implemented | Guest hub with device stats (last order, wishlist, bag, recently viewed), honest auth note, Demo Admin link |
| `/admin` | `app/admin/page.tsx` | New (DEMO, Read-Only) | Reconciled live from `lib/demo-data.ts`: KPIs, category & monthly paid sales charts, best sellers, low-stock alerts, 421 SKU inventory search, 30 demo orders, 20 fictional customers, 4 demo coupons |
| `/help`, `/shipping`, `/returns`, `/privacy`, `/terms` | `app/(tabs)/(info)/**` | Aligned | Updated `InfoLayout` to `.info-layout`; honest `[bracket]` placeholders preserved |
| `/product-not-found` & `not-found` | `app/(store)/product-not-found`, `app/not-found.tsx` | Preserved | Clean 404 fallback inside shared chrome |

## Known Backend / Integration Boundaries (Honest Gaps)
- **No live DB connected (`DATABASE_URL` unset):** Live pages read `lib/demo-data.ts`; Checkout accurately reports DEMO mode instead of faking payment success.
- **Customer auth / OTP / saved addresses / cross-device orders:** Not implemented in backend; clearly stated on `/account` and `/order/[number]`.
- **Admin mutations & RBAC:** `/admin` is strictly read-only DEMO visualization. Real CRUD, order status transitions, staff permissions, GST ledger reporting, and refund execution require authenticated backend APIs + PostgreSQL tables beyond the existing 6-table schema (`products`, `variants`, `coupons`, `orders`, `order_items`, `order_events`).
- **Schema scope note:** Existing `lib/db/schema.ts` stores `category`/`fabric`/`occasions` etc. without dedicated `department`, `brand`, `sku_root`, `hsn`, `gst`, `customers`, `reviews` tables; `scripts/seed-demo.ts` safely seeds the 51 products + variants + 4 coupons using existing columns and `demo-` ID prefixes when `DEMO_MODE=true`.
