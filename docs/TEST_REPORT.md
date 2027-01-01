# Test report

31 December 2026, on the finished code, built for production. On the live site on 1 January 2027. Chromium only.

## Results

| Set | Checks | Failed | What it covers |
|---|---|---|---|
| layout, layout3 | 844 | 0 | Home, list, product, bag, wishlist and checkout at 320, 360, 375, 390, 430, 768, 1024, 1280, 1440 and 1920: fits, one main heading, touch size, one bottom bar, contrast, names for controls, red only on sale prices |
| layout2, layout4 | 1,404 | 0 | The same for tracking, outfit, categories, account, help, About and policy pages |
| home | 173 | 0 | Order of the sections, categories, saree rail, best sellers, shop the photo, at eleven widths from 360 to 1920. Every section is there without scripts |
| hero | 44 | 0 | The first screen at twelve sizes: nothing covers the words, both buttons on one line, colours by mouse and keyboard, every colour offered can be bought, less motion, no scripts |
| cards | 40 | 0 | Lean, zoom, second picture, heart, quick view, flight to the bag, photo into the product page. The same by touch at 360, 390 and 768 |
| menu | 69 | 0 | The phone menu at four widths: every link, keyboard, focus. The cloth section |
| loader | 31 | 0 | The loading screen at seven widths, the logo landing in the header, leaving early and only once |
| extras | 43 | 0 | The strip and its pause button, the two buttons, the moving cloth: drawn, at rest, touched, after Back, without WebGL, with less motion. Offers and kites |
| finds | 19 | 0 | Past searches, related pieces, product code, picks, About |
| list | 46 | 0 | Filters, sort, search, Back |
| departments | 66 | 0 | Women, Men, Kids and Accessories: menus, lists, filters, search words, sizes, size guides, into the bag, at 1440 and 390 |
| product | 32 | 0 | Colours, sizes, delivery, bag |
| play, play2 | 67 | 0 | Quick add, zoom, outfit, size finder, wishlist |
| states | 15 | 0 | Loading, empty, errors, broken saved data |
| shop: bag, cash, online | 130 | 0 | Buying, stock, coupons, limits, payment problems, paying twice, cancelling an unpaid order. Trending against the orders in the database |
| account | 44 | 0 | Sign-in, addresses, orders, cancel, returns |
| wishlist | 14 | 0 | Two devices, no connection, signing out, a session ended elsewhere, the next person on the same device |
| orders (no browser) | 86 | 0 | Two people buying the last piece, late payments, many orders ending while others buy, GST rates, sizes the office may save, what counts as trending |
| team (no browser) | 84 | 0 | Who may do what, coupons, reviews that change while they are read, GST by HSN code against the report, the customer list, the wishlist of an account |
| payments (no browser) | 19 | 0 | Money taken once, money sent back once, refunds the bank turns down, a server that stops halfway |
| empty shop | 182 | 0 | From no products at all to the first order and the first own photo, and every office page with nothing in it |
| office: orders | 48 | 0 | Who may enter, orders, returns, refunds |
| office: customers, settings | 20 | 0 | Counts against the database, search, who may see them, no key on the page |
| office: goods | 34 | 0 | Products, photos, stock |
| office: money | 735 | 0 | Reports against the database, files, every office page at seven widths, with the longest words and a large total on phones |
| office: phone | 19 | 0 | A day's work with a finger, at 390 and 768 |
| office: team | 68 | 0 | Someone with one permission: menu, closed pages, files, the owner's actions sent by hand. Coupons in the bag. A review from the order page to the shop |
| **Total** | **4,376** | **0** | |

The last two repairs came after the full run: the office's tables on phones, and the buttons of the first screen. After the first, every office, buying, account and empty-shop set ran again. After the second, every set that opens the home page's first screen ran again. The others ran on the version just before.

Ten pages were also opened at 360, 375, 390, 430, 768, 1024, 1280 and 1440: 80 visits, none with a missing picture, an error or anything sticking out.

**Checks that failed on the way, and why**

| What failed | Cause |
|---|---|
| Without scripts, seven parts of the home page were invisible | A real fault, made the same day while trying to save time on slow phones. Taken out, and now checked |
| On a phone the total of an order with "Refund to send" was off the screen, on the dashboard and in the list | A real fault, older than this work. It needed such an order among the newest. Repaired, and now checked with the widest possible row |
| The moving cloth did not answer a touch | Only when several tests share a computer without a graphics chip. The cloth gives up on purpose there and stands still. It is now tested by itself |
| The photo did not glide from the card to the product page in about 1 of 8 to 10 tries | Known, and only for the eye: the page then simply opens. Not repaired |
| Stock differed by one, and the number of customers too | Other tests ordered at the same moment. The stock history showed that the shop was right, to the thousandth of a second. The tests now read their own records |

**Found by looking, not by a test**

| What | Now |
|---|---|
| After Back the moving cloth was a white box | Repaired and checked |
| From 1024 to 1280 wide the two buttons of the first screen broke onto two lines | Repaired and checked |
| A tablet showed one category on the whole screen | Repaired |

The office's products test adds a product while the browsing tests count them, so these two should not run at the same moment.

Also clean: type check, lint, and `npm audit` for what the shop runs on.

**On the live site** this version (`6dcf1b1`) has been running since 1 January 2027. All browsing sets ran there: 2,893 checks, 2,892 passed. The one that failed is the photo that glides from a card into the product page. Clicked a moment after the page opened, it glided in 7 of 8 tries. Clicked at once, before the page's scripts are ready, it never does. The product page opened every time. Checkout, accounts and the office say that they are not open yet.

**Office changes reaching the shop.** Under full load, an edited product can keep its old page for a moment after the office says "Saved". With all processors kept busy it happened in 1 of 50 changes, and the page was right again within a second. The office now waits longer when the shop is busy: afterwards it happened in none of 54. If it ever does, the page corrects itself within three seconds.

## Speed

Measured in Chromium slowed down to a cheap phone on a slow connection. Lighthouse itself was not run.

| Page | Main picture appears | Before this round | Page blocked | Things jumping |
|---|---|---|---|---|
| Home | 1.0 s | 0.9 to 1.0 s | 0.3 to 0.4 s | 0 |
| Product list | 1.6 to 1.7 s | 1.3 to 1.7 s | 0.2 to 0.3 s | 0 |
| Product | 1.8 s | 1.9 s | 0.2 s | 0 |

- "Before this round" was measured on the same computer on the same day. The numbers move by about 0.1 s from one run to the next.
- The home page has two more rows and the moving cloth. On a slow phone it is blocked for about as long as before, up to 0.1 s more. The cloth is only downloaded when someone comes near it.
- The second and third picture of each card wait until the page is ready. Without that, the list took 1.8 s.
- The first page of a visit is covered by the loading screen until about 3.2 s on this slow phone. A tap ends it sooner.

## Not tested

- Safari, Firefox, and real phones.
- The real Razorpay and the real email service. Both were stand-ins.
- Buying, accounts and the office on the live site. They are closed until a database is added.
- A screen reader used by a person. Names, focus, contrast and keyboard use were checked by tests.

## How to run

```
node tests/fake-razorpay.js 4191 &
node tests/fake-email.js 4193 &
TEST_DATABASE_URL=postgres://... node tests/run.js http://localhost:3000
```

These four need their own empty database each. The top of the file says how to start them:

```
node tests/orders-check.ts
node tests/payments-check.ts
node tests/team-check.ts
node tests/empty-check.js http://localhost:3000
```

Use an empty test database, never a real store's. Start the store for `run.js` with `SAMPLE_PRODUCTS=yes`. Without `TEST_DATABASE_URL`, only browsing is tested. The top of each file in `tests/` says what it needs.
