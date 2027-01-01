/* Draws every logo file in public/brand, the browser icons and the sheet of concepts from brand/drawing.ts.
   Run it after changing the drawing: node --no-warnings brand/make-files.ts   (needs Playwright, as the tests do) */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { LETTERS, MARK, STURDY, TWO_AT, WIDE } from "./drawing.ts";

const tokens = readFileSync(new URL("../styles/tokens.css", import.meta.url), "utf8");
const colour = (name: string) => tokens.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`))![1];
const RANI = colour("rani"), BRIGHT = colour("rani-bright"), JAMUN = colour("ink"), WHITE = colour("white");
const out = new URL("../public/brand/", import.meta.url).pathname;

const name = (ink: string, two: string, sturdy = false) => `<g fill="${ink}"${sturdy ? ` stroke="${ink}" stroke-width="${STURDY}" stroke-linejoin="round"` : ""}>${LETTERS.map((l) => `<path d="${l.d}"/>`).join("")}</g><path fill="${two}" transform="translate(${TWO_AT})" d="${MARK}"/>`;
const svg = (box: string, inner: string, title = "TOUCH2BUY") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" role="img" aria-label="TOUCH2BUY"><title>${title}</title>${inner}</svg>\n`;
/* The rounded letters reach a little past the line, so each box has a little air */
const row = (ink: string, two: string, sturdy = false) => svg(`4 -6 ${WIDE - 4} 112`, name(ink, two, sturdy));
/* The symbol large, and the name below it as wide as three and a half symbols */
const stack = (ink: string, two: string) => svg("0 0 700 420", `<path fill="${two}" transform="translate(231) scale(2.38)" d="${MARK}"/><g transform="translate(20 330) scale(0.568)">${name(ink, two, true)}</g>`);
const symbol = (fill: string) => svg("0 0 100 100", `<path fill="${fill}" d="${MARK}"/>`);
/* Phones cut the corners off an app icon, so the symbol keeps well inside */
const tile = (size: number, at: number) => svg(`0 0 ${size} ${size}`, `<path fill="${RANI}" d="M0 0H${size}V${size}H0Z"/><path fill="${WHITE}" transform="translate(${(size - at) / 2} ${(size - at) / 2}) scale(${at / 100})" d="${MARK}"/>`);

const files: Record<string, string> = {
  "logo-primary": row(JAMUN, RANI), "logo-horizontal": row(JAMUN, RANI, true), "logo-vertical": stack(JAMUN, RANI), "logo-vertical-dark": stack(WHITE, BRIGHT),
  "logo-light": row(JAMUN, RANI, true), "logo-dark": row(WHITE, BRIGHT, true), "logo-mono": row(JAMUN, JAMUN, true), "logo-white": row(WHITE, WHITE, true),
  "logo-icon": symbol(RANI), "logo-icon-dark": symbol(BRIGHT), "logo-icon-white": symbol(WHITE), "app-icon": tile(512, 288),
  /* A browser tab can be light or dark */
  favicon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><style>path{fill:${RANI}}@media (prefers-color-scheme:dark){path{fill:${BRIGHT}}}</style><path d="${MARK}"/></svg>\n`,
};
mkdirSync(out + "png", { recursive: true });
for (const [file, body] of Object.entries(files)) writeFileSync(`${out}${file}.svg`, body);

const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch(), page = await browser.newPage();
const png = async (file: string, body: string, width: number) => {
  const [, , w, h] = body.match(/viewBox="([^"]+)"/)![1].split(" ").map(Number), height = Math.round(width * h / w);
  await page.setViewportSize({ width, height });
  await page.setContent(`<body style="margin:0">${body.replace("<svg", `<svg style="display:block;width:${width}px;height:${height}px"`)}</body>`);
  await page.screenshot({ path: file, omitBackground: true });
};
for (const f of ["logo-primary", "logo-horizontal", "logo-dark", "logo-mono", "logo-white"]) await png(`${out}png/${f}.png`, files[f], 1600);
for (const f of ["logo-vertical", "logo-vertical-dark"]) await png(`${out}png/${f}.png`, files[f], 1000);
for (const f of ["logo-icon", "logo-icon-dark", "logo-icon-white"]) await png(`${out}png/${f}.png`, files[f], 512);
for (const size of [1024, 512, 192]) await png(`${out}png/app-icon-${size}.png`, files["app-icon"], size);
await png(new URL("../app/apple-icon.png", import.meta.url).pathname, files["app-icon"], 180);
/* Full size in a tab: a tile would leave the 2 too small to read */
await png(new URL("../app/icon.png", import.meta.url).pathname, files["logo-icon"], 96);
await browser.close();
console.log(`${Object.keys(files).length} drawings in public/brand`);
