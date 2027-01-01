# How the shop moves

**The rule.** Movement shows cloth, or answers a mouse, a finger, a scroll or a click. Three things move by themselves, and each can be stopped: the introduction (a tap), the messages at the top, and the petals and silk of the first screen (a small pause button beside each).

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
| New satin spreading, the saree pouring down | 1000 and 900ms | slow, fast, slow |
| Headline and saree coming in | 1200 and 1300ms | fast start, very soft end |
| Logo to header | 620ms | slow, fast, slow |
| Message at the top | every 5 s, 420ms | `--glide` |

## Everything that moves

| Where | What happens | Starts with | File |
|---|---|---|---|
| Introduction | Cloth rolls down, folds twice, is the 2. The logo lands on the header's | First visit in 12 hours | `Intro.tsx`, `intro.css` |
| First screen | Satin drawn live. It sways, gives way under a finger, and comes to rest | After the page is ready, mouse, finger, scroll | `MovingCloth.tsx`, `lib/cloth-gl.ts` |
| First screen | Headline, saree, petals and satin move by different amounts | Mouse, scroll | `Hero.tsx`, `lib/motion.ts` |
| First screen | Another colour: new satin spreads from where it was chosen, the new saree pours down, the header follows | A piece of cloth | `Hero.tsx`, `lib/stage.ts` |
| First screen | Marigold petals fall below the header, each turning in space | By themselves, with a stop button | `Petals.tsx` |
| Categories | Upright panels. The one pointed at opens, the others make room | Mouse, keyboard. On phones a row to swipe | `styles/home.css` `.panels` |
| Rows of products | Each card turns a little as it comes in from the side, like cloth on a rail | Swiping | `.flow` |
| Festival section | Kites rise at different speeds | Scroll, mouse | `SeasonSky.tsx` |
| Occasions | The word moves aside, its picture is uncovered | Mouse, keyboard | `Occasions.tsx` |
| Large words | Rise into place as they come onto the screen | Scroll | `styles/home.css` `rise-in` |
| Cloth section | Silk, cotton and linen, each uncovering the one before | Scroll, mouse, finger | `ClothStory.tsx` |
| Band above a list | The three photos rise at different speeds | Scroll | `styles/list.css` `print-rise` |
| Card | Leans up to a few degrees in perspective, with light on it. The second picture appears | Mouse. Swipe on touch | `lib/motion.ts` `tilt` |
| Card to page | The photo grows into the product page | Opening a piece | React `ViewTransition` |
| Product page | The photo comes closer where the mouse is | Mouse. The viewer on touch | `ProductView.tsx` |
| Product page | The piece's own cloth, plain, in its own colour, to touch | Mouse, finger | `FabricBand.tsx` |
| Heart, bag | The heart beats once. A small copy of the picture flies to the bag | Click | `WishButton.tsx`, `lib/motion.ts` |
| Menu, drawer, sheets | Unroll from where they were opened | Click, mouse | `MainNav.tsx`, `MenuDrawer.tsx` |
| Foot of the page | The large name rises | Scroll | `styles/base.css` `foot-rise` |

## Rules for new movement

1. Only `transform`, `translate`, `scale`, `rotate`, `opacity` and `clip-path`. They never push the page around. The one exception is the width of the category panels, which changes nothing outside them.
2. Nothing may wait for an animation. The bag is changed first, then the picture flies.
3. With "less motion" switched on there is no introduction, no leaning, no petals, no live cloth, no flight. Everything still works. This is checked.
4. **Whatever moves by itself for more than five seconds has a button that stops it.** What is off the screen is not drawn.
5. Mouse effects need a real mouse: `(hover: hover) and (pointer: fine)`. On touch the same thing gets a button or a swipe.
6. A browser that does not know an effect shows the finished state.
7. **Heavy work waits its turn** (`lib/after-load.ts`): first the page, then the introduction, then the entrance, and only then the live cloth and pictures nobody sees yet.
8. **The live cloth needs a graphics chip.** Without one, with data saving, or when frames come too slowly, the still picture of the same satin stays.
9. Words on moving cloth must be readable at every moment. The satin's lightest fold is dark enough for white words, and this is measured on the screen.
10. Nothing invisible may lie over a link or a button. This is checked too: the header's white ground once did, on the first screen.
11. Next keeps a page alive, hidden, after someone leaves it. Whatever holds on to the device, such as a canvas, is given back then and made new on return.
