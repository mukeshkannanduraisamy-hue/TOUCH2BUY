# Design system

What the shop looks like, and where each rule lives. The thinking behind it is in `BRAND_IDENTITY.md`, how it moves in `MOTION_DESIGN_SYSTEM.md`, the logo in `LOGO_DESIGN.md`.

**The idea.** A square of cloth with one turned corner. One large word, one large piece of cloth, one flat colour at a time. Everything around it is white and quick to use.

## Colours

All colours are in `styles/tokens.css`. A check fails if a colour, gradient or shadow appears anywhere else.

| Name | Value | Use |
|---|---|---|
| `--white` | #FFFFFF | Pages, the light button, words on rani and jamun |
| `--ink` | #2E0A2A | Jamun. All text, the top strip, the cloth section, the footer, the office's side |
| `--rani` | #C4004F | The main button, links, what is chosen, the sale |
| `--marigold` | #F2A516 | The festival section, the band above sarees, an order that was placed |
| `--blush` | #F4BFD0 | Reviews, signing in, empty pages |
| `--rani-bright` | #FF3D86 | Rani on jamun, where the deeper one would be lost |
| `--rani-lit`, `--rani-deep`, `--marigold-bright`, `--marigold-deep`, `--blush-deep` | | Light and shade of the cloth. Nowhere else |
| `--ink-secondary` | #6B5467 | Smaller facts |
| `--line`, `--line-deep` | #E6DBE3, #D9CBD5 | Dividers, on white and on the soft ground |
| `--soft` | #F8F3F7 | Quiet areas |
| `--zari` | #C9A24B | The gold thread in the moving silk. Nowhere else |
| `--dot-…` | 12 colours | The colour of a garment, shown as a small piece of cloth |

**Which goes on which** (contrast, at least 4.5 to 1 for text)

| | On white | On jamun | On rani | On marigold | On blush |
|---|---|---|---|---|---|
| White | | 17.6 | 6.1 | no | no |
| Jamun | 17.6 | | no | 8.5 | 10.5 |
| Rani | 6.1 | no, use the bright one (5.3) | | no | no |

On a photo there is no single ground to count with. A shade lies under the words (`--shade-foot`, `--shade-left`, `--shade-right`, `--shade-head`), and the words are measured against what is really under them, on each of the six photos, at eight sizes.

## Type

| Use | Typeface | Size |
|---|---|---|
| The headline of the first screen | Kalnia | Counted from the place beside the saree, so no letter is lost |
| Names of cloths, large words | Kalnia | About 50 to 70px on phones, up to about 190px |
| Page and section headings | Kalnia, a little wider from 1024px | 34px on phones, 52px on wide screens |
| Everything else | Anek Latin | 16px, 20px for introductions, 13px for small facts and never less |
| Prices, sums, codes | Anek Latin, also inside headings (`.code-in`) | |

- Together 75 KB. The sign for rupees is a file of its own (2 KB), because it would otherwise bring 36 KB with it.
- Until they arrive, typefaces of the device stand in, set to the same width, so nothing moves when they come (`styles/base.css`).
- No labels in capitals above headings, and no single word in another colour or style.

## Space and shape

- Steps of 8px, `--s1` to `--s12`. Side margin 16px, 48px from 1024px. Between sections 80px, then 128px.
- **One turned corner, at the top right:** `--turn-s` for small things, `--turn` for photos, `--turn-l` for large panels and sections. All other corners are square. No pills. Only what is round everywhere, like a choice where one of several counts, stays round.
- No shadows, no glass, no glow. What lies on top has a line around it, or a dark sheet behind it.

## Parts

| Part | Rule | File |
|---|---|---|
| Button | One filled rani button for each decision, with the turned corner. Jamun or white on coloured ground | `styles/base.css` `.btn` |
| Touch size | At least 44 by 44px, also when the drawing inside is smaller | `.tap` |
| Header | Search, logo in the middle, menu below it. On the first screen it lies on the photo, after that on white | `components/Header.tsx`, `lib/stage.ts` |
| Product card | A box in space: picture 3:4 in front, side in the colour of the garment, shadow on the page. Before the picture: label, quick view and add. Below it, flat and still: name, price, colours | `components/ProductCard.tsx`, `styles/card.css` |
| Band above a list | The department's colour, the name very large, up to three photos, links to what is near | `lib/band.ts`, `styles/list.css` |
| Product page | The first photo whole on the first screen, then the facts in three parts, then the cloth across the page | `components/ProductView.tsx`, `FabricBand.tsx` |
| Quick view, sheets | One component. It keeps the focus inside, closes with Escape or a tap beside it, and gives the focus back | `components/Sheet.tsx` |
| Empty page | Blush, one large line, one way on | `styles/shop.css` |
| Office | Jamun side, white pages, marigold for where you are | `styles/office.css` |
| Icons | One set of thin lines, 24px. No emojis | `components/icons.ts` |

## Widths

Drawn for 360 to 1920px. The layout changes at 768 and 1024. Two more links in the menu need 1280.

| | Phone | Tablet | From 1024 |
|---|---|---|---|
| Products in a row | 2 | 3 | 3 beside the filters, 4 from 1280 |
| Menu | Bottom bar and drawer | Bottom bar and drawer | Bar with panels |
| Filters | Sheet | Sheet | Column |
| Second picture on a card | Swipe, it turns like a cube | The same | Point at it, it turns like a cube |
| Categories | Row to swipe | Row to swipe | Panels that open |

## Pictures

- Product pictures are 3:4, on a plain light wall.
- Sample products show stock photos and say so on the page. They are never shown as photos of real stock.
- `ASSET_GUIDE.md` lists every kind of picture and how to replace it.
- The first screen's saree is cut out of the shop's own sample pictures. It disappears by itself when that saree is no longer sold.
- A shop with its own products opens with its newest piece, in the shop's own photo.
