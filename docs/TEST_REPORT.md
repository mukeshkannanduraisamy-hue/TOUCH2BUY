# Test report

## 2 January 2027: the review of every page

Chromium only, built for production. Not on the live site yet. The tables further down are from the day before.

| What | Checks | Failed |
|---|---|---|
| The new set `review`: no [brackets], "Add to Bag" on the first screen of a laptop, the header that folds away, the outfit page, empty pages, repeated photos | 134 | 0 |
| Layout, four sets, ten widths | 2,248 | 0 |
| Home 180, first screen 44, cards 56, list 46, product 32, departments 66, menu 72, introduction 31, extras 43, finds 19, states 15, quick view 28 and 37, search 27, reading 65 | 761 | 0 |
| Bag 41, Cash on Delivery 54, online payment 42, account 44, wishlist 14 | 195 | 0 |
| Office: orders 48, people 20, goods 34, money 777, phone 19, team 68 | 966 | 0 |
| Against the database itself: orders 86, payments 19, team 84. A shop that starts with nothing: 183 | 372 | 0 |

- After the last change, the width of two boxes on the outfit page, these were run again: review, the four layout sets, quick view, finds and reading. The others ran just before it.
- The wishlist set stopped once while it ran beside the account set, which switches the emails off for a moment. The test now asks for the code a second time. The shop was not at fault.

Speed, measured like the table below, this version on the test computer and the live version over the internet. That flatters the new one a little.

| Page | Main picture appears | Live version |
|---|---|---|
| Home | 1.4 s | 1.5 s |
| Product list | 1.2 s | 2.3 s |
| Categories | 1.2 s | 2.3 s |
| Product | 1.3 s | not measured again |

Known and left: at exactly 1024 x 768 the two buttons to buy lie just under the first screen of a product with a long name.

# The new brand, 1 January 2027

1 January 2027, the new brand, on the finished code, built for production. Chromium only. This version is not on the live site yet.

## Results

| Set | Checks | Failed | What it covers |
|---|---|---|---|
| search | 27 | 0 | What search engines and apps that share links are told, the map, the lighter pictures. Also run with a shop that is open to search engines: 27 more, 0 failed |
| layout, layout3 | 844 | 0 | Home, list, product, bag, wishlist and checkout at 320, 360, 375, 390, 430, 768, 1024, 1280, 1440 and 1920: fits, one main heading, touch size, one bottom bar, contrast, names for controls, red only on sale prices |
| layout2, layout4 | 1,404 | 0 | The same for tracking, outfit, categories, account, help, About and policy pages |
| reads | 51 | 0 | Nothing lies over a link or button, at four sizes. Words on the satin measured against what is really drawn under them, in each colour, at six sizes, and on the still picture. Without a graphics chip the still picture stays. Petals and silk can be stopped and started |
| home | 174 | 0 | Order of the sections, categories, saree rail, best sellers, shop the photo, at eleven widths from 360 to 1920. Every section is there without scripts |
| hero | 44 | 0 | The first screen at twelve sizes: nothing covers the words, both buttons on one line, colours by mouse and keyboard, every colour offered can be bought, less motion, no scripts |
| cards | 40 | 0 | Lean, zoom, second picture, heart, quick view, flight to the bag, photo into the product page. The same by touch at 360, 390 and 768 |
| menu | 72 | 0 | The phone menu at four widths: every link, keyboard, focus. The cloth section |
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
| empty shop | 183 | 0 | From no products at all to the first order and the first own photo, and every office page with nothing in it |
| office: orders | 48 | 0 | Who may enter, orders, returns, refunds |
| office: customers, settings | 20 | 0 | Counts against the database, search, who may see them, no key on the page |
| office: goods | 34 | 0 | Products, photos, stock |
| office: money | 777 | 0 | Reports against the database, files, every office page at seven widths, with the longest words and a large total on phones |
| office: phone | 19 | 0 | A day's work with a finger, at 390 and 768 |
| office: team | 68 | 0 | Someone with one permission: menu, closed pages, files, the owner's actions sent by hand. Coupons in the bag. A review from the order page to the shop |
| **Total** | **4,501** | **0** | |

Every set ran on one and the same version, after the last change to the code.

Ten pages were also opened at 360, 375, 390, 430, 768, 1024, 1280 and 1440: 80 visits, none with a missing picture, an error or anything sticking out. Without scripts every section of the home page is there.

**Checks that failed on the way, and why**

| What failed | Cause |
|---|---|
| "Track order", "Help" and the messages in the top strip could not be pressed on the home page | A real fault of the new header. Repaired, and now checked on every kind of page |
| White words on the lightest folds of the satin: 3.8 instead of 4.5 | A real fault. The light folds are darker now |
| Struck-out prices on the sale's rani, the height of the product photo, a grey strip on tablets, a kite over the headline | Real faults of the new look. Repaired |
| The photo did not glide from the card to the product page, once | Four browsers at the same time on one computer. Alone it glided in 6 of 6 tries |
| One piece more came back on sale than expected, once | Another test bought the same piece at that moment |
| Three pictures "failed" in two sets | The test had left the page while a picture was being made in the new format for the first time, which takes about half a second once. The test no longer counts what the browser itself gives up |
| An office page reported a difference between server and browser (React error 418), three times | Not explained. It happened only on an overloaded computer, React repairs it at once, and about 1,600 opens made to provoke it did not show it again. No page for shoppers was affected |

**Found by looking, not by a test**

| What | Now |
|---|---|
| The introduction stood still for over a second while the live silk started behind it | The silk waits. Repaired and checked |
| The saree hid most of the last letter of the headline at 1024 and 1920 | The headline is sized from the place beside her. Checked |
| Petals crossed the logo | They start at the foot of the header |
| Petals and silk could not be stopped | A button, and checked |
| The foot of the page said "© 2026" in 2027 | The year is gone |

The office's products test adds a product while the browsing tests count them, so these two should not run at the same moment.

Also clean: type check, lint, and `npm audit` for what the shop runs on.

**On the live site** the version before this one (`6dcf1b1`) has been running since 1 January 2027. All browsing sets ran there: 2,893 checks, 2,892 passed. The one that failed is the photo that glides from a card into the product page. Clicked a moment after the page opened, it glided in 7 of 8 tries. Clicked at once, before the page's scripts are ready, it never does. The product page opened every time. Checkout, accounts and the office say that they are not open yet.

**Office changes reaching the shop.** Under full load, an edited product can keep its old page for a moment after the office says "Saved". With all processors kept busy it happened in 1 of 50 changes, and the page was right again within a second. The office now waits longer when the shop is busy: afterwards it happened in none of 54. If it ever does, the page corrects itself within three seconds.

## Speed

Measured in Chromium slowed down to a cheap phone on a slow connection. Lighthouse itself was not run.

| Page | Main picture appears | Before the new brand | Page blocked | Before | Things jumping |
|---|---|---|---|---|---|
| Home | 1.2 s | 1.0 s | 0.2 to 0.3 s | 0.3 to 0.4 s | 0 |
| Product list | 1.5 s | 1.6 to 1.7 s | 0.1 s | 0.2 to 0.3 s | 0 |
| Sarees | 1.5 s | not measured | 0.1 s | not measured | 0 |
| Product | 1.2 s | 1.8 s | 0.1 s | 0.2 s | 0 |

- **The home page shows its first picture 0.2 s later than before.** The satin covers the whole screen, where a flat colour was before.
- What the home page downloads at first: pictures 184 KB (296 before the lighter format), scripts 210 KB, typefaces 75 KB, the page 37 KB, styles 24 KB.
- The numbers move by about 0.1 s from one run to the next. The computer has no graphics chip, so this is the home page with the still satin. How smoothly the live silk runs on a real phone is not measured.

## Not tested

- Safari, Firefox, and real phones. The live silk above all should be tried on one.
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
