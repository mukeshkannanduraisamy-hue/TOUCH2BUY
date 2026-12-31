# TOUCH2BUY — Customer & Admin Workflow Checklist

Checked workflows reflect implementation on `gemini/ui-ux-redesign` (automated verification results are recorded in [`TEST_REPORT.md`](./TEST_REPORT.md)).

## Customer Discovery & Shopping
- [x] Homepage hero carousel switches cleanly via prev/next buttons, dots, and keyboard arrows
- [x] Announcement bar dismisses and stays dismissed for the tab session
- [x] Desktop mega-menu opens on click, shows all 7 categories + occasions + dynamic fabrics, closes on Esc / backdrop / outside click
- [x] Mobile hamburger drawer exposes quick links, departments, categories, occasions, and Demo Admin
- [x] Live search suggestions (`GET /api/search`) return categories + products with thumbnails, INR prices, recent searches, and popular categories
- [x] Shop filtering supports Department, Category, Occasion, Fabric, Colour, Size, Price, Discount (`"Any discount"`), Availability, and active removable chips
- [x] Sorting supports Recommended, New arrivals, Trending, Price low→high, Price high→low, Biggest discount
- [x] Quick View modal lets shoppers switch colours, see SKU & stock, choose size, Add to Bag, or navigate to PDP
- [x] PDP displays Colour → Size → SKU (`formatSku`) → exact stock, quantity stepper capped by stock/`maxQty`, Add to Bag, Buy Now, Wishlist, Size Guide (in/cm), zoom lightbox, Pincode checker, Related Styles, Recently Viewed
- [x] Wishlist persists on device (`localStorage`) with live badge count in header & mobile tab bar
- [x] Shopping Bag displays Step 1 indicator, free-shipping progress bar, qty dropdown, Move to Wishlist, Remove, in-bag pincode checker, coupon chips (`WELCOME10`, `FIRSTBUY15`, `FASHION20`, `FESTIVE25`), invalid-code error text, and mobile savings readout

## Checkout, Orders & Payments (Backend-Safe)
- [x] Checkout displays Step 2 indicator, coupon box, address validation, pincode sync, `aria-required`, double-submit guard
- [x] Without `DATABASE_URL`, Checkout honestly stops in DEMO mode rather than fabricating payment success
- [x] Existing server actions (`app/actions/checkout.ts`), Razorpay signature/webhook handlers (`app/api/razorpay/**`), and `lib/orders.ts` are completely preserved
- [ ] Live end-to-end Razorpay payment / COD placement against real merchant keys (requires configured `DATABASE_URL` + Razorpay keys)
- [ ] Customer login / OTP / saved address book / server-side return & exchange workflow (requires auth backend)

## Demo Admin & Data Safety
- [x] `/admin` is marked `DEMO DATA — READ-ONLY SIMULATION` with `robots: noindex, nofollow`
- [x] KPIs, category sales, monthly sales, best sellers, low-stock variants, 421 SKUs, 30 orders, 20 customers, and 4 coupons reconcile dynamically from `lib/demo-data.ts`
- [x] Demo seed/reset scripts (`scripts/seed-demo.ts`, `scripts/reset-demo.ts`) refuse to execute without `DEMO_MODE=true` and only manage `demo-` prefixed IDs
