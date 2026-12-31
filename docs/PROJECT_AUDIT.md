# Project audit

31 December 2026, version `be52579`, before the premium redesign. Measured in Chromium on a production build with a local PostgreSQL database.

## How it was checked

Ten pages (home, list, product, bag, checkout, wishlist, account, categories, outfit, office sign-in) at 360, 375, 390, 430, 768, 1024, 1280 and 1440 pixels: 80 visits.

| Check | Result |
|---|---|
| Sideways scrolling | None |
| Broken pictures | None |
| Errors in the browser console, failed requests | None |
| One `h1` on each page | Yes |
| Layout shift | 0 on every page |
| Home page, largest picture shown (this machine, no network delay) | 0.24 s desktop, 0.66 s phone |
| Script for a page | 167 to 188 KB compressed |
| Git | Clean, on `ccr-52ab18d8-12ggc3`. `main` holds only the first commit. Gemini's branch is separate and untouched |

## What works and is kept

Catalogue, filters, search, product page with colour, size and stock, bag, checkout, Razorpay, Cash on Delivery, orders, returns, accounts, reviews, coupons, the office with rights for each person, GST reports. 3,140 automatic checks passed on this version. See TEST_REPORT.md.

## What is missing or weak against the brief

| # | Finding | Where | Weight |
|---|---|---|---|
| 1 | The intro logo ends in a plain fade. Nothing links it to the page | `brand/loader` | High |
| 2 | The first screen is one flat picture. No depth, no headline movement, nothing that belongs only to this shop | `app/(tabs)/page.tsx` | High |
| 3 | Product cards change picture and colour, but have no zoom, depth, quick view, heart movement or answer when something goes into the bag | `components/ProductCard.tsx` | High |
| 4 | On a touch screen the second picture of a card cannot be seen | `components/ProductCard.tsx` | High |
| 5 | No navigation drawer on phones. Categories is a page in the bottom bar | `components/Header.tsx` | Medium |
| 6 | No trending products, no collections side by side, no story about the cloth | Home page | Medium |
| 7 | Moving from a card to its page is a hard cut | Card and product page | Medium |
| 8 | A shop with its own products opens with a bare heading: the banner only knows the samples | Home page | Medium |
| 9 | No place for a 3D model or a product video | Product page | Low: there are no such files yet |
| 10 | The design rules are in people's heads and in `tokens.css`, not in a document | `docs` | Low |

## Outside the code

- The live site has no database, email or payment keys, so checkout, accounts and the office are closed there.
- 27 of 45 sample pieces show drawings, not pictures. No product has real photos yet.
- Not tried: Safari, Firefox, real phones, real payments and real emails.
