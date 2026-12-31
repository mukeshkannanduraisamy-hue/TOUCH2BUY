# Test report

31 December 2026, on the finished code, built for production. Chromium only.

## Results

| Set | Checks | Failed | What it covers |
|---|---|---|---|
| layout | 506 | 0 | Home, categories, list, product, bag, wishlist and checkout at 320, 390, 768, 1024, 1440 and 1920: fits, one main heading, touch size, one bottom bar, contrast, names for controls, red only on sale prices |
| layout2 | 758 | 0 | The same for tracking, outfit, account, help and policy pages |
| home | 168 | 0 | Banner, categories, best sellers, shop the photo, at eleven widths from 360 to 1920 |
| list | 46 | 0 | Filters, sort, search, Back |
| departments | 66 | 0 | Women, Men, Kids and Accessories: menus, lists, filters, search words, sizes, size guides, into the bag, at 1440 and 390 |
| product | 32 | 0 | Colours, sizes, delivery, bag |
| play, play2 | 67 | 0 | Quick add, zoom, outfit, size finder, wishlist |
| states | 15 | 0 | Loading, empty, errors, broken saved data |
| loader | 30 | 0 | The loading screen at seven widths: shown once, fades, moves nothing, a tap ends it and presses nothing below, slow pictures, less motion, no scripts, a missing page, the office. The logo is drawn |
| shop: bag, cash, online | 128 | 0 | Buying, stock, coupons, limits, payment problems, paying twice, cancelling an unpaid order |
| account | 44 | 0 | Sign-in, addresses, orders, cancel, returns |
| orders (no browser) | 84 | 0 | Two people buying the last piece, late payments, many orders ending while others buy, GST rates, sizes the office may save |
| team (no browser) | 72 | 0 | Who may do what, coupons, reviews that change while they are read, GST by HSN code against the report |
| payments (no browser) | 19 | 0 | Money taken once, money sent back once, refunds the bank turns down, a server that stops halfway |
| empty shop | 164 | 0 | From no products at all to the first order, and every office page with nothing in it, at 390 and 1440 |
| office: orders | 46 | 0 | Who may enter, orders, returns, refunds |
| office: goods | 34 | 0 | Products, photos, stock |
| office: money | 777 | 0 | Reports against the database, files, every office page at seven widths |
| office: phone | 19 | 0 | A day's work with a finger, at 390 and 768 |
| office: team | 65 | 0 | Someone with one permission: menu, closed pages, files, the owner's actions sent by hand. Coupons in the bag. A review from the order page to the shop |
| **Total** | **3,140** | **0** | |

The browsing tests and the office's products test can disturb each other when they run at the same moment, because one adds a product while the other counts them. That happened once in the last run (3 checks). Alone, both pass.

Also clean: type check, lint, and `npm audit` for what the shop runs on.

**On the live site**, the browsing sets (layout to states in the table) ran again on 31 December, on version `bcd2071`: 1,688 checks, none failed. The office is closed there, and its files refuse to open.

**Office changes reaching the shop.** Under full load, an edited product can keep its old page for a moment after the office says "Saved". With all processors kept busy it happened in 1 of 50 changes, and the page was right again within a second. The office now waits longer when the shop is busy: afterwards it happened in none of 54. If it ever does, the page corrects itself within three seconds.

## Speed

Measured in Chromium slowed down to a cheap phone on a slow connection. Lighthouse itself was not run.

| Page | Main picture appears | Page blocked | Things jumping |
|---|---|---|---|
| Home | 1.6 s | 128 ms | 0 |
| Product list | 1.3 to 1.4 s | 105 to 200 ms | 0 |
| Product | 1.8 s | 128 ms | 0 |

These are with the pictures, the logo and the loading screen in the page. The first page of a visit is covered by the loading screen until about 2.7 s on this slow phone, and about 2 s on a computer. A tap ends it sooner.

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
