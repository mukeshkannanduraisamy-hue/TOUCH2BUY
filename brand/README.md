# The TOUCH2BUY logo

A square of cloth with one turned corner. Fold it twice and it is a 2. The 2 stands in the middle of the name, where the shop's own name has it.

- `drawing.ts` is the drawing itself. The website, the files below and the introduction all use it, so there is one logo.
- `make-files.ts` makes every file in `public/brand/` and the app icons. Run it after changing the drawing or the brand colours:
  `node --no-warnings brand/make-files.ts`
- `concepts/` keeps the three ideas that were drawn before one was chosen.

## Which file to use

| File in `public/brand/` | For |
|---|---|
| `logo-primary.svg` | Everywhere on white. The same drawing as `logo-horizontal.svg` |
| `logo-dark.svg` | On jamun or another dark ground |
| `logo-light.svg` | On white or a pale ground |
| `logo-white.svg` | On rani, or on a photo |
| `logo-mono.svg` | One colour: stamps, receipts, engraving |
| `logo-vertical.svg`, `logo-vertical-dark.svg` | Narrow places: labels, packaging |
| `logo-icon.svg`, `logo-icon-dark.svg`, `logo-icon-white.svg` | The 2 alone |
| `app-icon.svg`, `favicon.svg` | Phones and browser tabs |
| `png/` | The same with a clear background, for programs that do not open SVG |

## Rules

- Keep a clear space around it as wide as the 2.
- The name is never narrower than 110 px. Below that, use the 2 alone, which works down to 16 px.
- Do not stretch, outline, tilt or recolour it, and do not put it on a busy part of a photo.
- Rani on marigold or on jamun is too faint. Use the white or the dark version there.

The letters are drawn from Kalnia, an open typeface (SIL Open Font License), at a width and spacing of their own. The name has not been searched in the trade mark register.
