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

## Second brief: the complete transformation

Most of it asks for what the first round had already built, so this plan is the difference between the brief and the shop.

| Step | What was missing or weak | How | Files |
|---|---|---|---|
| 1 | The loading screen could outlast a page that was already there | It hurries once the page is ready, and leaves only once | `brand/loader` |
| 2 | One button on the first screen | "Shop sarees" and "Explore silk". The first leans a little towards the mouse | `Hero.tsx`, `Magnet.tsx` |
| 3 | The cloth section showed still pictures | Cloth drawn live that moves when touched, without a library | `MovingCloth.tsx`, `lib/cloth-gl.ts` |
| 4 | Plain strip, flat row of categories, nothing on sale or picked for the shopper | Messages from real data with a pause button, a large tile, two new rows | `Strip.tsx`, `app/(tabs)/page.tsx`, `lib/similar.ts` |
| 5 | Search forgot, related pieces were thin, no page about the shop | Past searches, "More like this", product code, About with facts only | `SearchForm.tsx`, `ProductView.tsx`, `about/page.tsx` |
| 6 | The wishlist stayed on one device | It is kept in the account too. One table added | `lib/wish-sync.ts`, `0007_wishlist.sql` |
| 7 | No customers and no settings in the office | Two pages, from data that already exists | `app/admin/customers`, `app/admin/settings` |
| 8 | No guide for pictures | `ASSET_GUIDE.md` | `docs` |
| 9 | Review of my own work | Look at every width, go Back, take a slow phone, read the code again | `TEST_REPORT.md` |

## Third brief: a new brand

| Step | What | Files |
|---|---|---|
| 1 | Pictures of every page as it was. Three ideas for the logo, one chosen, every file made from one drawing | `brand/`, `public/brand/` |
| 2 | Colours, letters and the turned corner, in one file | `styles/tokens.css`, `styles/base.css` |
| 3 | The introduction, the first screen of live silk, the header that lies on it | `Intro.tsx`, `Hero.tsx`, `lib/stage.ts`, `lib/cloth-gl.ts`. The silk gave way to photos later in January 2027 |
| 4 | Home page, cards, menu | `app/(tabs)/page.tsx`, `styles/home.css`, `MainNav.tsx` |
| 5 | Lists, product page, bag, checkout, account, office | `lib/band.ts`, `FabricBand.tsx`, `styles/list.css`, `product.css`, `shop.css`, `office.css` |
| 6 | All checks, new ones for what is new, review, documents | `tests`, `docs` |

## Choices made

- **No new packages.** GSAP, Motion, Three.js and React Three Fiber were considered. Nearly everything needs only moving, scaling and fading, which the browser does without a library, and React 19 already has page transitions. The moving cloth is one flat drawing made by the graphics chip: 5 KB, against roughly 150 KB for Three.js.
- **Pictures.** The first screen uses the shop's own sample pictures. No outside AI service is used and no stock photos were added.
- **One database change.** The table `wishes`. It only adds, and runs by itself with `npm run db:setup`. Trending, customers and settings are read from what already exists.
- **Production.** The live site is changed only after the owner says so.
