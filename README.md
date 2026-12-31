# TOUCH2BUY

An online store for Indian fashion, and the office to run it. Next.js, TypeScript, Tailwind and PostgreSQL. Pays with Razorpay or Cash on Delivery.

```
npm install
npm run dev
```

Without any settings it shows sample products and checkout stays closed. `.env.example` lists what each setting opens. After setting `DATABASE_URL`, run `npm run db:setup`. The shop then starts empty. To fill it with the samples, set `SAMPLE_PRODUCTS=yes` first.

- [Development status](docs/DEVELOPMENT_STATUS.md): what works, what is closed, what is missing
- [Test report](docs/TEST_REPORT.md) and [workflow checklist](docs/WORKFLOW_CHECKLIST.md)
- [Design audit](docs/UI_UX_AUDIT.md), with before and after pictures
- [Logo and loading screen](brand/README.md)
- [Changes](docs/CHANGELOG.md)
