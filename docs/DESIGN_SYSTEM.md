# Design system

What the shop looks like, and where each rule lives. How it moves is in `MOTION_DESIGN_SYSTEM.md`, the logo in `brand/README.md`.

**The idea.** Indian cloth, seen close. The cloth is the loud part: one large picture and one large word at a time. Everything around it is white, quiet and quick to use.

## Colours

All colours are in `styles/tokens.css`. A check fails if a colour, gradient or shadow appears anywhere else.

| Name | Value | Use |
|---|---|---|
| `--white` | #FFFFFF | Pages, cards, the light button |
| `--ink` | #1A1A1A | Text, the top strip |
| `--ink-secondary` | #6B6B6B | Smaller facts |
| `--line` | #E5E5E5 | Dividers |
| `--soft` | #F7F7F7 | Quiet areas |
| `--emerald` | #0F5B4A | Buttons, links, what is chosen |
| `--deep` | #0B3A30 | The first screen's wall and the cloth section. Nowhere else |
| `--zari` | #C9A24B | The gold thread in the moving silk. Nowhere else |
| `--sale` | #B3261E | A lowered price. Nothing else, ever |
| `--dot-…` | 12 colours | The colour of a garment, shown as a dot |

Text has a contrast of at least 4.5 to 1. This is checked on every page at ten widths.

## Type

| Use | Font | Size |
|---|---|---|
| The word on the first screen | Marcellus | Counted from the width of the screen, one line |
| Names of cloths | Marcellus | 40px on phones, up to 120px |
| Page and section headings | Marcellus | 32 and 28px on phones, 48 and 40px from 1024px |
| Everything else | Figtree | 16px, 20px for introductions, 13px for small facts and never less |

No labels in capitals above headings, and no single word in another colour or style.

## Space and shape

- Steps of 8px, `--s1` to `--s12`.
- Side margin 16px, 48px from 1024px. Between sections 64px, then 96px.
- Corners 4px everywhere. No pills.
- No shadows and no glass. What lies on top has a line around it, or a dark sheet behind it.

## Parts

| Part | Rule | File |
|---|---|---|
| Button | One filled green button for each decision. White on dark green areas. Says what it does: "Add to Bag", then "Added to bag" | `styles/base.css` `.btn` |
| Touch size | At least 44 by 44px, also when the drawing inside is smaller | `.tap` |
| Product card | Picture 3:4, name, price, colours. On the picture: heart, quick view, add | `components/ProductCard.tsx` |
| Quick view | A sheet from below on phones, in the middle on wide screens. The button stays in view | `components/QuickView.tsx` |
| Menu | Bar with panels from 1024px. Below that, a drawer from the right on every page | `MainNav.tsx`, `MenuDrawer.tsx` |
| Sheets | One component. It keeps the focus inside, closes with Escape or a tap beside it, and gives the focus back | `components/Sheet.tsx` |
| Row to swipe | Stops at each piece, and has arrows for the mouse | `components/Rail.tsx` |
| Icons | One set of thin lines, 24px. No emojis | `components/icons.ts` |

## Widths

Drawn for 360 to 1920px. The layout changes at 768 and 1024. The categories on the home page already change at 600, and the kites and the extra menu link need 1280 and 1440.

| | Phone | Tablet | From 1024 |
|---|---|---|---|
| Products in a row | 2 | 3 | 3 beside the filters, 4 from 1280 |
| Menu | Bottom bar and drawer | Bottom bar and drawer | Bar with panels |
| Filters | Sheet | Sheet | Column |
| Second picture on a card | Swipe | Swipe | Point at it |
| Cloth section | Cards in a row | Cards in a row | The picture stays, the words pass |

## Pictures

- Product pictures are 3:4, on a plain light wall.
- Sample pictures are made with AI and say so on the page. They are never shown as photos of real stock.
- `ASSET_GUIDE.md` lists every kind of picture and how to replace it.
- The first screen's saree is cut out of the shop's own sample pictures. It disappears by itself when that saree is no longer sold.
- A shop with its own products opens with its newest piece, in the shop's own photo.
