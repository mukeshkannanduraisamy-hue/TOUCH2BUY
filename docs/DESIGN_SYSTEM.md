# TOUCH2BUY — Design System

Single source of truth for colour and spacing tokens: [`styles/tokens.css`](../styles/tokens.css).  
Zero raw colour literals exist in `styles/base.css`, `styles/home.css`, `styles/list.css`, `styles/product.css`, or `styles/shop.css` (all brand SVGs reside in `components/Touch2BuyLogo.tsx` and `app/icon.svg`).

## 1. Colour Palette

| Role | Token | Value | Usage |
| --- | --- | --- | --- |
| Primary Brand | `--emerald` | `#0F5B4A` | Primary CTAs, active tabs, links, badges, wishlist active state |
| Primary Hover | `--emerald-deep` | `#0B4739` | Button hover state |
| Primary Tint | `--emerald-soft` | `#F1F6F4` | Selected swatches, payment radio active, order confirmation |
| Dark Velvet | `--velvet` | `#0C1412` | Announcement bar, dark promo card, toast, secondary dark buttons |
| Champagne Accent | `--champagne` / `--champagne-deep` | `#C2A66E` / `#9E824D` | Brand mark numeral `2`, dark promo kicker |
| Background | `--white` / `--paper` / `--ivory` | `#FFFFFF` / `#FBFAF8` / `#F7F5F1` | Base canvas, alternating rails/panels, footer/feature sections |
| Media Surface | `--soft` | `#F4F3F0` | Image aspect containers, skeletons, chips |
| Border | `--line` | `#E4E2DC` | Hairline dividers, inputs, card tags |
| Text | `--ink` / `--ink-secondary` | `#1A1A1A` / `#5E5D59` | Headings/body copy, captions/metadata |
| Semantic Error / Sale | `--sale` / `--error-bg` | `#B3261E` / `#FDF2F1` | Discounts, validation errors, out-of-stock pills |
| Semantic Success | `--success` / `--success-bg` | `#0F5B4A` / `#F1F6F4` | Applied coupon, free shipping, deliverable pincode |
| Semantic Warning | `--warning` / `--warning-bg` | `#8A5A00` / `#FCF6E8` | DEMO ribbon, low-stock badges |
| Translucent Overlays | `--white-90` / `--white-94` / `--white-95` / `--ink-24` / `--scrim` | `rgb(...)` tokens | Floating icon buttons, caption glass, dot outlines, dialog backdrops |

## 2. Typography

- **Display / Headings (`--font-heading`):** `Marcellus` (serif, `400`, `-0.01em` tracking, loaded via `next/font/google`) — crisp editorial luxury feel for hero titles, section headings, and PDP titles.
- **UI / Body (`--font-body`):** `Figtree` (sans-serif, `400`/`500`/`600`, loaded via `next/font/google`) — high legibility for prices (`₹`), filters, forms, tables, and dense navigation.
- **Scale:** `--text-xs` (`12px`), `--text-s` (`13px`), `--text-m` (`15px`), `--text-l` (`20px`), responsive headings via `clamp(...)` (`h1` hero `30px–54px`, section `h2` `26px–36px`).

## 3. Spacing, Layout & Motion

- **8px scale:** `--s1` (`8px`) through `--s12` (`96px`), container max-width `1440px`.
- **Breakpoints:**
  - `< 640px`: 2-column product grids, 1-column promos/facts, stacked hero scrim, bottom tab bar (`--bar: 60px`).
  - `640px – 1023px`: 3-column category strip, 2-column promos/facts, mobile drawer + search row.
  - `1024px+`: Sticky desktop header (`--header: 80px`), mega-menu, sticky filter sidebar (`248px`), 2-column PDP split (`1.15fr 1fr`).
  - `1200px+`: 4-column product grids.
- **Radius:** Restrained `--radius: 4px` (editorial flat surfaces, zero heavy drop-shadows).
- **Motion:** Single curve `--ease: 220ms cubic-bezier(0.22, 1, 0.36, 1)`, automatically zeroed under `prefers-reduced-motion: reduce`.

## 4. Reusable Components Inventory

| Component | Path | Responsibility |
| --- | --- | --- |
| `Touch2BuyLogo` / `Touch2BuyLoader` | `components/Touch2BuyLogo.tsx`, `components/Touch2BuyLoader.tsx` | Primary/stacked/icon SVG marks + once-per-session splash loader |
| `AnnouncementBar` | `components/AnnouncementBar.tsx` | Dismissible top promo bar (`sessionStorage`) |
| `Header`, `MainNav`, `TabBar` | `components/Header.tsx`, `MainNav.tsx`, `TabBar.tsx` | Sticky header, click mega-menu, mobile left drawer, bottom tab bar |
| `SearchForm` | `components/SearchForm.tsx` | Debounced live search combobox, recent searches, popular categories |
| `HeroCarousel` | `components/HeroCarousel.tsx` | Accessible 3-slide campaign hero with manual prev/next & dots |
| `ProductCard` | `components/ProductCard.tsx` | 3:4 photo + hover swap, brand, tag, wishlist, `+ Add`, `Quick View`, demo rating |
| `QuickAdd` / `QuickViewButton` | `components/QuickAdd.tsx`, `QuickView.tsx` | Desktop popover / mobile sheet size picker & interactive Quick View modal |
| `FilterableList` | `components/FilterableList.tsx` | URL-synced sidebar/drawer filters, chips, sort, empty state, pagination |
| `ProductView`, `PincodeCheck`, `SizeGuideButton` | `components/ProductView.tsx`, `PincodeCheck.tsx`, `SizeGuide.tsx` | Gallery + zoom `<dialog>`, colour→size→SKU→stock, qty stepper, Buy Now |
| `BagView`, `CheckoutView`, `Summary` | `components/BagView.tsx`, `CheckoutView.tsx`, `Summary.tsx` | Stepper, free-delivery meter, bag pincode check, coupon chips, checkout guard |
| `AdminDemoView` | `components/AdminDemoView.tsx` | Reconciled read-only DEMO dashboard (KPIs, bar charts, tables, SKU search) |
| `Sheet`, `Photo`, `Price`, `Dots`, `Stars` | `components/Sheet.tsx`, `components/bits.tsx` | Native `<dialog>` trap, image wrapper, INR price/discount formatting, swatches |
