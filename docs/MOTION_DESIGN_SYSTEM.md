# How the shop moves

**The rule.** Movement answers something: a mouse, a finger, a scroll, a click. The one exception is the opening: the logo is drawn once, flies into the header, and the first word rises. Sections do not fade in as you scroll. What changes by itself, the strip at the top, has a button to stop it.

## No library

GSAP, Motion, Three.js and React Three Fiber were considered. None is needed: nearly everything here is moving, scaling or fading, which browsers do by themselves. The cloth is drawn with WebGL directly, 5 KB, and only downloaded when someone comes near it.

## Speeds

| What | Time | Curve |
|---|---|---|
| Colours, lines, small changes | 200ms (`--ease`) | ease-out |
| Sheets and the drawer | 180 to 280ms | fast start, soft end |
| A photo coming closer | 600 to 1200ms | fast start, soft end |
| Picture flying to the bag | 640ms | slow, fast, slow |
| Logo to header | 520ms | slow, fast, slow |
| Strip message | every 5 s, 420ms | fast start, soft end |
| Next cloth uncovered | 800ms | slow, fast, slow |

## Everything that moves

| Where | What happens | Starts with | File |
|---|---|---|---|
| Opening | Logo is drawn, then lands exactly on the header's logo | First visit in 12 hours | `brand/loader` |
| First screen | The word rises. The saree stands in front of it and shifts a little against the wall | Page load, mouse, scroll | `Hero.tsx`, `hero.css` |
| First screen | The saree changes colour | A colour dot | `Hero.tsx` |
| First screen | The button leans up to 7px towards the mouse | Mouse | `Magnet.tsx` |
| Strip at the top | The next message. On phones one for each page | Time, with a pause button | `Strip.tsx` |
| Festival section | Kites rise and sink. Only from 1280px, where they cover no words | Scroll, mouse | `SeasonSky.tsx` |
| Card | The photo leans up to 4 degrees and comes 5% closer. The second picture appears | Mouse | `lib/motion.ts` `tilt` |
| Card on a touch screen | The pictures are swiped. A line below shows which one is open | Finger | `ProductCard.tsx` |
| Heart | Beats once, with a ring | Click | `WishButton.tsx` |
| Bag | A small copy of the picture flies to the bag, which nods | Something was really added | `lib/motion.ts` `flyToBag` |
| Card to page | The photo grows into the product page | Opening a piece | React `ViewTransition` |
| Cloth section | The cloth waves, gives way under the mouse or finger, and comes to rest. The next cloth uncovers the one before | Scroll, mouse, finger | `MovingCloth.tsx`, `lib/cloth-gl.ts` |
| Menu | Comes in from the right and leaves the same way | Click | `MenuDrawer.tsx` |

## Rules for new movement

1. Only `transform`, `translate`, `scale`, `rotate`, `opacity` and `clip-path`. They never push the page around.
2. Nothing may wait for an animation. The bag is changed first, then the picture flies.
3. With "less motion" switched on: no leaning, no flight, no rising word, no growing photo. Everything still works. This is checked.
4. What follows the mouse stops when it is off the screen or has caught up.
5. Mouse effects need a real mouse: `(hover: hover) and (pointer: fine)`. On touch the same thing gets a button or a swipe.
6. A browser that does not know an effect shows the finished state.
7. Nothing moves for ever. The cloth comes to rest by itself and is not drawn while it is off the screen.
8. Next keeps a page alive, hidden, after someone leaves it. Whatever holds on to the device, such as a canvas, is given back then and made new on return.
9. Pictures nobody sees yet, such as the second one of a card, wait until the page is ready (`lib/after-load.ts`).
