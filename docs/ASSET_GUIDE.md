# Pictures: what there is, and how to replace it

## The rule

A product photo must show the real piece. Its colour, pattern, border and stitching are what the buyer gets. A picture that only sets a mood is allowed on the home page, and never as the photo of a product.

**A replaced picture needs a new file name.** Browsers and the picture service keep each one for 31 days, and would go on showing the old one. Photos added in the office get a new number by themselves.

| Kind | Where | What it is | Said on the page |
|---|---|---|---|
| Product photos | Database, added in the office | The real piece | Nothing needed |
| Sample pictures, 18 pieces | `public/sample-photos/p…webp` | Made with AI | "Sample picture made with AI" |
| Stock photos, 27 pieces | `public/images/products/*.webp` | Real photographs from Pexels. Each one with its source in [IMAGE_LIBRARY.md](IMAGE_LIBRARY.md) | "Stock photos from Pexels, standing in for the product" |
| Mood pictures | `hero-…`, `banner.webp`, `block-print.webp` in `public/sample-photos` | Made with AI, or cut out of a sample picture | In the description of the picture |
| Moving cloth | `lib/cloth-gl.ts` | A drawing the browser makes. No file | "It is a drawing" |
| Satin of the first screen and of empty pages | `public/brand/satin-….webp` | The same drawing as the moving cloth, as a still picture | |
| Logo | `public/brand`, `app/icon.png`, made from `brand/drawing.ts` | Drawn for this shop | |
| Typefaces | `brand/fonts` and Google Fonts | Kalnia and Anek Latin, SIL Open Font License | |

No picture comes from another shop, a marketplace or a search engine. None may be added from there.

## Replace a sample with your own photo

1. In the office open **Products** and choose the piece.
2. Under the photos of a colour, add yours from your phone or computer.
3. The first photo of a colour is the one on the cards. A piece can have 40 photos.

The browser makes each photo at most 1,200 by 1,600 pixels before it is sent, and the server refuses anything above 2 MB or that is not a picture. As soon as a colour has a photo of its own, its sample picture is gone everywhere.

## How to take them

| | |
|---|---|
| Shape | Upright, 3:4, at least 1,200 by 1,600 pixels |
| Background | Plain and light: a wall or a sheet, the same for every piece |
| Light | Daylight from a window, no flash, no filter. Hold the piece beside the screen: the colour must match |
| For each colour | 1. The whole piece from the front. 2. The back. 3. The border or work from close. 4. The cloth from very close |
| Sarees | Also the pallu spread out, and the blouse piece |
| Space | Leave some room around the piece. Cards cut nothing off, but the zoom needs an edge |

A photo that is not 3:4 is cut at the sides or at the top and bottom, never stretched.

## Pictures for the first screen

A shop with its own products opens with its newest piece, in your own photo, without any work. The word in front of a saree cut out of its picture belongs to the sample sarees and disappears with them.

## Later

- **Video.** There are no videos and no place for them. A place needs a small addition to the database.
- **3D.** Only from the real piece. `3D_IMPLEMENTATION.md` says how.
- **Lifestyle pictures made with AI** may be used for a season or a collection. They need a line that says so, and must not show a piece that is not sold.
