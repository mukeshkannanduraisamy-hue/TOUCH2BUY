# Existing architecture

This is what the redesign builds on. None of it is replaced.

## In one paragraph

A Next.js 16 app (App Router, React 19, TypeScript, Cache Components). Pages are rendered on the server from PostgreSQL through Drizzle. Without a database the shop shows its 45 sample products and closes checkout, accounts and the office. Payments go through Razorpay, email codes through Resend. Hosted on Vercel.

## Folders

| Folder | What is in it |
|---|---|
| `app/(tabs)` | Home, categories, wishlist, account, tracking, help and policies. Phones get the bottom tab bar |
| `app/(store)` | List, product, bag, checkout, order, return, outfit builder. Phones get a bottom action bar |
| `app/admin` | The store office: orders, returns, products, stock, reports, expenses, reviews, coupons, team |
| `app/actions` | Everything that changes something: bag quote, checkout, returns, reviews, account, office |
| `app/api` | Search suggestions, Razorpay's messages. `app/photos/[id]` serves uploaded product photos |
| `components` | Parts of the pages. `components/office` is only for the office |
| `lib` | Rules and data: prices, stock, orders, payments, reports, rights. `lib/db` has the tables and their changes |
| `styles` | `tokens.css` (the only place with colours), `base.css` (shared), one file for each kind of page |
| `brand` | The drawing of the logo, the program that makes its files, and the typefaces |
| `tests` | Browser checks and database checks |

## Data

Tables: `products`, `variants` (one for each colour and size, with its own stock code and stock), `photos`, `customers`, `addresses`, `wishes`, `sessions`, `login_codes`, `orders`, `order_items`, `order_events`, `attempts`, `coupons`, `returns`, `return_items`, `reviews`, `stock_moves`, `expenses`, `staff`.

- **Product, colour, size, stock.** A colour and size is one variant. The page only offers what has stock, and the server checks again when the order is placed.
- **Bag and wishlist** are kept on the shopper's device (`lib/device-store.ts`). They hold ids, never prices.
- **The wishlist of someone who signed in** is also in their account (`wishes`, at most 200). `lib/wish-sync.ts` compares the device with what the account said last and sends only the difference, so a piece removed on one phone does not come back from another. When the session ends, by signing out or elsewhere, what belongs to the account leaves the device. `app/actions/wishlist.ts` takes the customer from the session, never from the browser.
- **Totals** are always worked out on the server (`lib/pricing.ts`). The bag, the checkout and the payment use the same sum.
- **Payments.** Razorpay's signature is checked on the server. An order counts as paid only after that check or after Razorpay's own message.
- **Office.** Every page and every action asks `lib/rights.ts` what this person may do.
- **Customers in the office** are worked out from orders, one line for each mobile number. There is no second list to keep in step.
- **Settings in the office** only show what is set and what is missing. Values and keys are never shown, and nothing can be changed there: they live in Vercel and in `lib/config.ts`.
- **Photos** uploaded in the office are stored in the database, after the browser has made them smaller. No outside picture service is used.

## Rules the redesign follows

1. No change to prices, stock, payments or sign-in. Tables are only added to: the wishlist needed one (`0007_wishlist.sql`).
2. No new package unless the browser or React cannot do it.
3. Colours only in `styles/tokens.css`. A test checks this.
4. Sample pictures are named as samples wherever they are shown as products.
