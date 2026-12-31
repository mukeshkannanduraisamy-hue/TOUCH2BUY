# Test report

31 December 2026, on the finished code, built for production. Chromium only.

## Results

| Set | Checks | Failed | What it covers |
|---|---|---|---|
| layout | 506 | 0 | Home, categories, list, product, bag, wishlist and checkout at 320, 390, 768, 1024, 1440 and 1920: fits, one main heading, touch size, one bottom bar, contrast, names for controls, red only on sale prices |
| layout2 | 758 | 0 | The same for tracking, outfit, account, help and policy pages |
| home | 158 | 0 | Banner, categories, best sellers, shop the photo, at eleven widths from 360 to 1920 |
| list | 45 | 0 | Filters, sort, search, Back |
| product | 31 | 0 | Colours, sizes, delivery, bag |
| play, play2 | 68 | 0 | Quick add, zoom, outfit, size finder, wishlist |
| states | 15 | 0 | Loading, empty, errors, broken saved data |
| shop: bag, cash, online | 128 | 0 | Buying, stock, coupons, limits, payment problems, paying twice, cancelling an unpaid order |
| account | 44 | 0 | Sign-in, addresses, orders, cancel, returns |
| orders (no browser) | 79 | 0 | Two people buying the last piece, late payments, many orders ending while others buy |
| payments (no browser) | 19 | 0 | Money taken once, money sent back once, refunds the bank turns down, a server that stops halfway |
| empty shop | 144 | 0 | From no products at all to the first order, at 390 and 1440 |
| office: orders | 43 | 0 | Who may enter, orders, returns, refunds |
| office: goods | 34 | 0 | Products, photos, stock |
| office: money | 608 | 0 | Reports against the database, files, every office page at seven widths |
| office: phone | 19 | 0 | A day's work with a finger, at 390 and 768 |
| **Total** | **2,699** | **0** | |

Also clean: type check, lint, and `npm audit` for what the shop runs on.

**On the live site**, the browsing sets (layout to states in the table) ran again on 31 December: 1,578 checks, none failed. In the first seconds after the new version went up, one picture and one new page answered "not found". They were there on the next try, and the whole set was run again.

**Office changes reaching the shop.** Under full load, an edited product can keep its old page for a moment after the office says "Saved". With all processors kept busy it happened in 1 of 50 changes, and the page was right again within a second. The office now waits longer when the shop is busy: afterwards it happened in none of 54. If it ever does, the page corrects itself within three seconds.

## Speed

Measured in Chromium slowed down to a cheap phone on a slow connection. Lighthouse itself was not run.

| Page | Main picture appears | Page blocked | Things jumping |
|---|---|---|---|
| Home | 1.05 s | 100 to 165 ms | 0 |
| Product list | 1.5 s | 100 to 165 ms | 0 |
| Product | 1.05 s | 100 to 165 ms | 0 |

These are with drawings. Real photos are heavier, so measure again once they are in.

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

These three need their own empty database each. The top of the file says how to start them:

```
node tests/orders-check.ts
node tests/payments-check.ts
node tests/empty-check.js http://localhost:3000
```

Use an empty test database, never a real store's. Start the store for `run.js` with `SAMPLE_PRODUCTS=yes`. Without `TEST_DATABASE_URL`, only browsing is tested. The top of each file in `tests/` says what it needs.
