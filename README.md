# TOUCH2BUY

An online store for Indian fashion, and the office to run it. Next.js, TypeScript, Tailwind and PostgreSQL. Pays with Razorpay or Cash on Delivery.

```
npm install
npm run dev
```

Without any settings it shows sample products and checkout stays closed. `.env.example` lists what each setting opens. After setting `DATABASE_URL`, run `npm run db:setup`. The shop then starts empty. To fill it with the samples, set `SAMPLE_PRODUCTS=yes` first.

- [The brand](docs/BRAND_IDENTITY.md) and [the logo](docs/LOGO_DESIGN.md), with [which file to use](brand/README.md)
- [Each brief, point by point](docs/IMPLEMENTATION_STATUS.md), with its [audit](docs/PROJECT_AUDIT.md) and [plan](docs/IMPLEMENTATION_PLAN.md)
- [How it is built](docs/EXISTING_ARCHITECTURE.md), [design](docs/DESIGN_SYSTEM.md), [motion](docs/MOTION_DESIGN_SYSTEM.md), [3D](docs/3D_IMPLEMENTATION.md) and [pictures](docs/ASSET_GUIDE.md)
- **[Opening the shop](docs/GO_LIVE.md)**: what is needed, and in which order
- [Development status](docs/DEVELOPMENT_STATUS.md): what works, what is closed, what is missing
- [Test report](docs/TEST_REPORT.md) and [workflow checklist](docs/WORKFLOW_CHECKLIST.md)
- [Design audit](docs/UI_UX_AUDIT.md), with before and after pictures
- [Changes](docs/CHANGELOG.md)
