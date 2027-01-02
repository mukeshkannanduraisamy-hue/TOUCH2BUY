# GEMINI INDEPENDENT REVIEW REPORT — TOUCH2BUY

> [!IMPORTANT]
> **Branch & Cleanliness Notice:** The default branch `main` (`c06ff89`) contains only an 11-byte `README.md`. All **155 files** (8 commits ahead of `main`, ending at `b6dbf9f`) live solely on **`origin/ccr-52ab18d8-12ggc3`** with no open PR, issues, releases, CI workflows, or `CLAUDE.md`. All inspections and checks ran on a clean read-only `git archive` snapshot in scratch space; the repository working tree was **not modified**.

---

## Project Status

| Field | Value |
|---|---|
| **Overall status** | **Early / Phase 2 Storefront — Not Production-Ready** (strong core foundations, critical payment/compliance/auth/admin gaps) |
| **Current development stage** | Phase 2 storefront (catalog, search, filters, PDP, device-local bag/wishlist, guest checkout, Razorpay + COD backend, generated SVG garment drawings). No customer auth, admin panel, fulfillment, returns workflow, real photography, or GST invoicing yet. |
| **Reviewed branch / commit** | `origin/ccr-52ab18d8-12ggc3` (`b6dbf9f`, *"Rebuild the store front end"*) |
| **Review date** | 2026-12-30 |
| **Repository cleanliness** | Clean (`git status -s` empty; zero repo files modified) |
| **Missing expected docs** | No `CLAUDE.md`, no `docs/`, no setup README, no `.github/workflows` |

### Actual Stack vs. Expected Architecture
| Layer | Expected (Master Prompt) | Actual (`origin/ccr-52ab18d8-12ggc3`) |
|---|---|---|
| Frontend | React + TypeScript + **Vite** + Tailwind | **Next.js `16.5.3` (App Router, RSC, `cacheComponents`, `partialPrefetching`, `proxy.ts`)** + React `19.3.1` + TypeScript `5.9.3` + Tailwind `4.3.5` |
| Backend | Node.js + **Express** + TypeScript | **Next.js Server Actions + Route Handlers** (`/api/razorpay`, `/api/search`) |
| Database | **MySQL 8** | **PostgreSQL** (`pg` `8.23.1` + Drizzle ORM `0.45.4`, 2 migrations) |
| Payments | Razorpay + COD | `razorpay` `2.9.9` + COD (implemented with critical/high edge cases) |
| Media storage | Cloudinary / S3-compatible | Build-time generated SVG flat drawings (`scripts/draw-samples.ts` → `public/samples`, 367 files / 3.2 MB) |
| Testing | **Vitest** + Playwright + ESLint | Custom `tests/orders-check.ts` (PG integration) + custom Playwright scripts (`tests/*.js`; `playwright` missing from `package.json`) + ESLint `10.17.0` |

> [!WARNING]
> **Architecture Alignment Decision Needed:** Do **not** rewrite the Next.js + PostgreSQL codebase into Vite + Express + MySQL without a deliberate business decision. The existing architecture is cohesive, well-typed, and far more complete than a scaffold. Confirm whether to formally adopt **Next.js 16 + PostgreSQL** (recommended) or migrate to **Vite + Express + MySQL 8**.

---

## Testing & Verification Matrix (Actually Executed)

| Test / Check | Result | Evidence |
|---|---|---|
| `npm ci --no-audit --no-fund` | **PASS (warnings)** | 399 packages installed; peer conflicts (`eslint@10.17.0` vs `eslint-config-next@16.5.3` plugins expecting `eslint <= 9`); `playwright` absent |
| TypeScript (`npm run typecheck` on clean checkout) | **FAIL** | `EXIT_TYPECHECK=2`: 9× `TS2304: Cannot find name 'PageProps' / 'LayoutProps'` (missing `next typegen` step) |
| TypeScript (`npm run typecheck` post-build) | **PASS** | `EXIT_TYPECHECK_AFTER_BUILD=0` (confirms `typecheck` needs `next typegen && tsc --noEmit`) |
| ESLint (`npm run lint`) | **PASS** | `EXIT_LINT=0` (note: `eslint.config.mjs` ignores `tests/**`) |
| Production build (`npm run build`) | **PASS** | `EXIT_BUILD=0`; generated 367 SVG drawings (`3.2 MB`), `.next/static` (`884 KB`), 52/52 pages (32 PDPs) |
| DB/Order integration (`tests/orders-check.ts` vs Docker `postgres:16-alpine`) | **PASS** | `56 passed, 0 failed` (`EXIT_ORDERS_CHECK=0`); transient container removed |
| Unit tests (Vitest) | **NOT TESTED** | No Vitest setup or suite exists |
| Browser Playwright tests (`npm test` / `store-check.js`, `shop-check.js`, `design-check.js`) | **NOT TESTED** | `playwright` is not installed or listed in `package.json` `devDependencies` |
| API / DB-backed E2E checkout (`shop-check.js` bag/cod/pay) | **NOT TESTED** | Requires `playwright` + running app with test DB + `fake-razorpay.js` |
| Live UI/UX & responsive inspection (`http://localhost:3000`, sample-data mode) | **PASS (with findings)** | 15/15 valid routes HTTP 200, `/product/does-not-exist-audit` HTTP 404, 0 console errors, 0 hydration warnings, 0px horizontal overflow across all 7 widths (`1440`, `1280`, `1024`, `768`, `430`, `390`, `360`). Host-verified screenshot: `final_step_43.png` (`/help` at 1440px). Note: `NETWORK_CAPTURE_UNAVAILABLE` limited XHR inspection to `page.goto()` status codes. |
| CSS token compliance scan | **PASS** | 0 raw hex/rgb/hsl colours, shadows, or gradients outside `styles/tokens.css` |
| Admin dashboard inspection | **NOT TESTED** | Admin panel is not built yet |

*Verification discipline:* Four raw DOM flags raised by the automated browser check were cross-checked against source code and confirmed as **non-bugs**: hidden `.only-mobile` disabled `"Sold out"` button (`ProductView.tsx:77`), React/Next.js `partialPrefetching` hidden `<main>` (`SiteFrame.tsx:26`), native `<details><summary>` FAQ accordions (`help/page.tsx:33`), and full block `<Link>` tiles (`categories/page.tsx`).

---

## Executive Summary by Domain

### Code Review
- **Frontend:** Clean Server/Client split, strict CSS token lock, solid accessibility primitives (skip link, native `<dialog>`, combobox, live toast, `prefers-reduced-motion`). Key bugs: `useStickyColumn` dead on Bag/Checkout, Discount filter renders `"Any price"`, `Photo` ignores caller `alt`, checkout submit button clickable during `busy`/`pending`, `BackLink` module-level counter, `MainNav` hardcoded fabric subset, `PincodeCheck`/`SearchForm` race & stale-state gaps.
- **Backend:** Clean single pricing engine (`lib/pricing.ts`), `server-only` isolation, parameterized Drizzle queries, advisory locks + ordered variant locking. Critical/high bugs in Razorpay capture-before-validate, duplicate payment handling, premature `refunded` status, webhook timestamp & COD double-payment gap, `releaseExpired` cross-order deadlock risk, zero-total online order crash, `x-forwarded-for`/fail-open rate limits, and `vercel-build` auto-seeding `SAMPLE10`.
- **Database:** Strong baseline integrity checks (`stock >= 0`, `orders_total`, `mrp > price`, snapshot `order_items`), but missing enum `CHECK`s, missing `ON DELETE RESTRICT` on financial tables, missing indexes, and missing entire fashion/finance domains (SKU, COGS, GST/HSN/invoices, `stock_movements`, `payments`/`refunds`/`webhook_events`, auth, returns/exchanges, shipments, expenses, staff/RBAC/audit).
- **Architecture:** Well-structured Next.js 16 + Drizzle + PostgreSQL app, but `main` is empty (code only on `ccr-52ab18d8-12ggc3`) and `typecheck` fails on a clean checkout.

### UI/UX & Responsive Audit
- **Desktop & Mobile:** Cohesive editorial aesthetic (Marcellus + Figtree, emerald `#0F5B4A` primary CTAs, crimson `#B3261E` sale prices, crisp SVG garment drawings). Verified 0px horizontal overflow at `1440`, `1280`, `1024`, `768`, `430`, `390`, `360px`.
- **Navigation:** Header `Clothing` mega-menu works on click (accessible), live search supports synonyms (`sari`, `lehnga`, `kurti`) and typo matching, mobile bottom tab bar and filter drawer work cleanly. Risk at `1024px`: `.search-desk` and 8-column `.menu-tiles` compress tightly; `100vw` on `.full` risks classic-scrollbar shift.
- **Product & Checkout experience:** Per-colour drawings/stock, size guide (inches/cm + Escape), pincode checks, sold-out messaging, and bag coupon/delivery math all work cleanly. Gaps: no pincode checker inside `/bag`, mobile `/bag` sticky total omits discount breakdown, no coupon input at `/checkout`, bag clears before Razorpay finishes with no cancel-held-order button, no `"About"` or dedicated `/contact` page.
- **Admin experience:** Not implemented.

### Business Workflows
| Workflow | Status | Notes |
|---|---|---|
| Authentication / Registration | **Missing** | Guest checkout only; `/account` is device-local |
| Product browsing / search / filters | **Working (sample data)** | Discount radio copy bug (`"Any price"`); in-memory search won't scale to thousands of SKUs |
| Product management / Admin | **Missing** | Deferred ("step 4") |
| Inventory | **Partial (strong core)** | Colour+size tracked & locked transactionally, but no SKU/barcode, no `stock_movements` ledger, no variant pricing/images |
| Cart / Bag & Wishlist | **Working (device-local)** | `localStorage` + live server pricing/stock check; lost on device switch/cookie clear |
| Checkout & COD | **DB layer tested (56/56)** | Browser checkout E2E not tested; button-disable & zero-total bugs found |
| Online Payment (Razorpay) | **Has P0/P1 bugs** | Capture-before-validate, ignored duplicates, premature `refunded`, COD double-payment gap |
| Order confirmation & tracking | **Partial** | Cookie-gated `/order/[number]` only; no cross-device OTP lookup, no courier/AWB timeline, no GST invoice |
| Returns / Exchanges / Cancellation | **Policy page only** | No self-service cancel/return/exchange workflow |
| Financial / GST / Profit reports | **Missing** | No HSN/GST/CGST/SGST/IGST, no COGS, no expenses, no gateway/freight tracking |

### Security Audit
- **SQL Injection:** None detected (100% Drizzle ORM / parameterized queries).
- **XSS:** None detected (single `dangerouslySetInnerHTML` in `components/Icon.tsx:5` uses static compile-time icon map).
- **CSRF / Open Redirects:** Baseline safe (Server Actions Origin/Host check, `sameSite: "lax"`, HMAC webhook, no user-controlled redirects). Set `serverActions.allowedOrigins` if self-hosted behind a proxy.
- **Secret exposure:** Good (`server-only` guards; only public `RAZORPAY_KEY_ID` sent to client; `.env*` gitignored).
- **High/Medium risks:** `x-forwarded-for` spoofing & fail-open rate limits (`lib/connection.ts`), missing rate limits/body-size cap/negative cache (`proxy.ts`, `/api/razorpay`, `/api/search`, Server Actions), non-strict hex check in `signed()`, `RAZORPAY_FAKE_URL` missing test-key/env gate, HMAC key reuse, `keyHash` overwrite on `attempt` retry, `'unsafe-inline'` CSP & missing HSTS.

---

## Complete Prioritized Issue Tracker

### P0 — Critical (Security, Payment Integrity, Legal Launch Blockers)

| ID | File & Symbol | Problem | Business / Technical Impact | Recommended Fix | Verification |
|---|---|---|---|---|---|
| **P0-1** | `lib/razorpay.ts:36-42` (`findPayment`), `lib/orders.ts:174-185` (`markPaid`), `lib/db/schema.ts:88-89` | Captures `authorized` payments **before** validating currency, amount, expiry/`tooLate`, stock, or prior payment; ignores secondary payments in `items.find()`; logs duplicate webhooks only to `console.error`. | Orphaned captured funds with no DB record/refund; silent double-charging if customer pays twice. | Add `payments` (1:N), `refunds`, `webhook_events` tables. Validate amount/currency/order state/no existing paid row **before** `capture()`. Persist every payment and enqueue refunds/alerts for mismatches and duplicates. | Extend `orders-check.ts` + realistic `fake-razorpay.js` for amount mismatch, late authorized, and dual payments. |
| **P0-2** | `lib/config.ts:23-30`, `app/(tabs)/(info)/*`, `app/(store)/product/[slug]/page.tsx:69`, `components/SiteFrame.tsx:22,56` | Statutory placeholders (`[Registered business name]`, `[GSTIN]`, grievance details, manufacturer, policy SLAs) live in UI; missing Consumer Protection 2020 grievance SLAs (48h/1mo), Legal Metrology fields, DPDP 2023 processors, and GST invoice breakdown. | Blocks legal commercial launch in India. | Replace all placeholders with verified legal data; add grievance designation/SLAs, PDP consumer-care/generic name/mfg note, DPDP disclosures, and GST invoice data model. | Manual legal checklist + grep for `[` placeholders returning 0 hits in user-facing copy. |
| **P0-3** | `lib/db/schema.ts`, `lib/my-order.ts`, `app/(store)/order/[number]/page.tsx` | Missing auth/admin/RBAC, `stock_movements`, GST/HSN/invoices, COGS/expenses, `payments`/`refunds`, `returns`/`exchanges`, `shipments`, and `audit_logs`. | Cannot operate live business, comply with GST, reconcile profit/COGS, manage orders, or handle returns without raw DB edits. | Implement incremental Phase 3/4 schema & authenticated admin APIs before public launch (see Schema Gap Matrix below). | Migration tests + RBAC API authorization suite. |

### P1 — High (Payment/Refund Lifecycle, Inventory Deadlocks, Abuse Bypass, Broken Core UX)

| ID | File & Symbol | Problem | Impact | Recommended Fix | Verification |
|---|---|---|---|---|---|
| **P1-1** | `lib/payments.ts:24-36` (`settle`), `lib/orders.ts:224-226` (`markRefunded`), `lib/razorpay.ts:44` | Calls `markRefunded()` immediately after `refundInFull()` initiates the refund, before `refund.processed` settles; no `refund_pending` state, `refund_id`, amount validation, `refund.failed` handler, retry queue, or `order_events` entry. | Tells customer `"We have sent ₹X back"` prematurely; silent unrefunded orders on transient API failure; broken reconciliation. | Add `refunds` table + `refund_pending` status; flip to `refunded` only on `refund.processed` (verifying amount); handle `refund.failed` and log `order_events`. | Update `fake-razorpay.js` to emit pending/processed/failed states; test webhook lifecycle. |
| **P1-2** | `lib/orders.ts:194,197-202` (`markPaid`), `app/api/razorpay/route.ts:15-16` | Skips `tooLate` check when order was switched to COD (`status: "placed"`), overwriting COD to `online/paid` without flagging cash+online conflict; passes `Date.now()` instead of Razorpay `payment.created_at`. | Double-collection on COD-switched orders; on-time payments falsely cancelled/refunded on delayed webhooks. | Pass `payment.created_at * 1000` into `markPaid()`; reject/refund late online payments if `paymentMethod === "cod"` and (`tooLate` or shipped/collected). | Add unit/DB tests for delayed webhook and post-COD payment. |
| **P1-3** | `lib/orders.ts:129-156` (`putBack`, `releaseExpired`) | Batch-expires up to 50 orders in one TX calling `putBack()` per order; variants/coupons are sorted only *within* each order, not *globally* across all 50. | AB-BA PostgreSQL deadlocks (`40P01`) vs concurrent `placeOrder()` under load. | Expire 1 order per TX or aggregate net quantities across `late` orders and lock variants/coupons in global sorted order; add bounded retry on `40P01`/`40001`. | Concurrent multi-order expiration + `placeOrder()` stress test in `orders-check.ts`. |
| **P1-4** | `lib/connection.ts:6-13`, `lib/orders.ts:74-82` | Uses leftmost `x-forwarded-for` (spoofable unless edge proxy overwrites); fails open (`returns null`) when header missing or `secret === ""` (`??` does not fall back on empty string). | Complete bypass of anti-hoarding limits (inventory DoS). | Use trusted proxy header/hop parsing, dedicated `CONNECTION_HMAC_SECRET`, `||` fallback during transition, and strict fallback bucket for missing IP. | Unit test `connectionId()` with missing/spoofed headers & empty env. |
| **P1-5** | `lib/pricing.ts:57-58`, `lib/razorpay.ts:30-33`, `app/actions/checkout.ts:40-47` | Full-discount coupons yielding `total === 0` with `method: "online"` call Razorpay with `amount: 0`, which rejects (<₹1) and falsely blames `"Online payment is not responding"`. | Broken checkout for 100%/flat coupons or vouchers. | Short-circuit `total === 0` as `placed`/`paid` without Razorpay (or enforce minimum payable). | Test 100% / flat-total coupon checkout. |
| **P1-6** | `package.json:17` (`vercel-build`), `scripts/setup-db.ts:10,17-25` | `vercel-build` runs migrations during build and auto-seeds 32 fake products + active `SAMPLE10` coupon into empty DBs; `??` skips migrations if `DATABASE_URL_UNPOOLED=""`. | Accidental fake catalog + live 10%-off coupon on fresh prod DB; race risk on concurrent builds. | Gate seeding behind `SEED_SAMPLE_DATA=true` / separate `db:seed`; run migrations as a controlled release step with advisory lock; use `||`. | Run `setup-db.ts` on empty DB without flag and confirm 0 rows seeded. |
| **P1-7** | `proxy.ts:15-18`, `app/api/razorpay/route.ts:11`, `app/api/search/route.ts`, `app/actions/{bag,checkout}.ts` | Missing rate limits, unbounded webhook body `request.text()`, no negative caching/single-flight in `proxy.ts`, unbounded `rawIds` filter before `.slice(-200)` in `getSaved`, replayable `confirmPayment`/`recheckPayment` hitting Razorpay API. | Coupon enumeration, DB read amplification, memory/CPU DoS, Razorpay API quota exhaustion. | Add rate limiting, webhook body-size cap (64–256 KB), single-flight + negative cache/point lookup in `proxy.ts`, pre-slice `rawIds`, cooldown/status checks on `recheckPayment`/`confirmPayment`. | Automated load/abuse tests + code review. |
| **P1-8** | `package.json:13` (`typecheck`) | `npm run typecheck` fails on clean checkout (`tsc --noEmit` without `next typegen`, missing `PageProps`/`LayoutProps`). | Broken CI / fresh-developer typecheck. | Change script to `"typecheck": "next typegen && tsc --noEmit"`. | Run `rm -rf .next && npm run typecheck`. |
| **P1-9** | `components/CheckoutView.tsx:109,156,160` | Checkout submit button sits outside `<fieldset disabled={busy}>` and only disables on `!canPay`, not `busy` or `pending`. | Submits stale `q.total` during pincode quote or rapid double-click before state commits. | Set `disabled={!canPay || busy || pending}` plus synchronous `submittingRef` guard. | Playwright slow-network submit test. |
| **P1-10** | `lib/use-sticky-column.ts:4-14`, `components/{BagView,CheckoutView}.tsx` | Ref is `null` on initial skeleton render; `useEffect(..., [ref])` never re-runs when summary column mounts. | `--stick` never applied on Bag/Checkout; CTA can clip off-screen on short viewports. | Switch to callback ref + state element (`const [el, setEl] = useState<HTMLElement \| null>(null)`). | Browser check confirming `--stick` computed style after load. |
| **P1-11** | `components/FilterableList.tsx:125`, `lib/filters.ts:31-34` | Single-select radio group renders hardcoded `"Any price"` for `discount` (the only `single: true` group). | Visible copy defect on live `/shop` filter sidebar & mobile drawer. | Add `anyLabel` to `Group` or render ``Any ${g.name.toLowerCase()}``. | Inspect `/shop` Discount section on desktop & mobile. |
| **P1-12** | `components/bits.tsx:7-14` (`Photo`) | Always renders `photo.alt` and ignores caller's `alt` prop (`alt=""` decorative thumbnails, customer photo descriptions). | Verbose/inaccurate screen-reader announcements across Home, PDP, Cards, Checkout, Order. | Render `alt={alt ?? photo.alt}`. | Accessibility tree check on Home/PDP/Cards. |
| **P1-13** | `components/CheckoutView.tsx:83-89`, `app/(store)/order/[number]/page.tsx:77-78` | Clears bag/coupon before Razorpay loads; `BackToBag` only appears after 20-min hold expires, with no cancel-held-order option. | Shoppers closing Razorpay see empty bag and cannot quickly edit/retry. | Add `"Cancel order & return items to bag"` action on held `awaiting_payment` orders. | Browser test closing Razorpay modal and cancelling. |
| **P1-14** | `components/Header.tsx:14-25` (`BackLink`) | Module-level `pagesSeen` misses `(tabs)` navigations and double-increments under React Strict Mode. | Back button skips pages or exits site entirely in dev Strict Mode. | Track route history in `StoreProvider` or Strict-Mode-safe `sessionStorage`. | Test `/` → `/categories` → `/shop` → Back. |
| **P1-15** | `next.config.ts:34`, `app/layout.tsx:14` | Global `noindex, nofollow` (intentional for test store). | Blocks all search indexing if launched as-is. | Gate behind launch env flag; keep `noindex` only on `/order/[number]`. | Verify response headers on staging vs prod. |

### P2 — Medium (Hardening, Concurrency Edges, Scalability, UX, Test Suite)

| ID | File & Symbol | Problem | Recommended Fix |
|---|---|---|---|
| **P2-1** | `lib/razorpay.ts:21-26` (`signed`) | `Buffer.from(signature, "hex")` ignores trailing non-hex chars (accepts `<valid64hex>xyz`). | Check `/^[0-9a-f]{64}$/i.test(signature)` before decoding. |
| **P2-2** | `lib/razorpay.ts:5,17` (`client`) | `RAZORPAY_FAKE_URL` lacks test-key/opt-in flag guard and mutates private `api.rq.defaults.baseURL`. | Require `keyId.startsWith("rzp_test_") && process.env.ALLOW_FAKE_RAZORPAY === "1"`; prefer DI/proxy mock. |
| **P2-3** | `lib/connection.ts:6` | Reuses `RAZORPAY_KEY_SECRET` / `DATABASE_URL` as HMAC key; rotation resets 24h rate limits. | Add dedicated `CONNECTION_HMAC_SECRET`. |
| **P2-4** | `lib/orders.ts:64-65`, `app/actions/checkout.ts:40` | Reusing `attempt` with a different mobile throws 500; unconditionally overwrites `keyHash` on any order status/age; misreports cancelled/expired retry as `"placed"`. | Look up by `attempt` alone; refuse mismatched mobile; limit `keyHash` rotation window/states; return true status. |
| **P2-5** | `app/actions/checkout.ts:39,43-47` | `updateTag("products")` runs before `payDetails()`, never after `cancelUnpaid()` on failure (stale stock up to 1h). | Re-call `updateTag("products")` after `cancelUnpaid()`. |
| **P2-6** | `app/api/razorpay/route.ts:13-25` | Unwrapped `JSON.parse`, no runtime schema/currency check, no `x-razorpay-event-id` dedup, ignores `settle()` `"unknown"`, missing `payment.failed`/`refund.failed`/`dispute.*`. | Add `try/catch`, schema validation, `webhook_events` dedup table, currency check, and missing event handlers. |
| **P2-7** | `lib/network.ts:7-11` | Hex (`::ffff:cb00:7109`) and expanded IPv4-mapped IPv6 collapse to `"0:0:0:0"`, colliding unrelated clients. | Expand all 8 IPv6 groups first and detect `0:0:0:0:0:ffff:*:*`. |
| **P2-8** | `lib/open-razorpay.ts:29` | `timeout: Math.max(60, pay.secondsLeft - 30)` keeps modal open past hold expiry when `<90s` remain. | Refuse opening when `secondsLeft <= 30`; use `secondsLeft - 30`. |
| **P2-9** | `lib/razorpay.ts:36-42` | Concurrent `findPayment()` calls race on `payments.capture()` (`fake-razorpay.js` masks this!). | Handle `"already been captured"` gracefully + serialize capture per `razorpayOrderId`. |
| **P2-10** | `lib/db/schema.ts`, `0000_start.sql` | No DB `CHECK`s for enums, coupons (`used >= 0`, `min_order >= 0`, etc.), or `order_items.price > 0`; missing `UNIQUE(order_id, variant_id)`; `ON DELETE CASCADE` on `order_items`/`order_events`; missing indexes (`products.active`, `orders(status, created_at)`, `orders(payment_status)`, `orders(coupon_code)`, `order_items(product_id/variant_id)`); no `updated_at` trigger. | Add constraints, switch financial FKs to `ON DELETE RESTRICT`, add indexes + trigger. |
| **P2-11** | `next.config.ts:6-36` | `'unsafe-inline'` in `script-src`/`style-src`, no HSTS, no `upgrade-insecure-requests`, `img-src` lacks CDN domain. | Adopt nonce CSP, add HSTS + `upgrade-insecure-requests` in prod, allow future media CDN origin. |
| **P2-12** | `app/api/search/route.ts`, `lib/filters.ts`, `lib/catalogue.ts` | Loads entire catalog into memory for search/product lookup; redundant `O(C×P)` count; `show` allows up to 1,000; `rank ?? 99` breaks >99 ranked items. | Move search/facets/pagination to Postgres (`pg_trgm`/FTS, SQL pagination); use `Infinity` + tie-breaker `id`. |
| **P2-13** | `lib/db/index.ts:10`, `types/pg.d.ts` | No `statement_timeout`/`query_timeout`, no explicit SSL check, hand-rolled `types/pg.d.ts`. | Add timeouts, enforce SSL in prod, install `@types/pg`, tune pool for Neon/PgBouncer. |
| **P2-14** | `tests/*`, `package.json` | `playwright` missing from `devDependencies`; `orders-check.ts` not wired into `npm test`; `shop-check.js` runs mutating suites in parallel on shared DB, leaks mutations on `p22`/`p20`, asserts premature `"refunded"`, spoofs `x-forwarded-for`; `fake-razorpay.js` masks capture race & refund states; `eslint@10` vs `eslint-config-next@16` peer conflict. | Pin ESLint 9 (or upgrade plugin support), add `@playwright/test`/`playwright` + CI workflow, isolate DB tests, fix `fake-razorpay.js` semantics, wire `orders-check.ts`. |
| **P2-15** | `components/PincodeCheck.tsx:14-28` | Concurrent pincode checks lack sequence guard; effect doesn't re-run if `slug` changes. | Add request ID ref + `slug` dependency (or key by `slug`). |
| **P2-16** | `components/SearchForm.tsx:25-52,55` | Missing `r.ok` check, stale `options`/`at` during 150ms debounce, Safari WebKit `onBlur` may swallow link clicks. | Check `r.ok`, clear/tag options by query, use `onMouseDown` / pointerdown-outside. |
| **P2-17** | `components/FilterableList.tsx:90-105,119` | Mobile sort radio closes sheet on first Arrow key; sheet stays open past `1024px`; `"Show N"` stale while `pending`; collapsed accordions don't auto-expand on nav click. | Fix keyboard radio close, close on desktop media query, show updating state, sync accordion open state. |
| **P2-18** | `components/QuickAdd.tsx:36,53-80` | Desktop popover lacks `focusin` dismissal and hardcodes duplicate `id="pick-title"`. | Add `focusin` listener + `useId()`. |
| **P2-19** | `components/CheckoutView.tsx:18,121-135` | `crypto.randomUUID()` fails on non-HTTPS LAN origins; nested `.field` wrapper; deleting digit leaves old pincode status; missing `aria-required="true"`. | Safe UUID fallback, unwrap `.field`, local pincode status reset, add `aria-required`. |
| **P2-20** | `components/ProductView.tsx:41,60,79` | Free-size `pickColour` assumes identical size keys; `#size-error` unlinked via `aria-describedby`; mobile QuickAdd doesn't update PDP `size`. | Derive available free-size key, wire `aria-describedby`, sync picked size. |
| **P2-21** | `components/OrderActions.tsx:19-31` | Polls Razorpay 4×4s even on expired orders; `tries` ref never resets when `number` changes. | Gate polling to held/recently expired; reset `tries.current = 0`. |
| **P2-22** | `app/(store)/shop/page.tsx:26`, `WishlistView.tsx:49`, `ProductCard.tsx:18-19` | Skips `<h2>` (`<h1>` → `<h3>`); desktop hover exposes both front and back `<img>` alts to screen readers. | Add `sr` `<h2>` or `headingLevel`; mark hover-swap `.photo-alt` decorative. |
| **P2-23** | `styles/{base,home,list,shop}.css` | At `1024px`, `.search-desk` (~100px input) & 8-col `.menu-tiles` (~69px) compress tightly; `.full { width: 100vw }` shifts ~15px with classic scrollbars; `.order-facts dd` lacks `overflow-wrap: anywhere`; desktop banner lacks scrim for future real photos. | Use `width: 100%`, responsive breakpoints/wrapping for `1024px` nav & mega-menu, add `overflow-wrap: anywhere`, add subtle banner scrim when photos replace SVGs. |
| **P2-24** | `components/MainNav.tsx:13,52` | Hardcodes 5 of 11 fabrics and uses `.toLowerCase()` instead of `slugify()`. | Derive fabrics dynamically or import canonical list with `slugify()`. |
| **P2-25** | `lib/device-store.ts:44` vs `lib/my-order.ts:8`, `lib/use-quote.ts:28`, `components/Summary.tsx:28-38` | Order-number regex mismatch (`[2-9A-Z]` vs `[2-9A-HJKMNP-Z]`, and `U` still allowed vs `LETTERS`); stale `got.quote` when bag empties; invalid persisted coupon shows error under blank box. | Share canonical regex constant; clear `got.quote`; initialize/show invalid code in error. |
| **P2-26** | Live UX (`BagView` / `CheckoutView`) | No pincode checker on `/bag`; mobile `/bag` sticky total omits active coupon discount summary; no coupon input on `/checkout`. | Surface discount pill in mobile sticky bar and allow coupon entry/pincode check consistently. |

### P3 — Low (Polish, Minor Hardening & Hygiene)
- `lib/bag-input.ts:20`: `readUuid` regex rejects uppercase UUIDv4 (`i` flag).
- `app/actions/checkout.ts:28,44`: Require `Number.isInteger`/`Number.isFinite` on `expectedTotal`; avoid `JSON.stringify(e)` on SDK errors.
- `lib/orders.ts:21`: Add retry loop on rare `orders_number_unique` collision.
- `lib/catalogue.ts:21`: `getProducts()` mutates DB (`releaseExpired`) inside `"use cache"` — move to cron/scheduled task long-term.
- `proxy.ts:23`: `decodeURIComponent` slug; handle nested `/product/a/b`.
- `lib/pricing.ts:57`: Confirm `itemsTotal > 999` (₹999 pays ₹79) and pre-coupon free-delivery rule with owner.
- `lib/delivery.ts:13-16`: Add holidays, order cutoff time, transit Sundays; decouple from `sample-data.ts`.
- `lib/address.ts:34-35`: Tighter email check + pincode↔state validation.
- `app/api/search/route.ts:17`: Normalize synonym before `.slice(0, 4)` prefix match (`"sari"` → `"Sarees"`).
- `app/(store)/order/[number]/page.tsx:14`: Add explicit `Cache-Control: private, no-store` header.
- `app/(store)/product/[slug]/page.tsx:46,96`: Store explicit `netQuantity` (heuristic disagrees with `p09`/`p10`); avoid `key={x.date}` on reviews.
- `styles/product.css:14,47,80-85`: `.facts dd` wrapping; negative margin on `.rate`; handle 6+ gallery photos.
- `styles/base.css:53,56,116,120,197`, `styles/list.css:45,62,68`: `.logo` max-width truncation, 2-digit badge padding, hardcoded transition ms, `32px` desktop filter/footer targets (touch tablets).
- `app/icon.svg`: `currentColor` appears black on dark browser tabs.
- `components/ProductCard.tsx:28`, `Rail.tsx:21`, `Occasions.tsx:12`, `StoreProvider.tsx:34-35,45`, `WishlistView.tsx:48-49`: Minor null/empty guards, timer cleanup, discontinued-wishlist CTA.
- Missing SEO assets: `sitemap.ts`, `robots.ts`, Open Graph/Twitter cards, JSON-LD, root `app/global-error.tsx`, `/about` page, dedicated `/contact` page.
- Dead/minor test code: `sale` variable unused (`store-check.js:61`, `design-check.js:48`), empty `<defs>` & no-op `.replace` (`draw-samples.ts`), dead `.replace` (`orders-check.ts:74`), overwritten `p10` (`shop-check.js:162`), missing `"engines"` in `package.json`, no `README.md` setup guide.
- Git hygiene: add `*.pem` and `*storage-state*.json` to `.gitignore`.

---

## Database Schema Gap Matrix (Current: 6 PostgreSQL Tables)

- **Present:** `products`, `variants`, `coupons`, `orders`, `order_items`, `order_events`.
- **Missing for production fashion e-commerce:**
  - **Catalog / Variants:** `sku` (unique), `barcode`/`ean`, variant-level `price`/`mrp`/`weight_grams`, `product_images` (colour-mapped, alt text), `categories`/`fabrics`/`colours`/`sizes`/`occasions`, `description`/`care`/`size_charts`/`complete_the_look`.
  - **Inventory & Fulfillment:** `stock_movements` ledger, separate `on_hand` vs `reserved`, `shipments` + `shipment_events` (AWB, courier, RTO, freight), `pincodes`/`shipping_zones`, `returns`/`return_items`/`exchanges`.
  - **Payments & Reconciliation:** `payments` (1:N), `refunds` (partial/full, pending/processed/failed, COD UPI refunds), `webhook_events` (event-ID dedup + payload audit).
  - **GST / Financial Reporting:** `hsn_code`, `gst_rate`, `taxable_value`, `cgst`/`sgst`/`igst`, `gstin`, `place_of_supply`, pro-rata `line_discount`, `invoices`/credit notes, variant/order-item `cost_price` (COGS), `expenses` (ads, packaging, gateway fees, shipping, RTO).
  - **Customers / Admin / Comms:** `customers`, `sessions`/`otp_codes`, `customer_addresses`, server `carts`/`wishlists`, `coupon_redemptions`, `reviews`/`review_photos` (verified delivered orders), `banners`/`collections`/`store_settings`, `staff_users`/`roles`/`permissions`/`audit_logs`, `notifications` outbox.

### PostgreSQL → MySQL 8 Migration Impact (If Required)
Moving away from PostgreSQL would require rewriting: `pg_advisory_xact_lock`/`hashtext` (`GET_LOCK` is session-scoped), `text[]` arrays (`occasions`), partial index `orders_held`, `.returning()` clauses, `timestamptz`, `uuid`/`gen_random_uuid()`, unbounded `text` PKs/uniques (`VARCHAR(N)`), `::int` casts, `boolean`/`serial`, collation rules (`utf8mb4_bin` vs `utf8mb4_0900_ai_ci` for `CHECK (code = upper(code))`), non-transactional DDL, and the Drizzle driver (`drizzle-orm/mysql2`).

---

## Claude Implementation Review

### What Claude Built Well (Preserve)
1. Single server-authoritative pricing engine (`lib/pricing.ts`) with `expectedTotal` staleness guard.
2. Strong overselling defense-in-depth (`variants_stock >= 0` & `orders_total` CHECKs, ordered `FOR UPDATE`, `SKIP LOCKED`, `attempt` idempotency, atomic `razorpay_order_id IS NULL` claim).
3. Thoughtful private guest order-access token (256-bit random, SHA-256 `keyHash`, path-scoped `HttpOnly`/`SameSite=Lax` cookie, `referrer: "no-referrer"`, uniform error message).
4. Honest streaming HTTP 404s via `proxy.ts` rewrite before streaming commits.
5. Tight CSP, zero inline hex/shadow drift (`tokens.css` strictly enforced), strong WCAG AA contrast, and thoughtful accessibility (`dialog`, combobox, live toast, focus moves, reduced motion).
6. Clean historical snapshots on `order_items` and `products.active` soft-disable.
7. Strong starter test suites (`orders-check.ts` passed 56/56 against real PostgreSQL 16).

### Issues Requiring Fixes / Correction Handoff to Claude
- **Branch/CI hygiene:** Merge `ccr-52ab18d8-12ggc3` → `main` via PR; fix `typecheck` (`next typegen && tsc --noEmit`); resolve `eslint@10` peer conflicts; add `playwright` + GitHub Actions CI + `CLAUDE.md`.
- **Payment/Order correctness:** Fix **P0-1**, **P1-1**, **P1-2**, **P1-3**, **P1-4**, **P1-5**, **P1-6**, **P1-7**, and **P2-1**–**P2-9**.
- **UI/UX bugs:** Fix **P1-9**–**P1-14** and **P2-15**–**P2-25** (especially `"Any price"` under Discount, `useStickyColumn`, `Photo` `alt` override, checkout submit disabling, `BackLink` history, `MainNav` fabrics).
- **Test fidelity:** Fix `fake-razorpay.js` & `shop-check.js` (**P2-14**) so tests catch real Razorpay races and never leave mutated DB rows behind.

### Changes Requiring Owner Discussion
1. **Tech stack lock:** Confirm **Next.js 16 + PostgreSQL** (actual) vs. **Vite + Express + MySQL 8** (prompt).
2. **Guest-only vs. Account launch:** Confirm whether Phase 3 requires customer login/OTP order history before launch.
3. **Business rules & statutory details:** Confirm `freeDeliveryOver` (`>` vs `>=` ₹999, pre- vs post-coupon), `deliveryFee`, `returnDays`, `codLimit`, GST slabs/HSN, and provide all `[bracketed]` legal/contact details.
4. **Media storage:** Confirm Cloudinary / S3 / Vercel Blob for real garment photography replacing the 367 generated SVGs.

---

## Five Most Important Next Priorities

1. **Lock repository & stack decisions + fix CI baseline:** Open a PR merging `ccr-52ab18d8-12ggc3` → `main` (or agree on target branch), confirm Next.js 16 + PostgreSQL, add `CLAUDE.md`, fix `typecheck` (`next typegen && tsc --noEmit`), pin ESLint compatibility, add `playwright` to `devDependencies`, and add a GitHub Actions workflow running `typecheck`, `lint`, `build`, and `orders-check.ts`.
2. **Fix P0/P1 payment, refund, concurrency & seeding bugs:** Add `payments`/`refunds`/`webhook_events` tables; validate before `capture()`; handle duplicates, `refund_pending`/`refund.failed`, `payment.created_at`, and COD-switched late payments; fix `releaseExpired()` global lock ordering; fix zero-total online orders; gate sample seeding off `vercel-build`.
3. **Harden abuse protection & database integrity:** Fix `x-forwarded-for`/fail-open `connectionId()`, add `CONNECTION_HMAC_SECRET`, rate-limit & cap `/api/razorpay` / `proxy.ts` / Server Actions, fix hex validation & `RAZORPAY_FAKE_URL` gating, add missing DB CHECK/UNIQUE constraints, switch financial FKs to `ON DELETE RESTRICT`, and update `fake-razorpay.js`/`shop-check.js`.
4. **Fix verified frontend/UI/UX defects:** Fix Discount `"Any price"` copy, `useStickyColumn`, `Photo` `alt`, checkout submit button disabling, `BackLink` history, `MainNav` fabric list, `PincodeCheck`/`SearchForm` races, `FilterableList` mobile keyboard/resize handling, `QuickAdd` popover IDs, and `1024px`/scrollbar CSS tweaks.
5. **Build launch-blocking retail domains:** Admin dashboard (catalog, SKU/variants, real photo upload to Cloudinary/S3, inventory ledger, order fulfillment, refund queue, coupons), GST/HSN invoicing + COGS/expense/profit reporting, returns/exchanges + shipment tracking, customer auth/OTP order lookup, and replacement of all `[bracketed]` Indian legal/business placeholders (plus lifting `noindex`).
