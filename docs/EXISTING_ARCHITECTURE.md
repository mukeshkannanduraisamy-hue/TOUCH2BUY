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
| `brand` | The logo, the intro, and their sources |
| `tests` | Browser checks and database checks |

## Data

Tables: `products`, `variants` (one for each colour and size, with its own stock code and stock), `photos`, `customers`, `addresses`, `sessions`, `login_codes`, `orders`, `order_items`, `order_events`, `attempts`, `coupons`, `returns`, `return_items`, `reviews`, `stock_moves`, `expenses`, `staff`.

- **Product, colour, size, stock.** A colour and size is one variant. The page only offers what has stock, and the server checks again when the order is placed.
- **Bag and wishlist** are kept on the shopper's device (`lib/device-store.ts`). They hold ids, never prices.
- **Totals** are always worked out on the server (`lib/pricing.ts`). The bag, the checkout and the payment use the same sum.
- **Payments.** Razorpay's signature is checked on the server. An order counts as paid only after that check or after Razorpay's own message.
- **Office.** Every page and every action asks `lib/rights.ts` what this person may do.
- **Photos** uploaded in the office are stored in the database, after the browser has made them smaller. No outside picture service is used.

## Rules the redesign follows

1. No change to tables, prices, stock, payments or sign-in.
2. No new package unless the browser or React cannot do it.
3. Colours only in `styles/tokens.css`. A test checks this.
4. Sample pictures are named as samples wherever they are shown as products.
