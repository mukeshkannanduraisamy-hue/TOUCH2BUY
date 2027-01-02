# Test report

2 January 2027, product cards in 3D on top of the real photographs, built for production. Chromium only. This version was live for a short time on 2 January 2027. The one that is live now has its own part below.

## Results

| Set | Checks | Failed | What it covers |
|---|---|---|---|
| search | 54 | 0 | What search engines and apps that share links are told, the map, the lighter pictures. Half of it with the shop closed to search engines, half with it open |
| layout, layout3 | 844 | 0 | Home, list, product, bag, wishlist and checkout at 320, 360, 375, 390, 430, 768, 1024, 1280, 1440 and 1920: fits, one main heading, touch size, one bottom bar, contrast, names for controls, red only on sale prices |
| layout2, layout4 | 1,404 | 0 | The same for tracking, outfit, categories, account, help, About and policy pages |
| reads | 82 | 0 | Nothing lies over a link or button, at four sizes. Every word on each of the six photos of the first screen measured against what is really under it, at eight sizes |
| home | 189 | 0 | Order of the sections, categories, saree strips, best sellers, shop the photo, at eleven widths from 360 to 1920. Every section is there without scripts |
| hero | 64 | 0 | The six photos at thirteen sizes: words and buttons inside the screen, nothing over them, the photo fills it. Counted lines, changing by itself, stop, swipe, less motion, no scripts |
| cards | 56 | 0 | The box: angle, depth, side in the colour of the garment, turning to the mouse, pictures turning like a cube, standing flat when it is opened. Heart, quick view, flight to the bag, photo into the product page. By touch at 360, 390 and 768: swipe, leaning with the page, size of the buttons. Less motion: flat |
| menu | 78 | 0 | The phone menu at four widths: every link, keyboard, focus. The cloth section |
| loader | 31 | 0 | The loading screen at seven widths, the logo landing in the header, leaving early and only once |
| extras | 35 | 0 | The strip and its pause button, the two buttons, the moving cloth: drawn, at rest, touched, after Back, without WebGL, with less motion. Offers |
| finds | 19 | 0 | Past searches, related pieces, product code, picks, About |
| list | 46 | 0 | Filters, sort, search, Back |
| departments | 70 | 0 | Women, Men, Kids, Footwear and Accessories: menus, lists, filters, search words, sizes, size guides, into the bag, at 1440 and 390 |
| product | 33 | 0 | Colours, sizes, delivery, bag |
| play, play2 | 67 | 0 | Quick add, zoom, outfit, size finder, wishlist |
| states | 15 | 0 | Loading, empty, errors, broken saved data |
| shop: bag, cash, online | 137 | 0 | Buying, stock, coupons, limits, payment problems, paying twice, cancelling an unpaid order, the pincode check in the bag, a coupon on the payment step. Trending against the orders in the database |
| account | 44 | 0 | Sign-in, addresses, orders, cancel, returns |
| wishlist | 14 | 0 | Two devices, no connection, signing out, a session ended elsewhere, the next person on the same device |
| orders (no browser) | 86 | 0 | Two people buying the last piece, late payments, many orders ending while others buy, GST rates, sizes the office may save, what counts as trending |
| team (no browser) | 84 | 0 | Who may do what, coupons, reviews that change while they are read, GST by HSN code against the report, the customer list, the wishlist of an account |
| payments (no browser) | 19 | 0 | Money taken once, money sent back once, refunds the bank turns down, a server that stops halfway |
| empty shop | 189 | 0 | From no products at all to the first order and the first own photo, and every office page with nothing in it |
| office: orders | 48 | 0 | Who may enter, orders, returns, refunds |
| office: customers, settings | 20 | 0 | Counts against the database, search, who may see them, no key on the page |
| office: goods | 34 | 0 | Products, photos, stock |
| office: money | 777 | 0 | Reports against the database, files, every office page at seven widths, with the longest words and a large total on phones |
| office: phone | 19 | 0 | A day's work with a finger, at 390 and 768 |
| office: team | 68 | 0 | Someone with one permission: menu, closed pages, files, the owner's actions sent by hand. Coupons in the bag. A review from the order page to the shop |
| **Total** | **4,626** | **0** | |

Every set with a browser ran on one and the same version, after the last change to the code of the shop. The three without a browser ran before the last change to the cards, which they do not use. Two things to know about that run:

- "office: orders" failed once in it: a piece came back to the stock while another test, at the same moment, cancelled an order for the same size. The shop's own record of the stock shows both steps, and both are right. The check looks at its own step now, and passes.
- The set `home` also checks that every file in `public/images` is listed in `IMAGE_LIBRARY.md` and is used, and that no photo stands for two products or two colours.

## Found in the 3D cards, and repaired

| What | How it was found |
|---|---|
| The photo twisted on its way from a turned card into the product page | Looking at single pictures of the movement. The tests had passed. There is one for it now |
| A strip of the second picture showed through at the right edge | Looking at it |
| The buttons covered the first line of the name when the box leaned | Looking at it |
| The home page was blocked 0.15 s longer on a slow phone | Both versions measured in turns. The swipe is prepared only when a finger comes down. After that 0.35 s, against 0.38 s without 3D, which is the same within the spread |

Scrolling and pointing run at 60 pictures a second with and without 3D, on a computer without a graphics chip. At a processor four times slower, scrolling the list keeps it 28% busy instead of 17%. Both were measured before the swipe was made lighter, and not again after it.

## Found with the photographs, and repaired

| What | How it was found |
|---|---|
| **On phones, Apply for a coupon on the payment step also sent the order, at the old price.** The new coupon field from pull request #3 was inside the order form | Placing an order that a coupon pays for completely. There is a test for it now |
| The new pincode check in the bag went by the first piece. It said Cash on Delivery is possible for a bag above the limit | Reading the code, then a test |
| After a reload of the payment step, Change had to be tapped twice | Reading the code, then a test |
| White words on bright photos had a contrast of 2.1 to 2.9 | Measured on every photo. The shade under them is deeper now |
| Two buttons of the first screen went past the edge at 320 and 360 px | Test |
| The names of the photos were less than 44 px wide for a finger at 375 px | Test |
| The name of the open saree was wider than its strip at 1024 px | Test |
| The outfit page began with a piece that is no longer there | Looking at it |

An order of ₹0 in a shop without payment keys was placed by hand in a local shop: it is saved as paid, with nothing to collect.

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
| An office page reported a difference between server and browser (React error 418), four times | Not explained. It happened only on an overloaded computer, React repairs it at once, and about 1,600 opens made to provoke it did not show it again. No page for shoppers was affected |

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

**The repair of the first screen**, version `6b9a940`. **It is live now**, since 2 January 2027, release `dpl_8DyattSDYXcFCG1E9YDGTCFAh1wa`.

- The new check fails at five of seven screen sizes on the version before, and passes at all seven now. The smallest gap between a letter and the saree is 14 px with the mouse at rest.
- On the live site all browsing sets and the search set ran: 3,004 checks, all pass. No errors in Vercel's record. Checkout, account and office say that they are not open yet.
- Locally all browser sets ran, with buying, accounts and the office: 4,158 checks, all pass. Three sets failed once while others ran beside them, and passed alone: the messages in the strip (this set is meant to run alone), one search suggestion (the test waits only 450 ms; the suggestion was right in 12 of 12 tries on a processor six times slower), and the count of the categories (the products test adds a product at that time).
- The readability check on the first screen now hides the words without their colour change. That change was the likely reason for the four failures noted below.
- Not repeated, because only the style of the first screen changed: the checks of the program parts, the empty shop and the speed.

**The earlier look with photographs in place of its 27 drawings**, version `42f4bf8`. It was live for a part of 2 January 2027, release `dpl_2bG2KX9kir2dibUa38BFEjPuzNEC`. All sets ran on it locally: 4,545 checks, all pass. Two things failed once and passed when repeated:

- An office page reported React error 418 once, as written above. The same set alone: 777 of 777.
- "A photo is added in the office" in the empty shop: the test chose the file before the page listened. Measured in 16 loads, the field was not ready at once in 10 of them, and ready within 0.3 s in all. No person is that fast. The test waits for it now, also on this branch (189 checks, 0 failed).

Checks that named a drawing or a colour that is gone name the new ones. "Every colour has at least three pictures" became "every colour has its own picture, and none is a drawing", because some photos exist in one or two views only. Two checks are new: every photo is in the list of sources, and every photo is used. Speed on a slow phone, the middle of three runs on this computer: the main picture is there after 1.3 s on the home page, 1.5 s on a list and 1.2 s on a product.

On the live site all browsing sets and the search set ran: 2,990 checks. All pass, after this:

- Four checks of the words on the first screen failed in the joint run right after the release, and passed when the set ran alone. The code of the first screen is the same as before, and pictures of it in both colours at three widths read well. The likely reason is the test's own computer, which draws the silk for several browsers at once: a colour was still changing when it was measured. This was not proven.
- **Found by looking, not by a test:** with the maroon saree, the first letters of the name and the price lie on the dark saree at 1024 to 1440 pixels wide. The check looks at a whole line, so a few letters do not make it fail. It is older than this version, and repaired in `6b9a940`.

Speed there on a slow phone, the middle of three runs: the main picture is there after 1.4 s on the home page, 1.6 s on the list and 1.3 s on a product. Vercel's record showed no errors. Checkout, account and office say that they are not open yet. No page asked for a drawing.

**What was live before that**, on 2 January 2027: version `ac560ca`, release `dpl_229aoUb4FFHRn1QJqBHS4dq34sBv`, the look before the photographs with the 3D cards. All sets ran on it locally: 4,544 checks. On the live site all browsing sets and the search set ran: 2,991 checks. All pass, after this:

- Three checks failed once each while several sets ran at the same moment. "Ticked: back on sale": another test had cancelled an order for the same size half a second before. The record of the stock shows both steps, and both are right. "The picture flies to the bag": only a picture that has arrived can fly, and it had not. The piece was in the bag all the same. Both checks are precise now. "The photo of the card travels to its page": alone it did in 3 of 3 runs of the set and in 8 of 8 tries. When it does not, the product page simply opens.
- The line under the menu word was late once on the live site, as in the version before. With the test that waits for it, which is newer than this version, it passed twice.
- Its speed there on a slow phone, the middle of five runs: the main picture is there after 1.5 s on the home page, 1.9 s on the list and 1.3 s on a product. Checkout, account and office are closed. Vercel's record showed no errors.

**The photographs with the 3D cards on the live site**, 2 January 2027: version `66997ed`, release `dpl_9TSPzS2Pp6K9SXyQHnT4RG6y66Eu`. All browsing sets and the search set ran there: 3,056 checks, 0 failed. Vercel's record showed no errors. Checkout, account and office say that they are not open yet, and nothing can be paid or ordered. Its speed there on a slow phone, the middle of five runs: the main picture is there after 1.8 s on the home page, 1.9 s on the list and 1.7 s on a product. The page is blocked for 0.37, 0.16 and 0.21 s. That is no slower than the photographs without 3D.

**The photographs without the 3D cards**, live for a short time on 1 January 2027 (`3ed07a7`, release `dpl_3Kfy843JzYFmAr3LSAoedcVpCaNb`) was tested there. All browsing sets and the search set ran there: 3,040 checks, 0 failed. All 238 photos were there, and Vercel's record showed no errors. Checkout, account and office said that they are not open yet, and nothing could be paid or ordered. The version before the photographs is `6312d6a`, release `dpl_HPgRTRD7Mb4t8mgnaoorUZBmpTKN`. Vercel can switch back to either of the two without building it again. After a switch back, a new release does not take over the web address by itself: it has to be promoted.

Its speed there on a slow phone, three runs: the main picture is there after 1.8 to 1.9 s on the home page (1.3 s in the version before), 1.8 to 2.0 s on lists and 1.7 s on a product (1.3 s before). Nothing jumps. The page is blocked for 0.4 to 0.5 s on the home page and 0.2 to 0.3 s elsewhere. That is more than the local numbers above. The blocking of the version before was not noted for the live site, so this cannot be compared.

In the version before, one check failed there three times: the line under the menu word was late. The page stood still for about 1.5 s, but only in the test's own browser, straight after the tests that take its graphics away on purpose. A fresh browser with the same steps never stood still on the live site. The test now waits for the line for up to 4 s.

The photo that glides from a card into the product page was measured on the version before (`6dcf1b1`): clicked a moment after the page opened, it glided in 7 of 8 tries. Clicked at once, before the page's scripts are ready, it never does, and the product page opens as usual.

**Office changes reaching the shop.** Under full load, an edited product can keep its old page for a moment after the office says "Saved". With all processors kept busy it happened in 1 of 50 changes, and the page was right again within a second. The office now waits longer when the shop is busy: afterwards it happened in none of 54. If it ever does, the page corrects itself within three seconds.

## Speed

Measured in Chromium slowed down to a cheap phone on a slow connection. Lighthouse itself was not run.

| Page | Main picture appears | Before the photos | Page blocked | Before | Things jumping |
|---|---|---|---|---|---|
| Home | 1.9 to 2.3 s | 1.2 s | 0.2 s | 0.2 to 0.3 s | 0 |
| Product list | 1.5 s | 1.5 s | 0.1 s | 0.1 s | 0 |
| Sarees | 1.7 s | 1.5 s | 0.1 s | 0.1 s | 0 |
| Product | 1.6 s | 1.2 s | 0.1 s | 0.1 s | 0 |

- **The home page shows its first picture 0.7 to 1.1 s later than before.** A photo fills the screen now, where the saree was a small cut-out on a pattern. The photo is 54 KB and is asked for before anything else. It shares the slow connection with the page's own scripts and typefaces. Google calls up to 2.5 s good.
- What the home page downloads at first: pictures 313 KB (184 before), scripts 211 KB, typefaces 75 KB, the page 40 KB, styles 24 KB.
- The numbers move by about 0.1 s from one run to the next. How smoothly the moving cloth runs on a real phone is not measured.

## Not tested

- Safari, Firefox, and real phones. The moving cloth above all should be tried on one.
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
