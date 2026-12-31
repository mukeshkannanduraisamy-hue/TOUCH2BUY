# UI and UX audit

Done on 30 December 2026 by opening every page in Chromium with a real (test) database, at 1440, 1024, 768, 390 and 360 pixels wide, and by walking the whole journey from the home page to a placed Cash on Delivery order. "Before" is commit `b6dbf9f`, the version that was live that day.

Marks: PASS works and looks right. WARNING works but should be better. FAIL missing, broken or hard to use. Priorities: P1 stops or slows a purchase, or a daily job. P2 makes shopping harder. P3 polish.

## What the walk measured

| | Desktop | Phone |
|---|---|---|
| Clicks from the home page to a placed order, with one item | 11 | 16 |
| Fields to fill at checkout, every time | 8, plus state | 8, plus state |
| Checkout length on a phone, in screens | | 3.3 |
| Script errors, failed requests, sideways scrolling | none | none |

Browsing was in good shape. Buying, and everything after buying, was the weak half. There was no sign-in, no order tracking on another device, and no admin at all.

## Priority list

| # | Pri | Page | Problem seen | Change |
|---|---|---|---|---|
| 1 | P1 | Checkout | One long form. On a phone the payment choice and the total are three screens down, and the button says "Pay ₹3,798" before a single field is filled | Clear stages: address, then payment and review. The order total is always in view |
| 2 | P1 | Checkout | A returning customer types the whole address again | Remember the address, on the device if they agree, or in their account |
| 3 | P1 | Order page | A confirmation with no "what happens next" and nothing to do | Progress from placed to delivered, next steps, and a way back to shopping |
| 4 | P1 | Tracking | "Track order" opened a help page. An order could be seen only in the browser that placed it | A tracking page that works anywhere with the order number and mobile number |
| 5 | P1 | Account | No sign-in, so no order history, saved addresses or returns | Accounts with sign-in by email code |
| 6 | P1 | Admin | Does not exist. Orders, stock and prices could be changed only in the database | Build it: orders, stock, products, returns, figures |
| 7 | P2 | Product | No quantity, and no quick way to buy one thing | Quantity, and "Buy now" |
| 8 | P2 | Product | Photos could not be enlarged | Full-screen photos with zoom |
| 9 | P2 | Product cards | Colour dots looked clickable but did nothing | They change the photo, the link and what is added |
| 10 | P2 | Bag | The coupon box comes before the total and gets more attention than it. Savings are not shown. On a wide screen the page looks empty | Total first, coupon on request, savings, delivery date, recently viewed |
| 11 | P2 | Search, no results | A dead end with one button | Offer categories and best sellers |
| 12 | P2 | Product list | Cannot hide sold-out items. No rating on cards | "In stock only" and ratings where there are any |
| 13 | P2 | Every page, phone | The footer is more than one screen long, even at checkout | Fold it on phones, and keep it short at checkout |
| 14 | P3 | Home, phone | 8.8 screens. The first best seller fills a whole screen by itself | A tighter best-seller block |
| 15 | P3 | Empty bag, empty wishlist | Plain text and a button | Show recently viewed and best sellers |
| 16 | P3 | Home | The banner was a picture only | Every saree on the rail is a product that shows its price |
| 17 | P3 | Size guide | A table to read, with no answer | A size finder |

## Page by page

| Page | Before | What was good, and kept | What was weak |
|---|---|---|---|
| Home | PASS | Own look, clear order of sections, no two rows alike | 14, 16 |
| Header and navigation | PASS | Search with suggestions, counts, one bottom bar at a time | Wedding took a place that a tool for dressing up could use |
| Categories | PASS | Real counts and lowest prices | Nothing serious |
| Product list | PASS | Filters with counts, removable chips, Back keeps them | 9, 12 |
| Search | WARNING | Suggestions while typing | 11 |
| Product | WARNING | Sold-out sizes crossed out, honest stock, delivery check | 7, 8, 17 |
| Wishlist | PASS | Works without signing in | 15 |
| Bag | WARNING | Clear lines, stock problems explained | 10, 15 |
| Checkout | FAIL | Good error messages, safe against double orders | 1, 2, 13 |
| Order confirmation | WARNING | Right facts, unpaid orders can be finished | 3 |
| Tracking | FAIL | | 4 |
| Sign in, registration, account | FAIL | Honest "not open yet" text | 5 |
| Help and policies | PASS | Specific answers | Business details are still placeholders |
| Admin: dashboard, products, stock, orders, reports | FAIL | | 6 |

## Left out on purpose

- **Brand filter.** The store sells one brand, so the filter would have one choice.
- **Social media links.** There are no accounts to link to yet. A link that goes nowhere is worse than none.
- **Ratings and reviews that are not real.** The ones on the site are marked as samples. Real ones need customers first.

## After

All 17 points are built. Progress on each is in [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md), and what was tested is in [TEST_REPORT.md](TEST_REPORT.md).

The walk at the end found more, mostly at widths between a phone and a wide screen. These are fixed too: six categories broke into four and two, long emails pushed the account page sideways, the search list was squeezed on tablets, "Continue to payment" took two lines, "Recently viewed" floated in the middle, and buttons stayed dark after a tap.

Before is on the left, after is on the right.

![Home on a phone](screens/home-phone.jpg)
![Product on a phone](screens/product-phone.jpg)
![Bag on a phone](screens/bag-phone.jpg)
![Checkout on a phone](screens/checkout-phone.jpg)
![Checkout on a computer](screens/checkout-computer.jpg)
![Account on a phone](screens/account-phone.jpg)

The store office is new, so it has no "before". The orders in these pictures are test orders.

![The office on a computer](screens/office-computer.jpg)
![The office on a phone](screens/office-phone.jpg)

## Departments and pictures

31 December, after Gemini's redesign was reviewed. Its good ideas were brought in and its faults were not; [the answers](GEMINI_REVIEW_ANSWERS.md) list both. The pictures of people and sarees are made with AI and say so on the product page.

![Home on a computer, before and after](screens/departments-home-computer.jpg)
![Product on a computer, before and after](screens/departments-product-computer.jpg)
![Home and product on a phone, before and after](screens/departments-phone.jpg)
