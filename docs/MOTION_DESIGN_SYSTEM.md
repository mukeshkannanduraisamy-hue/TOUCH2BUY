# How the shop moves

**The rule.** Movement shows cloth, or answers a mouse, a finger, a scroll or a click. Three things move by themselves, and each can be stopped: the introduction (a tap), the messages at the top, and the photos of the first screen (a small pause button beside each).

## No library

GSAP, Motion, Three.js and React Three Fiber were looked at again for this version. None was added: browsers move, scale, fade and follow the scroll by themselves, React 19 has page transitions, and the cloth is one drawing made by the graphics chip, 6 KB, downloaded only when needed. Three.js alone would be about 150 KB and would change nothing one can see.

## Speeds

| What | Time | Curve |
|---|---|---|
| Colours, lines, small changes | 200ms (`--ease`) | ease-out |
| Small things that travel: arrows, marks, swatches | 260 to 420ms | `--glide`, fast start and soft end |
| Sheets, menu and the drawer | 160 to 380ms | fast start, soft end |
| Category panels opening | 720ms | `--glide` |
| A photo coming closer | 320 to 1200ms | `--glide` |
| The next photo sliding over the one before, and settling | 900 and 1500ms | slow, fast, slow, then a soft end |
| Headline coming in | 1100ms | fast start, very soft end |
| A photo of the first screen on show | 7 s | even |
| Logo to header | 620ms | slow, fast, slow |
| Message at the top | every 5 s, 420ms | `--glide` |

## Everything that moves

| Where | What happens | Starts with | File |
|---|---|---|---|
| Introduction | Cloth rolls down, folds twice, is the 2. The logo lands on the header's | First visit in 12 hours | `Intro.tsx`, `intro.css` |
| First screen | The next photo slides over the one before and settles. Its headline rises | By itself every 7 s, a name below the photo, swiping. It waits while the mouse or the keyboard is in it, and a button stops it | `Hero.tsx`, `styles/hero.css` |
| First screen | The photo stays behind a little while the page moves on | Scroll | `styles/hero.css` `hero-far` |
| Categories | Upright panels. The one pointed at opens, the others make room | Mouse, keyboard. On phones a row to swipe | `styles/home.css` `.panels` |
| Rows of products | Each card turns a little as it comes in from the side, like cloth on a rail | Swiping | `.flow` |
| Festival section | Strips of sarees. The one pointed at opens and shows its name and price | Mouse, keyboard. On phones a row to swipe | `SareeRail.tsx` |
| Occasions | The word moves aside, its picture is uncovered | Mouse, keyboard | `Occasions.tsx` |
| Large words | Rise into place as they come onto the screen | Scroll | `styles/home.css` `rise-in` |
| Cloth section | Silk, cotton and linen, each uncovering the one before | Scroll, mouse, finger | `ClothStory.tsx` |
| Band above a list | The three photos rise at different speeds | Scroll | `styles/list.css` `print-rise` |
| Card | A box that stands at an angle. It turns to the pointer, up to 15 degrees, with light on it | Mouse | `styles/card.css`, `lib/motion.ts` `tilt` |
| Card | The front turns on to the second picture like a cube, after 160 ms, in 640 ms | Mouse. With a finger the swipe itself turns it | `styles/card.css` `side` |
| Card | Leans back when it comes up from below, stands upright in the middle of the screen, leans on at the top | Scroll | `styles/card.css` `lean` |
| Card to page | The photo grows into the product page | Opening a piece | React `ViewTransition` |
| Product page | The photo comes closer where the mouse is | Mouse. The viewer on touch | `ProductView.tsx` |
| Product page | The piece's own cloth, plain, in its own colour, to touch | Mouse, finger | `FabricBand.tsx` |
| Heart, bag | The heart beats once. A small copy of the picture flies to the bag | Click | `WishButton.tsx`, `lib/motion.ts` |
| Menu, drawer, sheets | Unroll from where they were opened | Click, mouse | `MainNav.tsx`, `MenuDrawer.tsx` |
| Foot of the page | The large name rises | Scroll | `styles/base.css` `foot-rise` |

## Rules for new movement

1. Only `transform`, `translate`, `scale`, `rotate`, `opacity` and `clip-path`. They never push the page around. The one exception is the width of the category panels, which changes nothing outside them.
2. Nothing may wait for an animation. The bag is changed first, then the picture flies.
3. With "less motion" switched on there is no introduction, no leaning, no photos that change by themselves, no live cloth, no flight. Everything still works. This is checked.
4. **Whatever moves by itself for more than five seconds has a button that stops it.** What is off the screen is not drawn.
5. Mouse effects need a real mouse: `(hover: hover) and (pointer: fine)`. On touch the same thing gets a button or a swipe.
6. A browser that does not know an effect shows the finished state.
7. **Heavy work waits its turn** (`lib/after-load.ts`): first the page, then the introduction, then the entrance, and only then the live cloth and pictures nobody sees yet.
8. **The live cloth needs a graphics chip.** Without one, with data saving, or when frames come too slowly, the photo stays.
9. Words on a photo must be readable on every photo and at every size. A shade lies under them, and this is measured on the screen.
10. Nothing invisible may lie over a link or a button. This is checked too: the header's white ground once did, on the first screen.
11. Next keeps a page alive, hidden, after someone leaves it. Whatever holds on to the device, such as a canvas, is given back then and made new on return.
