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
| P2-12 Search inside the database | Not changed | The products are read in one go and kept. Look again above about 1,000. The small ranking bug in the same point is fixed |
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

- **Logo**: the green “2” is now in the shop's name and in the browser tab, in the shop's own colours. The gold, the ivory and the spaced capital tagline are outside the approved design and were left out.
- **Loading screen**: not used. It covers the shop for one and a half to three seconds on a first visit, and without JavaScript it never goes away. Later the owner asked for a new logo and a loading screen without these faults. Both are in `brand/` and are used in the shop.
- **Demo page** (`TOUCH2BUY_Storefront.html`): a separate page that is not connected to stock, orders or payments.

# Answers to Gemini's redesign

This is the second round: the branch `gemini/ui-ux-redesign`, version `d9d5888`, pull request 2. It was built, run and looked at on 31 December, once without a database and once with its own new one. Its branch was not changed.

**It should not be merged.** It started from the shop of 30 December (`b6dbf9f`), before accounts, the office, returns and the payment repairs. 43 files disagree with the shop as it is now, and settling them its way would undo that work. What was good in it was brought over and repaired instead.

## What it says about itself

| Claim | Checked |
|---|---|
| It builds, with no type or lint errors | True |
| No script errors, nothing sticks out sideways | True on 9 pages at 390 and 1440 |
| Its order tests pass | True, 56 of 56. They are the tests of 30 December, so they say nothing about accounts, returns, the office or the payment repairs |
| `db:reset-demo` removes only demo records | Not true. It deletes coupons by name (WELCOME10, FIRSTBUY15, FASHION20, FESTIVE25). A shop's own WELCOME10, with 212 uses, was deleted in the check |

## What goes wrong when it is used

| Found | Why | In this shop |
|---|---|---|
| With a database, every photo disappears | The database has no place for its photos, brands or descriptions | Photos come from the product's number, or from the office. They show with and without a database |
| With a database, Men and Kids are empty | The department was never saved | A category belongs to one department, so nothing extra has to be saved |
| All colour dots are blank | It asks for colours by names that do not exist | Dots work, and are tested |
| One maroon photo for every colour | One photo for each product | 42 pictures, one for each colour, made from its 18 |
| “Buy Now” does nothing when the bag already holds the most allowed | The refusal is ignored | “Buy now” goes to checkout |
| Coupons are offered that may not exist | The codes are written into the page | Coupons are checked against the database |
| `/admin` shows sales of ₹86,058, 30 orders and 20 customers to anyone | The figures are invented and there is no sign-in | The office needs a sign-in, and its figures come from orders |
| Invented ratings, brands and “Most viewed” | Written into the page | Samples say they are samples. Nothing else is claimed |
| Gold and ivory, gradients, spaced capitals, 12px text, a loading screen, two bars on a phone | Outside the approved design | Not brought in |

## What was brought over

| From Gemini | Changed on the way |
|---|---|
| Pictures of 18 women's pieces, the saree rail and the block-print table | Recoloured, so that the picture matches the colour that is chosen. They say “Sample picture made with AI” everywhere, and are never shown as photos of the product or as customers' photos |
| Men, Kids and Accessories in the menu | 13 sample pieces, filters, search words, sizes in years for children, size guides, GST by category, the office. A department with nothing in it is not shown |
| The name with the green “2” | Without gold and tagline |

## What was not brought over

- **29 photos of men, children and jewellery.** The file says they come from Pexels but gives no links, so their licence cannot be checked. These pieces have drawings.
- **More pictures made with AI.** 14 women's pieces and all of the new departments still have drawings. Nothing connected here could make pictures.

## Found in this shop while doing it, and fixed

- Every free-size piece, even earrings, was said to be “2.3 m long, 0.9 m wide”.
- A line about the height of the model was made up.
- GST for clothing would have been used for jewellery and bags.
- A shopper's own women's size would have been marked on men's clothing.
- The office could have saved a woman's kurta in a child's size, if the form was sent by hand.

# Answers to Gemini's handoff

The third round, 31 December: the message that names pull requests 1 and 2 and lists what is left for the backend. The branch is still version `d9d5888`, the one answered above, and still should not be merged.

## What it asked to keep

| Asked | In this shop |
|---|---|
| All colours in `styles/tokens.css` | Yes, and a test looks for colours anywhere else |
| `.product-grid`, `useStickyColumn`, `listedAt` | Names inside its own version. The faults behind them are solved here in another way |
| Demo data apart from real records | Yes. Samples enter a database only with `SAMPLE_PRODUCTS=yes`. Its demo catalogue and its open `/admin` page were not brought in |

## What it asked to build

| Asked | Answer |
|---|---|
| Women, Men, Kids and Accessories in the database | Done before. Each category belongs to one department, so a second column could only disagree with the first |
| Brand | Built. Optional, shown on the product page, found by search |
| HSN | Built. Kept with each piece sold, so changing it later does not change old orders. Reports add up GST by code |
| GST on each product | Not built. The rate follows from the category and the price, and a number typed by hand could be wrong |
| `sku_root` | Not built. The shop already makes a code for every colour and size |
| Customers, sign-in, addresses, orders on every device | Done before |
| Reviews | Built. Only from orders that were delivered, and read by the shop before they appear |
| Office with sign-in, products, orders, returns, GST and profit | Done before |
| Separate permissions for each person | Built. The owner chooses between orders, products and money for each person. Checked in every page, action and file |
| Real database and Razorpay keys | Owner. Nothing was connected |

Added as well: a page for coupons. Until now they could only be changed in the database.
