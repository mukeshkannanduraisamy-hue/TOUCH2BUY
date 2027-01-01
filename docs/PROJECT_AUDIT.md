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
- 27 of 45 sample pieces showed drawings, not pictures. Repaired in January 2027: all samples show stock photos. No product has real photos yet.
- Not tried: Safari, Firefox, real phones, real payments and real emails.

# Second audit: after the first redesign, before the complete transformation

Version `28ec9f0`. All 4,155 checks passed on it, so this looked at what the second brief asks for and the shop did not have.

| # | Finding | Weight | Now |
|---|---|---|---|
| 1 | On a fast connection the logo finished its drawing although the page was ready | High | It hurries and leaves |
| 2 | The first screen had one way on | Medium | Two |
| 3 | The cloth section, the most special part of a fabric shop, was still pictures | High | Cloth that moves under the hand |
| 4 | No row of pieces on sale, nothing chosen for the shopper, one fixed message on top | Medium | Built, all from real data |
| 5 | Search did not remember, few related pieces, no code to name a piece by | Medium | Built |
| 6 | A signed-in shopper lost the wishlist on another phone | High | Kept in the account |
| 7 | The office had no customers and no page that says what is still to be set up | Medium | Built |
| 8 | No page about the shop | Medium | Built with facts only. The owner's own story is in [brackets] |

**Found in the new work while reviewing it, and repaired**

| Fault | How it was found |
|---|---|
| After Back, the cloth was a blank white box | Opened another page and came back |
| A wishlist stayed on a device whose session had been ended from another one | Security review of the code |
| The first large picture under the first screen was the same maroon saree again | Looking at the whole phone page |
| On tablets one category filled the whole screen | Looking at the whole tablet page |
| The first screen's button lay under the bottom bar on a small phone | Test at 375 by 667 |
| Kites covered the headline of the festival section | Looking at it, then a test at four widths |
| The loading screen could leave twice after a tap | Test |
| Seven parts of the home page were invisible without scripts, after a change to help slow phones | Test |
| From 1024 to 1280 wide the buttons of the first screen broke onto two lines | Watching the film of the page |

One older fault came up as well: on a phone the total of an order with "Refund to send" was off the screen in the office. Repaired.

# Third audit: before the new brand, 1 January 2027

Version `6dcf1b1`, the one on the live site. All 4,376 checks passed on it, so the question was not what was broken but why it did not stay in the mind.

| # | Finding | Weight | Now |
|---|---|---|---|
| 1 | Emerald, white and a thin serif: correct, and like many other shops | High | Rani, jamun and marigold, one shape of its own |
| 2 | The logo was a thin line. Gone at 16 px, and with no link to the rest of the page | High | A solid 2 made of folded cloth. Its turned corner is everywhere |
| 3 | The first screen was a saree before a flat wall. The moving cloth, the best thing in the shop, came far below | High | The silk is the first screen, and it can be touched |
| 4 | Every row on the home page had the same form | Medium | Panels that open, a row that turns, words that rise, flat colours between |
| 5 | Lists opened with a small heading on white | Medium | A band in the department's colour, with photos and links to what is near |
| 6 | On the product page the cloth was one line in a table | Medium | Its own section, as wide as the page |
| 7 | Bag, account and empty pages were bare | Medium | Large headings, soft panels, blush satin |

Kept as it was: every rule about money, stock, orders, accounts and rights, the database, and the code behind them.

**Found in the new work while reviewing it, and repaired**

| Fault | How it was found |
|---|---|
| On the home page nothing in the top strip could be pressed, "Track order" and "Help" included. The header's white ground, waiting out of sight, lay over it | Test |
| The live silk started during the introduction and stopped it for over a second | Tracing the introduction frame by frame |
| On a device without a graphics chip the home page was blocked for 1.5 s | Measuring a slow phone |
| The typefaces weighed 230 KB | Measuring a slow phone |
| White words on the lightest folds of the satin had a contrast of 3.8 | A new test that measures what is really drawn |
| The saree hid most of the last letter of the headline at 1024 and 1920 px | Measuring how much of each letter is covered |
| Text moved a little when the typefaces arrived | Slow connection |
| Struck-out prices were too faint on the sale's rani | Test |
| The main product photo was taller than the screen | Test |
| On tablets the picture of the sarees left a grey strip | Test |
| The cord of a kite touched the headline of the festival at 1280 px | Test |
| Petals crossed the logo, and could not be stopped | Looking at it, and writing down the rules for movement |
| The foot of the page said "© 2026" on the first day of 2027 | Looking at it. The year is gone |
