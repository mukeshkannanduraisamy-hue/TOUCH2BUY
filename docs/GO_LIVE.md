# Opening the shop

What has to happen before TOUCH2BUY can take real orders, in order. Settings are made in Vercel: the project **touch2buy** (no other one), Settings, Environment Variables. `.env.example` explains each. Nobody needs to send a key in a chat or an email.

## 1. A trial shop, for you only

Tick **Preview** only, and choose the branch `ccr-52ab18d8-12ggc3`. Leave Production unticked.

| Name | Value |
|---|---|
| `DATABASE_URL` | Neon, project touch2buy, button Connect. It starts with `postgresql://` |
| `RESEND_API_KEY` | From resend.com. It starts with `re_`. A word such as "test" counts as empty: sign-in and the office then stay closed, and everything else works |
| `ADMIN_EMAILS` | Your own address, the same as at Resend while you use its test sender |

The samples are added by themselves, and only there.

## 2. What only you can supply

- Photos of the real products, and their names, prices, sizes and stock. They are entered in the office. `ASSET_GUIDE.md` says how the photos should be.
- Registered name, address, phone, email, GSTIN and grievance officer, in `lib/config.ts`, and the sentences in [brackets] in the code of About, Shipping, Returns, Privacy and Terms. Shoppers never see the brackets: until they are filled in, each page says what it will say before the shop opens. The office's Settings page lists what is missing.
- An accountant's word on the GST rates, and a lawyer's on the policy pages.
- Razorpay: the business check, then `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET`. Until then checkout offers Cash on Delivery only.
- A web address of your own. It is also needed before emails can go to customers: Resend checks that the address is yours.

## 3. The real shop

1. A **second** database for Production, never the trial one. Leave `SAMPLE_PRODUCTS` out, or people could order things that do not exist.
2. `EMAIL_FROM` with your own address, and the other settings, ticked for Production.
3. Add the products in the office, order one yourself with Cash on Delivery, and cancel it.
4. Pay a small amount with Razorpay's live keys and refund it.
5. Set `SITE_URL` to your address and `SEARCH_ENGINES` to `yes`. Until then every page asks Google to leave it out. Samples stay out even then.
6. Watch the first orders in the office, and errors in Vercel under Logs.

## If something goes wrong after a release

In Vercel, under Deployments, open the three dots beside the previous one and choose Instant Rollback. The shop is back within seconds. The database is not touched by that.
