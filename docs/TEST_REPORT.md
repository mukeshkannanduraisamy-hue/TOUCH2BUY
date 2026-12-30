# Test report

31 December 2026, on the finished code, built for production. Chromium only.

## Results

| Set | Checks | Failed | What it covers |
|---|---|---|---|
| layout | 506 | 0 | Home, categories, list, product, bag, wishlist and checkout at 320, 390, 768, 1024, 1440 and 1920: fits, one main heading, touch size, one bottom bar, contrast, names for controls, red only on sale prices |
| layout2 | 758 | 0 | The same for tracking, outfit, account, help and policy pages |
| home | 158 | 0 | Banner, categories, best sellers, shop the photo, at eleven widths from 360 to 1920 |
| list | 43 | 0 | Filters, sort, search |
| product | 30 | 0 | Colours, sizes, delivery, bag |
| play, play2 | 68 | 0 | Quick add, zoom, outfit, size finder, wishlist |
| states | 15 | 0 | Loading, empty, errors, broken saved data |
| shop: bag, cash, online | 116 | 0 | Buying, stock, coupons, limits, payment problems |
| account | 44 | 0 | Sign-in, addresses, orders, cancel, returns |
| orders (no browser) | 56 | 0 | Two people buying the last piece, late payments, refunds |
| office: orders | 43 | 0 | Who may enter, orders, returns, refunds |
| office: goods | 34 | 0 | Products, photos, stock |
| office: money | 608 | 0 | Reports against the database, files, every office page at seven widths |
| office: phone | 19 | 0 | A day's work with a finger, at 390 and 768 |
| **Total** | **2,498** | **0** | |

Also clean: type check, lint, and `npm audit` for what the shop runs on.

**On the live site**, the browsing sets (layout to states in the table) ran again on 31 December: 1,578 checks, none failed. In the first seconds after the new version went up, one picture and one new page answered "not found". They were there on the next try, and the whole set was run again.

**Office changes reaching the shop.** Under load, an edited product sometimes kept its old page for a few seconds. That is fixed: the office now says "Saved" only when the shop has the change. Afterwards, 76 quick changes in a row, with other people browsing and editing, left no old page.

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

Use an empty test database, never a real store's. Without `TEST_DATABASE_URL`, only browsing is tested. The top of each file in `tests/` says what it needs.
