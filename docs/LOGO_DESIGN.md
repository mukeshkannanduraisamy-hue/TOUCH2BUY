# The logo

New in January 2027. It replaces the line-drawn 2 and everything made from it.

## Three ideas, one chosen

![The three ideas](../brand/concepts/three-concepts.png)

| | Idea | Why it was, or was not, chosen |
|---|---|---|
| A, The pleats | Six pleats falling from one shoulder | Graceful, but it does not say the name, people may see a hand fan, and the pleats run together when small |
| B, The fall | The foot of the 2 runs on under BUY, like the end of a saree | Elegant on a shopfront, but it cannot become an app icon, and the 2 is lost when small |
| **C, Two folds** | A square of cloth with one turned corner, folded twice: a 2 | **Chosen.** One solid shape, as clear in a browser tab as on a shopping bag. It says the name, it can really fold when it moves, and its shape is used all over the website |

## How it is built

The 2 is one solid shape in rani. Its upper right corner is round: the turned corner of the cloth. Two wedges of white show where it is folded. The letters beside it are jamun, drawn from Kalnia at a width and spacing of their own.

The drawing exists once, in `brand/drawing.ts`. The header, the footer, the introduction and every file are made from it, so they cannot drift apart.

## Files

`public/brand/` holds the full logo, upright and side by side, for white, dark and coloured grounds and in one colour, the 2 alone, the app icon and the browser icon, each as SVG, and as PNG in `png/`. Which one to use, the clear space and the smallest size are in `brand/README.md`. To make all files again: `node --no-warnings brand/make-files.ts`.

## The introduction

On the first visit in 12 hours a square of rani cloth rolls down, folds twice and becomes the 2. The letters rise beside it, light passes over the cloth, and the logo flies to its place in the header while the ground is drawn up like a curtain.

It keeps nobody waiting:

- The page loads and is read by screen readers underneath.
- Once the page is ready, the drawing runs at twice the speed. From opening to gone: 1.8 to 1.9 seconds on this computer.
- A tap, a key or a scroll ends it at once. The tap opens nothing by accident.
- After 4 seconds it leaves, whatever happens.
- With "less motion" switched on, the finished logo is shown without moving. Without scripts, and in the office, there is no introduction.

The code is `components/Intro.tsx` and `styles/intro.css`. No picture or film is downloaded for it.

## Checked

In the header on white and on the satin in its three colours, large on jamun in the footer, in the office, and small as an icon. Not checked: the trade mark register, and how it looks when printed or stitched.
