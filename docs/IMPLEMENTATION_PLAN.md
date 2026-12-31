# Implementation plan

Order: the three priorities, each built, tested and looked at in the browser before the next one. Then the rest.

| Step | What | How | Files |
|---|---|---|---|
| 1 | The intro logo flies into the header | The finished logo is measured and moved onto the header's logo while the white screen clears. No waiting time is added. Reduced motion: a plain fade | `brand/loader`, `brand/react` |
| 2 | Cinematic first screen | Layers: wall, headline, model, words. The headline stands behind the model. The saree can be changed to its three real colours. Movement answers the mouse and the scroll | `components/Hero.tsx`, `styles/hero.css` |
| 3 | Product cards | Zoom, second picture, small tilt, heart, quick view, the picture flies to the bag, the photo grows into the product page. Touch: swipe, and buttons that are always visible | `components/ProductCard.tsx`, `components/QuickView.tsx`, `lib/motion.ts` |
| 4 | Home page | Trending (only from real orders), collections, the saree rail as the festival section, a story about the cloth | `app/(tabs)/page.tsx` |
| 5 | Phones | Navigation drawer | `components/MenuDrawer.tsx` |
| 6 | 3D | Rules and a place for real GLB files. No 3D library is loaded while there is no model | `docs/3D_IMPLEMENTATION.md` |
| 7 | Checks | All existing checks, new checks for each new part, eight widths, speed | `tests` |

## Choices made

- **No new packages.** GSAP, Motion, Three.js and React Three Fiber were considered. Everything in steps 1 to 5 needs only moving, scaling and fading, which the browser does without a library, and React 19 already has page transitions.
- **Pictures.** The first screen uses the shop's own sample pictures. No outside AI service is used and no stock photos were added.
- **No database change.** Trending is counted from orders that already exist.
- **Production.** The live site is changed only after the owner says so.
