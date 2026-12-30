# TOUCH2BUY — Brand Identity & Animated Loader Package

> [!TIP]
> Open the interactive presentation in [TOUCH2BUY_Brand_And_Loader.html](./TOUCH2BUY_Brand_And_Loader.html) to toggle **Light / Dark**, **Desktop / Mobile (340px)**, **Reduced Motion**, **Replay**, **Exit Transition → Homepage**, and copy Next.js 16 integration code. Your existing repository was **not modified**.

---

## 1. Concept Exploration & Selected Direction

![TOUCH2BUY Concept Exploration & Optical Contact Sheet](../brand-assets/preview/touch2buy-brand-sheet.png)

| Concept | Direction | Strengths | Why Selected / Deferred |
|---|---|---|---|
| **A. The Silk Drape 2** *(★ Selected)* | Single continuous ribbon stroke forming **`2`** + fingertip ripple arc + floating champagne pearl dot + offset inner silk contour | Minimal, unmistakably fashion + digital touch + numeral `2`; zero cart clichés; crystal clear at 16px–2048px; draws seamlessly in motion | **Winner** — best balance of luxury Indian handloom warmth and crisp digital elegance |
| **B. Tactile Loom Monogram** | Interlocking `T · 2 · B` inside a diamond woven seal | Strong heritage stamp feel for boxes/wax seals | Slightly dense at 16–24px digital favicon sizes and less fluid to animate |
| **C. Touchpoint Garment Tag** | Open touch circle cradling a 45° architectural `2` | Clean, minimal, modern utility feel | Slightly cooler / fintech-leaning compared to editorial fashion warmth |

---

## 2. Animated Loader Previews (Light & Dark)

| Light (Silk Ivory `#F7F5F1`) | Dark (Velvet Forest `#0C1412`) |
|---|---|
| ![TOUCH2BUY Animated Loader — Light](../brand-assets/video/touch2buy-loader-light.gif) | ![TOUCH2BUY Animated Loader — Dark](../brand-assets/video/touch2buy-loader-dark.gif) |

### Motion Choreography (2.4 s Couture Curve — Zero Bounce)
1. `0.08 s – 0.84 s`: Emblem fades and gently scales (`0.86 → 1.0`).
2. `0.22 s – 1.20 s`: **Silk Drape `2`** draws continuously along its path (`stroke-dashoffset`).
3. `0.52 s – 1.20 s`: **Champagne touch arc** sweeps outward and **pearl dot** settles cleanly.
4. `0.76 s – 1.40 s`: Inner silk-fold contour thread fades softly into place.
5. `0.88 s – 1.76 s`: **`TOUCH` `2` `BUY`** rises from an invisible baseline mask (staggered; `2` blooms in Zari Champagne), followed by expanding hairline divider + descriptor.
6. `1.42 s – 2.28 s`: Subtle angled light sweep grazes the completed lockup.
7. `0.52 s – 2.37 s`: Hairline silk progress bar fills beneath the logo before a smooth 520 ms fade-out reveal into the homepage.

---

## 3. Colour Palette & Typography
Harmonized with your existing `styles/tokens.css`:

| Role | Name | Hex |
|---|---|---|
| Primary Emblem | Deep Emerald | `#0F5B4A` |
| Dark Canvas | Velvet Forest | `#0C1412` |
| Wordmark / Ink | Obsidian Ink | `#1A1A1A` |
| Metallic Accent / `2` / Sweep | Zari Champagne | `#C2A66E` (`#9E824D` on light) |
| Light Canvas | Silk Ivory | `#F7F5F1` |
| Reversed Text | Crisp White | `#FFFFFF` |

- **Wordmark & Display:** `Marcellus` (wide-tracked `0.20em–0.22em` uppercase)
- **Descriptors & UI:** `Figtree` (`0.34em–0.36em` uppercase tracking)

---

## 4. Complete Deliverable Manifest (43 Files in `brand-assets/`)

- **Concepts (`brand-assets/concepts/` — 3 SVGs):** `concept-a-silk-drape-2.svg`, `concept-b-loom-monogram.svg`, `concept-c-touchpoint-tag.svg`
- **Vector Masters (`brand-assets/svg/` — 16 SVGs):**
  - Primary horizontal: light/dark transparent, light/dark background, mono ink, mono white
  - Stacked vertical: light/dark transparent, light/dark background
  - Standalone icons: transparent emerald/dark, square emerald/dark/light, mono ink
- **High-DPI PNGs (`brand-assets/png/` — 13 PNGs):**
  - Primary logos (`1500×384` light/dark transparent + solid bg)
  - Stacked logos (`1200×720` light/dark transparent)
  - Standalone icons (`512px`, `1024px` transparent, `512px` emerald/dark/light badges)
  - Web icons (`apple-touch-icon-180.png`, `favicon-32.png`)
- **Animated Video & GIF (`brand-assets/video/` — 4 files):**
  - `touch2buy-loader-light.gif` (798 KB, 61 frames) & `touch2buy-loader-dark.gif` (676 KB, 61 frames)
  - `touch2buy-loader-light.webm` (120 KB) & `touch2buy-loader-dark.webm` (127 KB)
- **Lottie JSON v5.7.4 (`brand-assets/lottie/` — 2 files):**
  - `touch2buy-loader-light.json` & `touch2buy-loader-dark.json` (`400×300`, 60 fps, Trim Paths, 10 layers)
- **Standalone Loader (`brand-assets/loader/`):**
  - [touch2buy-loader.html](../brand-assets/loader/touch2buy-loader.html) (supports `?theme=dark` and `?controls=0`)
- **Next.js 16 Drop-In Components (`brand-assets/nextjs/`):**
  - [Touch2BuyLogo.tsx](../brand-assets/nextjs/Touch2BuyLogo.tsx) (`primary` | `stacked` | `icon`, `light` | `dark` | `mono-ink` | `mono-white`)
  - [Touch2BuyLoader.tsx](../brand-assets/nextjs/Touch2BuyLoader.tsx) + [Touch2BuyLoader.module.css](../brand-assets/nextjs/Touch2BuyLoader.module.css) (CLS 0 fixed overlay, `oncePerSession`, `maxDurationMs` failsafe, `prefers-reduced-motion`, SSR/crawl-safe)
  - [README.md](../brand-assets/nextjs/README.md) (exact `app/layout.tsx` & `Header.tsx` wiring snippets)
