# TOUCH2BUY logo and loading screen

The shop uses the logo in its header, footer, office, packing slips and browser tab, and the loading screen on the first page of a visit.

![The logo](logo/logo-sheet.png)

## The idea

A clothes hanger already holds a 2. Its hook is the top of the number, and its shoulder and bar are the foot. The round end of the hook is the point you touch. In the name, the hanger stands where the 2 is written.

Two other ideas were drawn first: a saree border and a cut pattern. `concepts/three-concepts.png` shows all three and says why the hanger was chosen.

## Which logo file to use

The SVG files stay sharp at any size, so use them where you can. The PNG files have the same names. All of them have a see-through background, except the app icons.

| Where | File in `logo/svg/` |
|---|---|
| White or light background | `touch2buy-logo.svg` |
| Dark background | `touch2buy-logo-on-dark.svg` |
| Green background, photos, or one-colour print in white | `touch2buy-logo-white.svg` |
| One-colour print in black, invoices, stamps | `touch2buy-logo-black.svg` |
| Square or tall places, such as labels and parcels | `touch2buy-stacked.svg` (also `-on-dark`, `-white`, `-black`) |
| The hanger alone | `touch2buy-icon.svg` (also `-on-dark`, `-white`, `-black`) |
| The hanger at 32 pixels or less | `touch2buy-icon-small.svg` (thicker lines) |
| App icon and social profile picture | `touch2buy-app-icon.svg`, and `-small` for a browser tab |

- Leave free space around the logo, at least half the height of the letter T.
- Do not use the full name narrower than 120 pixels. Use the hanger alone.
- Do not stretch it, tilt it, recolour it or add shadows.

| Colour | Code | For |
|---|---|---|
| Emerald | `#0F5B4A` | The 2 |
| Near-black | `#1A1A1A` | The letters, dark backgrounds |
| White | `#FFFFFF` | Backgrounds, letters on dark |
| Light green | `#8FCDB9` | The 2 on dark backgrounds only |

The letters come from Marcellus, the heading font of the shop, saved as outlines. No font file is needed. Marcellus is free to use in a logo (SIL Open Font License).

## The loading screen

A dot appears where a finger would touch, and the 2 is drawn from it. The line that turns it into a hanger closes, it settles once, and it moves into the name as the letters come out from behind it. A band of light passes over the logo while nine stitches, one for each letter, fill in below.

Open `preview/loader-in-one-file.html` in a browser to play it. The videos and GIFs are next to it, for desktop and phone, on white and on dark. `loader-to-shop-*.mp4` shows it over the shop.

| To use it in | Take |
|---|---|
| The shop (Next.js) | `react/BrandLoader.tsx`, with `react/drawing.ts` and `loader/loader.css` |
| Any other website | `loader/loader.html`, `loader.css` and `loader.js` |
| An Android or iPhone app, or a design tool | `lottie/touch2buy-loader-light.json` or `-dark.json` |

`react/Logo.tsx` is the logo as a component: `<Logo />`, `<Logo dark />`, `<Logo kind="icon" />`.

### In the shop

The loading screen is one import and one line in `app/layout.tsx`. Take the line out to switch it off.

```tsx
import { BrandLoader } from "@/brand/react/BrandLoader";

<body>
  <BrandLoader notUnder="/admin" landOn=".header .logo img" />
  <StoreProvider>{children}</StoreProvider>
</body>
```

### How it behaves

- It shows on the first page of a visit only. Reloads, other pages and new tabs do not show it again for 12 hours.
- The page loads underneath, so nothing is slowed down and nothing moves. It leaves when the logo is complete and the first screen of the page has its pictures, under 2 seconds in our tests. When the page is ready before the logo, the rest of the drawing goes twice as fast.
- A tap, a scroll or a key ends it at once. That first tap does not press anything underneath.
- It never stays longer than 4 seconds.
- It is hidden until its script shows it. Without JavaScript, or on a page that failed on the server, there is no loading screen.
- For people who ask their device for less motion, the finished logo stands still and leaves as soon as the page is ready.
- On a slow phone the drawing can pause for a moment while the code of the shop starts.

| Setting | What it does |
|---|---|
| `theme="dark"` | Dark background |
| `leaveEarly` | Leaves when the page is ready, even if the logo is not complete. The quickest choice for shoppers |
| `everyVisit` | Shows on every page that is opened or reloaded |
| `longest={3000}` | The most it may take, in milliseconds |
| `notUnder="/admin"` | Never shows it on this address and those under it |
| `landOn=".header .logo img"` | At the end the logo flies onto this picture. Without it, or when that picture is not on the screen, everything fades. On other websites: `data-land` on the loader's element |

## Before you print or register it

Nobody has searched for similar trade marks. Ask a trade mark agent to search in classes 25 (clothing) and 35 (online shops) first.
