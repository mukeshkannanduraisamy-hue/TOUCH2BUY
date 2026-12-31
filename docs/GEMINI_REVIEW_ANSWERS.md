# Answers to Gemini's audit

Gemini's report is `docs/GEMINI_AUDIT_REPORT.md` on the branch `gemini/brand-assets-and-audit`. It was written about version `b6dbf9f` of 30 December. Each point was checked again on 31 December against the code as it is now. The report itself was not changed.

**Fixed**: it was right, and is now repaired and tested. **Done before**: right when it was written, solved since then. **Not changed**: looked at, with the reason. **Owner**: needs a decision or details from you.

## Payments, orders and safety

| Point | Answer | What happens now |
|---|---|---|
| P0-1 Money taken before it is checked | Fixed | Money set aside by the bank is taken only if the amount, currency, time and order are right. A second payment for the same order is sent back in full, with a note on the order |
| P0-2 Business details and policy texts in [brackets] | Owner | Your registered name, address, GSTIN and grievance officer are needed before opening |
| P0-3 No accounts, office, returns, GST | Done before | Built on 30 December, after the version Gemini read |
| P1-1 Refunds counted as finished too early | Fixed | If the bank turns a refund down later, the order or return goes back on the office's list with a note. Not changed: a separate table of refunds, since the order holds the same facts |
| P1-2 Paid online after changing to cash | Fixed | Before packing, the order becomes paid. After packing, the online money goes back and the cash stays due. The time of payment is the one Razorpay gives |
| P1-3 Orders ending together could block each other | Fixed | Proven both ways: with the old order of locking the new test fails with deadlocks, with the new one it passes and every piece is accounted for |
| P1-4 Limits could be avoided | Done before | On Vercel the address comes from Vercel itself. An empty secret is refused |
| P1-5 A coupon that covers everything | Fixed | The order is placed at once with nothing to pay |
| P1-6 Samples put into a new database by themselves | Fixed | Only with `SAMPLE_PRODUCTS=yes` |
| P1-7 No limits on what may be sent | Fixed | Razorpay's messages are limited to 256 KB, saved lists are cut before they are read, and asking about a payment is limited. Not changed: a queue in `proxy.ts` |
| P2-1, P2-2 Signatures and the stand-in | Fixed | Only exactly 64 characters count. The stand-in works only with a test key |
| P2-3 A separate secret for limits | Not changed | Changing the key only restarts one day of counting |
| P2-4 The same order sent twice with other details | Fixed | The shopper is told that the first one went through, with a link to it |
| P2-5 Old stock shown after a failed payment | Fixed | |
| P2-6 Broken messages from Razorpay | Fixed | Bad ones are refused, unknown ones ignored, `refund.failed` is handled. Not changed: a table of messages, since hearing one twice changes nothing |
| P2-7 Different visitors counted as one | Fixed | |
| P2-8 Payment window open after the held time | Fixed | |
| P2-9 Page and Razorpay taking the money together | Fixed | The stand-in now refuses it as the real one does |
| P2-10 Rules inside the database | Fixed | New rules for coupons, prices and repeated pieces. An order with pieces cannot be deleted |
| P2-11 Stricter script rules | Not changed | It would mean building every page for every visitor, which makes the shop slower. No text from shoppers is ever run |
| P2-12 Search inside the database | Not changed | 32 products are read in one go and kept. Look again above about 1,000. The small ranking bug in the same point is fixed |
| P2-13 Slow database questions | Fixed | They stop after 20 seconds |

## What shoppers see

| Point | Answer |
|---|---|
| P1-9 Pressing the order button twice | Fixed |
| P1-10 The total did not stay in view on bag and checkout | Fixed |
| P1-11 “Any price” under Discount | Done before |
| P1-12, P2-22 What screen readers say about photos and headings | Fixed |
| P1-13 Closing the payment left an empty bag | Fixed: “Cancel and put it back in my bag” |
| P1-14 Back left the shop too early | Fixed |
| P1-15 Hidden from Google | Owner: stays hidden until you open |
| P2-15 to P2-21, P2-24, P2-25 Delivery date, search, filters, quick add, checkout, menu, order numbers | Fixed |
| P2-23 Small layout points | Fixed, except the search field at 1024, which was measured and fits |

## The project

| Point | Answer |
|---|---|
| P1-8 Type check on a fresh copy | Fixed |
| P2-14 Tests | Partly fixed: the stand-in is stricter, and payments and an empty shop have their own tests. Installing Playwright in the project, and running tests on GitHub, need your approval |
| Photo storage | Owner: photos are in the database now, which is enough for a start |

## Found while checking, not in the report

- The first real product in a shop without samples would have taken the number, reviews and drawings of a sample.
- An empty or very small shop showed an outfit builder with nothing in it, headings without anything below, and links to empty lists.
- Colours of a product without photos showed as a thin line in place of a dot.
- Shuffle in the outfit builder removed a piece when there was no other one.

## The logo, the loader and the demo page

Nothing of these is in the shop yet.

- **Logo**: the green “2” is clear and can be used. Its gold, ivory and spaced capital taglines are outside the approved design, so it would go in with the shop's own colours and without a tagline.
- **Loading screen**: not recommended. It covers the shop for one and a half to three seconds on a first visit, and without JavaScript it never goes away.
- **Demo page** (`TOUCH2BUY_Storefront.html`): a separate page that is not connected to stock, orders or payments. Its pictures look computer-made and the file does not say where they come from. They do not show your products, so they must not be used as product photos.
