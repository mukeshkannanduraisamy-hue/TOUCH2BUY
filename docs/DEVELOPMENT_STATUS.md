# Development status

Updated 31 December 2026. Marks: PASS built and tested. BLOCKED built, but closed on the live site until something is set up. NOT TESTED built, not tried for real. PENDING not built.

## The 17 points of the audit

| # | Point | Mark | What was done |
|---|---|---|---|
| 1 | Checkout in clear stages | PASS | Address, then payment and review. The total is always in view. Phone: 3.3 screens became 2 and 1.6 |
| 2 | Address remembered | PASS | On the device if the shopper ticks the box, or in the account |
| 3 | Order page with next steps | PASS | Progress, expected day, cancel, return, buy again |
| 4 | Track from any device | PASS | Order number and mobile number. Limited tries |
| 5 | Accounts | PASS | Sign-in by email code. Orders, addresses, details, returns and exchanges |
| 6 | Admin | PASS | The store office, at `/admin`. See below |
| 7 | Quantity and Buy now | PASS | |
| 8 | Full-screen photos | PASS | Zoom, swipe, keyboard |
| 9 | Colour dots that work | PASS | |
| 10 | Bag | PASS | Total first, savings, coupon on request, delivery date |
| 11 | Search with no results | PASS | Categories and best sellers instead of a dead end |
| 12 | In stock only, ratings on cards | PASS | |
| 13 | Shorter footer on phones | PASS | |
| 14 | Best seller on phones and tablets | PASS | Picture beside the text |
| 15 | Empty bag and wishlist | PASS | Recently viewed. Someone who is signed in has the same wishlist on every device |
| 16 | Banner sarees are products | PASS | |
| 17 | Size finder | PASS | |

## Departments and pictures

| What | Mark | What was done |
|---|---|---|
| Women, Men, Kids, Accessories | PASS | Menus, lists, filters, search, sizes, size guides, office, GST |
| Pictures for 18 of 45 sample pieces | PASS | One for each colour, made with AI, marked as samples |
| Pictures for the other 27 | PENDING | Drawings. Making more needs the full Higgsfield connector, or real photos |
| Product video | PENDING | There are no videos. A place for them needs a database step |
| Premium redesign | PASS | `IMPLEMENTATION_STATUS.md` goes through it point by point |
| 3D viewer | PENDING | There is no 3D file of any product. `3D_IMPLEMENTATION.md` says how to build it |

## The store office

| Page | Mark | What it does |
|---|---|---|
| Dashboard | PASS | What is waiting, sales against the days before, best sold, lowest stock, newest orders |
| Orders | PASS | Search, tabs, pack many at once, send with a parcel number, cancel, refund, packing slip, notes |
| Returns | PASS | Approve or turn down, take in, restock or not, send the money |
| Products | PASS | Search, filters, add, edit, hide, end a sale, change many at once, photos per colour |
| Stock | PASS | Colour by size, change with a reason, promised pieces, history |
| Reports | PASS | Sales, refunds, costs, GST by rate and by HSN code, expenses and profit for any days, with spreadsheet files |
| Expenses | PASS | Add and delete |
| Reviews | PASS | Read each one, then show it or keep it out with a reason the shopper sees |
| Coupons | PASS | Add, change, switch on and off, how often each was used |
| Customers | PASS | One line for each mobile number: orders, spent, last order. Search, and those who came back |
| Settings | PASS | Only for owners, and only to read: what is connected, what is missing, the shop's rules |
| Team | PASS | Only for owners. Add people and choose what each can do: orders, products, money |

Figures come from orders in the database. With no orders the pages say so. Nothing is invented.

## Closed on the live site until these are set

| What | Mark | Needs |
|---|---|---|
| Checkout, tracking, stock | BLOCKED | A PostgreSQL database: `DATABASE_URL`, `DATABASE_URL_UNPOOLED` |
| Sign-in, returns, the office | BLOCKED | The database, `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_EMAILS` |
| Paying online | BLOCKED | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` |

The database starts empty. With `SAMPLE_PRODUCTS=yes` it is filled with the samples. In Razorpay, the webhook needs `payment.authorized`, `payment.captured`, `refund.processed` and `refund.failed`.

`GO_LIVE.md` has the order. Set them in Vercel under Project, Settings, Environment Variables. `.env.example` explains each one.

## To be confirmed by the owner

- Free delivery over ₹999, else ₹79. Cash on Delivery up to ₹5,000. Returns within 7 days.
- At most 5 orders a day for each mobile number, and 40 pieces for each order.
- The delivery charge is not returned with a refund, even when a piece arrives damaged.
- GST at 5% up to ₹2,500 and 18% above. Jewellery at 3% and bags at 18%. An accountant must confirm these before anything is filed.
- Whether men's and children's clothing, jewellery and bags are really going to be sold. Their pieces are samples.
- Business details, grievance officer, policy texts. The pages say that they are added before the shop opens.

## Not built

- PENDING: messages to shoppers when an order is sent, or to ask for a review.
- PENDING: photos in reviews.
- PENDING: HSN codes of the products. The field is there. The codes come from supplier bills or an accountant.
- PENDING: product photos. The sample pictures stay until photos are added in the office.
