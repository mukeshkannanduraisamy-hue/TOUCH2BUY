/* Draws a picture of every sample garment, in every colour, as a fashion flat: the line drawing a tailor works from.
   They stand in until there are real photos. Runs before each build and writes public/samples (not kept in Git).
   Colours come from styles/tokens.css, so that file stays the only place a colour is defined. */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { products } from "../lib/sample-data.ts";

const root = new URL("..", import.meta.url);
const tokens = readFileSync(new URL("styles/tokens.css", root), "utf8");
const token = (name: string) => tokens.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`))![1];
const INK = token("ink"), WHITE = token("white"), GROUND = token("line"), GREY = token("ink-secondary");
const dye = (colour: string) => token(`dot-${colour.toLowerCase()}`);
const ZARI = dye("Mustard"), IVORY = dye("Ivory");

/* ---------- Lines and shapes ---------- */

const CX = 300;
type Seg = [number, number] | [number, number, number, number, number, number];
const end = (s: Seg): [number, number] => (s.length === 2 ? s : [s[4], s[5]]);
const n = (v: number) => String(Math.round(v * 10) / 10);
/** A shape that is the same on both sides. The right half is given as distances from the centre line, top to bottom. */
function sym(half: Seg[]) {
  const p = (x: number, y: number) => `${n(x)} ${n(y)}`;
  let d = `M${p(CX + half[0][0], half[0][1])}`;
  for (const s of half.slice(1)) d += s.length === 2 ? `L${p(CX + s[0], s[1])}` : `C${p(CX + s[0], s[1])} ${p(CX + s[2], s[3])} ${p(CX + s[4], s[5])}`;
  for (let i = half.length - 1; i > 0; i--) {
    const s = half[i], [x, y] = end(half[i - 1]);
    d += s.length === 2 ? `L${p(CX - x, y)}` : `C${p(CX - s[2], s[3])} ${p(CX - s[0], s[1])} ${p(CX - x, y)}`;
  }
  return d + "Z";
}
const mirror = (d: string) => `<g transform="matrix(-1 0 0 1 ${2 * CX} 0)">${d}</g>`;
const both = (d: string) => d + mirror(d);

let ids = 0;
/** Zoomed-in views use thinner lines, so every picture has the same pen. */
let pen = 1;

type Cloth = { colour: string; print?: Print; motif?: string; opacity?: number };
type Print = "buta" | "checks" | "butis" | "rib" | "linen" | "chikan" | "mirror" | "sequin" | "crush" | "eyelet" | "pintuck" | "sheen" | "brocade" | "net";
const bright = (c: string) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return (v[0] * 299 + v[1] * 587 + v[2] * 114) / 1000; };
const dark = (c: string) => bright(c) < 60;
const pale = (c: string) => bright(c) > 165;
const seamOf = (c: string) => (dark(c) ? `stroke="${WHITE}" stroke-opacity=".38"` : `stroke="${INK}" stroke-opacity=".5"`);
const motifOn = (c: string) => (pale(c) ? dye("Indigo") : IVORY);

const flower = (x: number, y: number, c: string, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M0 -13C5 -9 5 -4 0 -1C-5 -4 -5 -9 0 -13ZM-2 0C-6 3 -11 2 -13 -2C-9 -6 -4 -5 -2 0ZM2 0C6 3 11 2 13 -2C9 -6 4 -5 2 0Z"/><path d="M-.9 1h1.8v11h-1.8z"/><path d="M1 9C4 5 8 5 10 7C8 11 4 12 1 9Z"/></g>`;
function print(kind: Print, cloth: Cloth): [string, string] {
  const id = `p${++ids}`, c = cloth.motif ?? motifOn(cloth.colour), line = pale(cloth.colour) ? INK : WHITE;
  const pat = (w: number, h: number, body: string, extra = "") => [`<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"${extra}>${body}</pattern>`, `<rect width="600" height="800" fill="url(#${id})"/>`] as [string, string];
  switch (kind) {
    case "buta": return pat(46, 60, flower(11.5, 17, c, 0.72) + flower(34.5, 47, c, 0.72) + `<circle cx="34.5" cy="15" r="1.5" fill="${c}"/><circle cx="11.5" cy="45" r="1.5" fill="${c}"/>`);
    case "checks": return pat(36, 36, `<path d="M9 0v36M0 9h36" stroke="${ZARI}" stroke-width="3"/><path d="M15 0v36M0 15h36" stroke="${IVORY}" stroke-width="1.4"/><path d="M27 0v36M0 27h36" stroke="${INK}" stroke-opacity=".45" stroke-width="5"/>`);
    case "butis": return pat(40, 48, `<path d="M10 7l4 6-4 6-4-6zM30 31l4 6-4 6-4-6z" fill="${cloth.motif ?? ZARI}"/>`);
    case "brocade": return pat(44, 52, `<g fill="${cloth.motif ?? ZARI}"><path d="M11 4c6 5 6 13 0 18c-6 -5 -6 -13 0 -18zM33 30c6 5 6 13 0 18c-6 -5 -6 -13 0 -18z"/></g><g fill="${cloth.colour}"><circle cx="11" cy="14" r="2"/><circle cx="33" cy="40" r="2"/></g><path d="M0 26L22 0L44 26L22 52Z" fill="none" stroke="${cloth.motif ?? ZARI}" stroke-opacity=".55"/>`);
    case "rib": return pat(9, 20, `<path d="M4.5 0v20" stroke="${line}" stroke-opacity=".28" stroke-width="2"/>`);
    case "linen": return pat(12, 12, `<path d="M0 2h12M0 7h9M3 10.5h9" stroke="${line}" stroke-opacity=".2" stroke-width=".8"/><path d="M2 0v12M8 0v8" stroke="${line}" stroke-opacity=".14" stroke-width=".8"/>`);
    case "chikan": return pat(54, 66, flower(14, 20, pale(cloth.colour) ? GREY : WHITE, 0.8) + flower(41, 53, pale(cloth.colour) ? GREY : WHITE, 0.8) + `<path d="M0 44C10 36 18 40 24 48" fill="none" stroke="${pale(cloth.colour) ? GREY : WHITE}" stroke-dasharray="2 3"/>`).map((x) => x.replace('fill="url', 'opacity=".55" fill="url')) as [string, string];
    case "mirror": return pat(38, 44, [[9.5, 11], [28.5, 33]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${ZARI}"/><circle cx="${x}" cy="${y}" r="3.6" fill="${WHITE}"/>`).join("") + `<path d="M28.5 7l3 4-3 4-3-4zM9.5 29l3 4-3 4-3-4z" fill="${ZARI}"/>`);
    case "sequin": return pat(22, 26, `<g fill="${WHITE}" fill-opacity=".6"><circle cx="5" cy="6" r="1.7"/><circle cx="16" cy="19" r="1.7"/></g><g fill="${ZARI}"><circle cx="16" cy="6" r="1"/><circle cx="5" cy="19" r="1"/></g>`);
    case "crush": return pat(46, 160, `<g fill="none" stroke="${pale(cloth.colour) ? INK : WHITE}" stroke-opacity=".24" stroke-width="1.4"><path d="M5 0C9 40 2 80 6 160M17 0C12 50 20 100 16 160M27 0C31 60 24 90 28 160M39 0C35 30 42 110 38 160"/></g>`);
    case "eyelet": return pat(30, 34, `<g fill="${GREY}" fill-opacity=".45"><circle cx="8" cy="9" r="2.6"/><circle cx="23" cy="26" r="2.6"/></g><g fill="none" stroke="${GREY}" stroke-opacity=".5"><circle cx="8" cy="9" r="5"/><circle cx="23" cy="26" r="5"/></g>`);
    case "net": return pat(10, 10, `<path d="M0 0L10 10M10 0L0 10" stroke="${WHITE}" stroke-opacity=".4" stroke-width=".7"/>`);
    case "pintuck": case "sheen": return ["", ""];
  }
}

/** Every cloth used in a drawing, noted while drawing, so the fabric picture can show the right one. */
let used: Cloth[] = [];

/** One piece of cloth: filled, printed, decorated inside its edge, then outlined. */
function piece(d: string, cloth: Cloth, inside = "") {
  used.push(cloth);
  const id = `c${++ids}`;
  const [defs, over] = cloth.print ? print(cloth.print, cloth) : ["", ""];
  const solid = cloth.opacity ? ` opacity="${cloth.opacity}"` : "";
  return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath>${defs}</defs><g clip-path="url(#${id})"${solid}><rect width="600" height="800" fill="${cloth.colour}"/>${over}${inside}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2.2 / pen)}" stroke-linejoin="round"/>`;
}
const seam = (d: string, colour: string, w = 1.5) => `<path d="${d}" fill="none" ${seamOf(colour)} stroke-width="${n(w / pen)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const stitch = (d: string, colour: string) => `<path d="${d}" fill="none" ${seamOf(colour)} stroke-width="${n(1.1 / pen)}" stroke-dasharray="4 4"/>`;
const fold = (d: string, o = 0.1) => `<path d="${d}" fill="${INK}" fill-opacity="${o}"/>`;
const light = (d: string, o = 0.12) => `<path d="${d}" fill="${WHITE}" fill-opacity="${o}"/>`;
const button = (x: number, y: number, c: string) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${pale(c) ? WHITE : IVORY}" stroke="${INK}" stroke-width="${n(1.1 / pen)}"/>`;

/** A woven or printed border that follows an edge. The edge itself is hidden by the clip, so widths are doubled. */
function trim(edge: string, style: "zari" | "print" | "plain" | "gota", cloth: Cloth, w = 34) {
  const s = (width: number, colour: string, dash = "", dy = 0, o = 1) => `<path d="${edge}" transform="translate(0 ${dy})" fill="none" stroke="${colour}" stroke-width="${n(width)}" stroke-opacity="${o}"${dash ? ` stroke-dasharray="${dash}" stroke-linecap="round"` : ""}/>`;
  const c = cloth.motif ?? motifOn(cloth.colour);
  if (style === "zari") return s(w * 2, ZARI) + s(1.4, INK, "", -w, 0.5) + s(3, cloth.colour, "", -w * 0.78) + s(5, cloth.colour, "0 11", -w * 0.5) + s(3, cloth.colour, "", -w * 0.22);
  if (style === "gota") return s(w * 1.1, ZARI) + s(6, ZARI, "0 13", -w * 0.8) + s(2.5, INK, "0 13", -w * 0.8, 0.35);
  if (style === "print") return s(w * 2, INK, "", 0, 0.18) + s(2.4, c, "", -w) + s(7, c, "0 15", -w * 0.62) + s(3, c, "0 7.5", -w * 0.34) + s(2.4, c, "", -w * 0.16);
  return s(w * 2, INK, "", 0, 0.12) + s(1.4, c, "", -w);
}

/* ---------- Garments ---------- */

type Neck = "round" | "vee" | "notch" | "stand" | "collar" | "deep" | "scoop";
type Top = {
  cloth: Cloth; back?: boolean; neck?: Neck; neckW?: number; neckD?: number; shoulder?: number; chest?: number; waist?: number; waistY?: number; hem: number; len: number; arm?: number;
  sleeve?: { len: number; w: number; out?: number; end?: number }; border?: "zari" | "print" | "gota" | "plain"; borderW?: number; slit?: number; panels?: number; buttons?: [number, number, number]; inside?: string; over?: string; yoke?: boolean; curve?: number;
};

/** Kurtas, shirts, dresses and blouses are all this shape with different measurements. */
function top(t: Top) {
  const { cloth, back } = t, c = cloth.colour;
  const nw = t.neckW ?? 42, sh = t.shoulder ?? 104, chest = t.chest ?? 100, waist = t.waist ?? 92, wy = t.waistY ?? 330, arm = t.arm ?? 246, y0 = 92, sy = 116;
  const collar = t.neck === "collar", stand = t.neck === "stand";
  const nd = back ? 12 : t.neckD ?? (collar || stand ? 14 : 46);
  const vee = !back && (t.neck === "vee" || t.neck === "deep");
  const neck: Seg = vee ? [nw * 0.35, y0 + nd * 0.72, nw * 0.8, y0 + nd * 0.2, nw, y0] : [nw * 0.62, y0 + nd, nw * 0.98, y0 + nd * 0.62, nw, y0];
  const dip = t.curve ?? 12;
  const body = sym([[0, y0 + nd], neck, [sh, sy], [sh - 14, sy + 44, chest - 12, arm - 34, chest, arm], [chest, arm + (wy - arm) * 0.45, waist, wy - (wy - arm) * 0.4, waist, wy], [waist + (t.hem - waist) * 0.1, wy + (t.len - wy) * 0.3, t.hem - (t.hem - waist) * 0.28, t.len - (t.len - wy) * 0.35, t.hem, t.len], [t.hem * 0.6, t.len + dip, t.hem * 0.25, t.len + dip, 0, t.len + dip]]);
  const hem = `M${CX - t.hem - 20} ${t.len}C${n(CX - t.hem * 0.6)} ${t.len + dip} ${n(CX - t.hem * 0.25)} ${t.len + dip} ${CX} ${t.len + dip}C${n(CX + t.hem * 0.25)} ${t.len + dip} ${n(CX + t.hem * 0.6)} ${t.len + dip} ${CX + t.hem + 20} ${t.len}`;
  let out = "";

  if (t.sleeve) {
    const { len, w } = t.sleeve, o = t.sleeve.out ?? len * 0.3, e = t.sleeve.end ?? w;
    const x1 = CX + sh + o, y1 = sy + len, x2 = x1 - e, y2 = y1 + e * 0.16;
    const d = `M${CX + sh - 34} ${sy - 2}H${CX + sh - 4}C${n(CX + sh + 22 + o * 0.12)} ${sy + 16} ${n(x1 - o * 0.28)} ${n(sy + len * 0.5)} ${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}C${n(x2 - 4)} ${n(y2 - len * 0.3)} ${CX + chest + 4} ${arm + 24} ${CX + chest - 6} ${arm - 6}L${CX + chest - 34} ${arm - 30}Z`;
    const cuff = `M${n(x1 + 6)} ${n(y1 - 1)}L${n(x2 - 8)} ${n(y2 + 1)}`;
    const deco = (t.border ? trim(cuff, t.border, cloth, (t.borderW ?? 34) * 0.55) : stitch(`M${n(x1)} ${n(y1 - 9)}L${n(x2)} ${n(y2 - 9)}`, c)) + fold(`M${CX + chest - 6} ${arm - 6}L${n(x2)} ${n(y2)}L${n(x2 + e * 0.34)} ${n(y2 - 4)}C${n(x2 + 4)} ${n(y2 - len * 0.35)} ${CX + chest + 16} ${arm - 10} ${CX + chest - 2} ${arm - 50}Z`);
    out += both(piece(d, cloth, deco));
  }
  /* Inside of the back neck, seen through the neckline */
  if (!back) out += `<path d="M${CX - nw} ${y0}C${CX - nw * 0.6} ${y0 + 13} ${CX + nw * 0.6} ${y0 + 13} ${CX + nw} ${y0}V${y0 + nd}H${CX - nw}Z" fill="${c}"/><path d="M${CX - nw} ${y0}C${CX - nw * 0.6} ${y0 + 13} ${CX + nw * 0.6} ${y0 + 13} ${CX + nw} ${y0}V${y0 + nd}H${CX - nw}Z" fill="${INK}" fill-opacity=".34" stroke="${INK}" stroke-width="${n(1.6 / pen)}"/>`;

  let inside = "";
  /* Long soft folds from the waist */
  const f = (x: number, spread: number, w: number) => fold(`M${CX + x} ${wy + 20}C${CX + x + spread * 0.3} ${wy + (t.len - wy) * 0.4} ${CX + x + spread * 0.8} ${t.len - 60} ${CX + x + spread} ${t.len + 20}L${CX + x + spread + w} ${t.len + 20}C${CX + x + spread * 0.8 + w * 0.5} ${t.len - 80} ${CX + x + spread * 0.4} ${wy + (t.len - wy) * 0.4} ${CX + x} ${wy + 20}Z`, 0.09);
  const grow = t.hem - waist;
  if (t.len - wy > 120) inside += both(f(waist * 0.55, grow * 0.55, 16 + grow * 0.14)) + (grow > 40 ? both(f(waist * 0.2, grow * 0.22, 14 + grow * 0.1)) : "");
  inside += both(fold(`M${CX + chest} ${arm}C${CX + chest - 26} ${arm + 14} ${CX + chest - 40} ${arm + 20} ${CX + chest - 56} ${arm + 20}C${CX + chest - 36} ${arm + 34} ${CX + chest - 14} ${arm + 40} ${CX + chest} ${arm + 48}Z`, 0.08));
  if (t.panels) for (let i = 1; i <= t.panels; i++) { const r = i / (t.panels + 1); inside += both(seam(`M${n(CX + waist * r)} ${wy}C${n(CX + waist * r + grow * r * 0.2)} ${n(wy + (t.len - wy) * 0.35)} ${n(CX + t.hem * r * 0.92)} ${t.len - 90} ${n(CX + t.hem * r)} ${t.len + 14}`, c, 1.2)); }
  if (t.border) inside += trim(hem, t.border, cloth, t.borderW ?? 34);
  else inside += stitch(hem.replace(/M(\S+) (\S+)/, (_, a, b) => `M${a} ${b}`), c).replace("<path", '<path transform="translate(0 -11)"');
  if (t.slit) {
    const side: number[][] = [];
    for (let k = 0; k <= 40; k++) { const u = k / 40, v = 1 - u, at = (a: number, b: number, e: number, g: number) => v ** 3 * a + 3 * v * v * u * b + 3 * v * u * u * e + u ** 3 * g; side.push([at(waist, waist + grow * 0.1, t.hem - grow * 0.28, t.hem), at(wy, wy + (t.len - wy) * 0.3, t.len - (t.len - wy) * 0.35, t.len)]); }
    const cut = side.filter(([, y]) => y > t.len - t.slit!);
    inside += both(seam(`M${n(CX + cut[0][0])} ${n(cut[0][1])}L${cut.map(([x, y]) => `${n(CX + x - 10)} ${n(y)}`).join("L")}`, c, 1.8));
  }
  inside += t.inside ?? "";
  if (back && !collar) inside += seam(`M${CX} ${y0 + 12}V${wy}`, c, 1.1);
  if (t.yoke || (collar && back)) inside += seam(`M${CX - sh} ${sy + 34}C${CX - 40} ${sy + 42} ${CX + 40} ${sy + 42} ${CX + sh} ${sy + 34}`, c);
  out += piece(body, cloth, inside);

  /* Armhole seam, neckline finish */
  if (t.sleeve) out += both(seam(`M${CX + sh} ${sy}C${CX + sh - 14} ${sy + 44} ${CX + chest - 12} ${arm - 34} ${CX + chest} ${arm}`, c, 1.8));
  const edge = (g: number) => vee ? `M${CX - nw - g} ${y0 + g * 0.3}C${CX - nw * 0.8 - g} ${y0 + nd * 0.2 + g} ${CX - nw * 0.35 - g * 0.5} ${y0 + nd * 0.72 + g} ${CX} ${y0 + nd + g * 1.6}C${CX + nw * 0.35 + g * 0.5} ${y0 + nd * 0.72 + g} ${CX + nw * 0.8 + g} ${y0 + nd * 0.2 + g} ${CX + nw + g} ${y0 + g * 0.3}` : `M${CX - nw - g} ${y0 + g * 0.3}C${CX - nw * 0.98 - g} ${y0 + nd * 0.62 + g} ${CX - nw * 0.62} ${y0 + nd + g} ${CX} ${y0 + nd + g}C${CX + nw * 0.62} ${y0 + nd + g} ${CX + nw * 0.98 + g} ${y0 + nd * 0.62 + g} ${CX + nw + g} ${y0 + g * 0.3}`;
  if (collar) {
    const leaf = back ? "" : both(piece(`M${CX + 2} ${y0 + 15}C${CX + nw * 0.5} ${y0 + 10} ${CX + nw * 0.8} ${y0 - 2} ${CX + nw - 6} ${y0 - 14}L${CX + nw + 12} ${y0 + 4}L${CX + nw - 2} ${y0 + 46}Z`, cloth, stitch(`M${CX + 8} ${y0 + 20}L${CX + nw - 6} ${y0 + 39}L${CX + nw + 6} ${y0 + 5}`, c)));
    out += back ? piece(`M${CX - nw - 6} ${y0 + 4}C${CX - nw * 0.6} ${y0 - 24} ${CX + nw * 0.6} ${y0 - 24} ${CX + nw + 6} ${y0 + 4}C${CX + nw * 0.6} ${y0 + 20} ${CX - nw * 0.6} ${y0 + 20} ${CX - nw - 6} ${y0 + 4}Z`, cloth) : leaf;
  } else if (stand) out += piece(`M${CX - nw - 2} ${y0 + 2}C${CX - nw * 0.8} ${y0 - 8} ${CX - nw * 0.8} ${y0 - 16} ${CX - nw + 6} ${y0 - 18}C${CX - 14} ${y0 - 4} ${CX - 6} ${y0} ${CX} ${y0 + (back ? -4 : 6)}C${CX + 6} ${y0} ${CX + 14} ${y0 - 4} ${CX + nw - 6} ${y0 - 18}C${CX + nw * 0.8} ${y0 - 16} ${CX + nw * 0.8} ${y0 - 8} ${CX + nw + 2} ${y0 + 2}C${CX + nw * 0.6} ${y0 + 12} ${CX + 10} ${y0 + 18} ${CX} ${y0 + 20}C${CX - 10} ${y0 + 18} ${CX - nw * 0.6} ${y0 + 12} ${CX - nw - 2} ${y0 + 2}Z`, cloth);
  else out += t.border === "zari" || t.border === "gota" ? `<path d="${edge(6)}" fill="none" stroke="${ZARI}" stroke-width="9"/>` + seam(edge(12), c) : seam(edge(7), c);
  if (t.neck === "notch" && !back) out += seam(`M${CX} ${y0 + nd}V${y0 + nd + 70}`, c, 2) + seam(`M${CX - 9} ${y0 + nd + 6}V${y0 + nd + 76}H${CX + 9}V${y0 + nd + 6}`, c);
  if (t.buttons && !back) { const [from, to, count] = t.buttons; out += seam(`M${CX - 9} ${from - 12}V${to + 14}M${CX + 9} ${from - 12}V${to + 14}`, c); for (let i = 0; i < count; i++) out += button(CX, from + ((to - from) * i) / (count - 1), c); }
  return out + (t.over ?? "");
}

type Legs = { cloth: Cloth; back?: boolean; hem: number; gap?: number; waist?: number; hip?: number; pleats?: boolean; crease?: boolean; border?: boolean; elastic?: boolean; len?: number; tie?: boolean };
function trousers(t: Legs) {
  const c = t.cloth.colour, w = t.waist ?? 82, hip = t.hip ?? 108, gap = t.gap ?? 8, y = 84, len = t.len ?? 742, crotch = 318;
  const leg = sym([[0, y], [w, y], [w + 6, y + 60, hip, y + 110, hip, 250], [hip + 2, 340, gap + t.hem - 6, len - 180, gap + t.hem, len], [gap + t.hem * 0.6, len + 9, gap + t.hem * 0.3, len + 9, gap, len + 2], [gap + 1, 560, 5, 400, 0, crotch]]);
  let i = both(fold(`M${CX + 4} ${crotch}C${CX + 26} ${crotch + 60} ${CX + gap + t.hem * 0.3} ${len - 160} ${CX + gap + t.hem * 0.26} ${len + 20}H${CX}V${crotch}Z`, 0.09));
  if (t.crease) i += both(seam(`M${CX + w * 0.52} ${y + (t.pleats ? 120 : 160)}C${CX + hip * 0.56} 400 ${n(CX + gap + t.hem * 0.52)} ${len - 160} ${n(CX + gap + t.hem * 0.52)} ${len + 10}`, c, 1.3));
  else i += both(fold(`M${CX + hip * 0.62} 280C${CX + hip * 0.66} 440 ${CX + gap + t.hem * 0.62} ${len - 120} ${CX + gap + t.hem * 0.6} ${len + 20}H${CX + gap + t.hem * 0.8}C${CX + gap + t.hem * 0.76} ${len - 140} ${CX + hip * 0.7} 420 ${CX + hip * 0.62} 280Z`, 0.09));
  i += t.border ? trim(`M${CX - 260} ${len}H${CX + 260}`, "print", t.cloth, 30) : both(stitch(`M${CX + gap} ${len - 9}C${CX + gap + t.hem * 0.3} ${len - 3} ${CX + gap + t.hem * 0.6} ${len - 3} ${CX + gap + t.hem} ${len - 11}`, c));
  i += seam(`M${CX} ${y + 34}V${crotch}`, c, 1.8);
  if (!t.back) { if (!t.elastic) i += seam(`M${CX + 17} ${y + 34}V${y + 128}C${CX + 17} ${y + 150} ${CX + 8} ${y + 158} ${CX} ${y + 162}`, c); i += both(seam(`M${CX + w * 0.66} ${y + 34}L${CX + hip - 6} ${y + 132}`, c, 1.8) + stitch(`M${CX + w * 0.58} ${y + 34}L${CX + hip - 14} ${y + 136}`, c)); }
  else i += both(seam(`M${CX + 28} ${y + 78}H${CX + 74}`, c, 2) + (t.elastic ? "" : seam(`M${CX + 51} ${y + 34}V${y + 70}`, c)));
  if (t.pleats && !t.back) i += both(seam(`M${CX + 38} ${y + 34}C${CX + 40} ${y + 70} ${CX + 42} ${y + 96} ${CX + 44} ${y + 124}M${CX + 54} ${y + 34}C${CX + 56} ${y + 60} ${CX + 57} ${y + 82} ${CX + 58} ${y + 104}`, c, 1.7));
  const band = sym([[0, y - 3], [w - 1, y - 3], [w + 3, y + 32], [0, y + 34]]);
  const loops = t.elastic ? Array.from({ length: 13 }, (_, k) => seam(`M${CX - w + 8 + (k * (2 * w - 16)) / 12} ${y + 2}v26`, c, 1.4)).join("") : both(seam(`M${CX + 44} ${y - 3}v36M${CX + 51} ${y - 3}v36`, c));
  const tie = t.tie && !t.back ? `<path d="M${CX - 5} ${y + 16}C${CX - 24} ${y + 50} ${CX - 16} ${y + 90} ${CX - 22} ${y + 116}M${CX + 5} ${y + 16}C${CX + 18} ${y + 46} ${CX + 12} ${y + 80} ${CX + 20} ${y + 104}" fill="none" stroke="${INK}" stroke-width="${n(3.4 / pen)}" stroke-linecap="round"/>` : "";
  return piece(leg, t.cloth, i) + piece(band, t.cloth, loops) + (t.elastic || t.back ? "" : button(CX + 8, y + 15, c)) + tie;
}

/** A tailor's dress form, for clothes that only take shape when worn. */
const form = () => { const d = sym([[0, 62], [16, 62, 24, 66, 24, 72], [22, 96, 26, 112, 40, 122], [70, 132, 88, 138, 92, 160], [94, 210, 82, 250, 74, 280], [62, 316, 54, 336, 54, 366], [60, 400, 84, 430, 88, 470], [0, 480]]); return `<path d="${d}" fill="${WHITE}" stroke="${GREY}" stroke-width="${n(1.6 / pen)}"/><ellipse cx="300" cy="67" rx="24" ry="6" fill="${GROUND}" stroke="${GREY}" stroke-width="${n(1.6 / pen)}"/><path d="M300 74V366" stroke="${GREY}" stroke-opacity=".6" stroke-width="${n(1 / pen)}" stroke-dasharray="5 4"/>`; };

function choli(cloth: Cloth, back: boolean, border: "zari" | "gota" | "print" | "plain" = "zari", bottom = 292) {
  const c = cloth.colour, nd = back ? 236 : 208;
  const sleeve = `M362 146H386C410 158 420 200 428 252L388 262C384 232 380 216 372 204L350 190Z`;
  const body = sym([[0, nd], [34, nd, 50, 176, 52, 130], [90, 143], [86, 170, 78, 190, 80, 212], [80, 240, 72, 268, 68, bottom], [40, bottom + 6, 20, bottom + 6, 0, bottom + 6]]);
  const hem = `M220 ${bottom}C260 ${bottom + 6} 280 ${bottom + 6} 300 ${bottom + 6}C320 ${bottom + 6} 340 ${bottom + 6} 380 ${bottom}`;
  const tie = back ? `<path d="M250 142H350" stroke="${ZARI}" stroke-width="3"/><path d="M296 143C292 170 286 200 290 226M304 143C310 172 312 206 306 236" fill="none" stroke="${ZARI}" stroke-width="2.4"/><circle cx="290" cy="232" r="6" fill="${ZARI}"/><circle cx="306" cy="242" r="6" fill="${ZARI}"/>` : "";
  return both(piece(sleeve, cloth, trim("M434 251L380 264", border, cloth, 15))) + piece(body, cloth, trim(hem, border, cloth, 14) + (back ? "" : both(seam(`M322 ${bottom}C322 262 330 240 344 228`, c)))) + tie;
}

/** Small triangles along a line: the temple border woven into Kanchipuram silk. */
const temples = (x0: number, y0: number, x1: number, y1: number, count: number, h: number, colour: string) => {
  const dx = (x1 - x0) / count, dy = (y1 - y0) / count, len = Math.hypot(x1 - x0, y1 - y0), ux = (y1 - y0) / len, uy = -(x1 - x0) / len;
  return `<path fill="${colour}" d="${Array.from({ length: count }, (_, i) => `M${n(x0 + dx * i)} ${n(y0 + dy * i)}L${n(x0 + dx * (i + 0.5) + ux * h)} ${n(y0 + dy * (i + 0.5) + uy * h)}L${n(x0 + dx * (i + 1))} ${n(y0 + dy * (i + 1))}Z`).join("")}"/>`;
};

type Saree = { cloth: Cloth; edge: string; temple?: boolean; blouse: Cloth; width?: number; rich?: boolean };
function saree(s: Saree, back: boolean) {
  const c = s.cloth.colour, w = s.width ?? 22, e = s.edge;
  const line = (d: string, width: number, colour = e, o = 1) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-opacity="${o}"/>`;
  const edging = (d: string, side = w) => line(d, side * 2) + line(d, side * 1.35, c) + line(d, side * 1.05) + `<path d="${d}" fill="none" stroke="${INK}" stroke-opacity=".28" stroke-width="${side * 2 + 2}"/>`.replace(/stroke-width="[^"]+"/, 'stroke-width="1.2"');
  const skirt = sym([[0, 352], [56, 352], [66, 390, 96, 430, 100, 480], [106, 570, 124, 660, 132, 744], [80, 756, 40, 757, 0, 757]]);
  const hem = "M150 743C220 756 260 757 300 757C340 757 380 756 450 743";
  const bottom = line(hem, w * 2.6) + line(hem, w * 2, c) + line(hem, w * 1.7) + line(hem, w * 0.7, c) + (s.temple ? `<path fill="${e}" d="${Array.from({ length: 26 }, (_, i) => { const x = 160 + i * 10.8, y = (v: number) => n(758 - w * 1.3 - 13 * Math.abs((v - 300) / 150) ** 3); return `M${n(x)} ${y(x)}L${n(x + 5.4)} ${n(Number(y(x + 5.4)) - 15)}L${n(x + 10.8)} ${y(x + 10.8)}Z`; }).join("")}"/>` : "");
  if (!back) {
    const tail = `M352 134L392 146C420 250 440 420 452 640L372 650C372 480 372 300 352 134Z`;
    const ends = [640, 618, 596, 566].map((y, i) => line(`M360 ${y + 10}L470 ${y}`, [20, 5, 11, 4][i])).join("") + (s.rich ? line("M360 540L470 530", 14) + line("M360 508L470 498", 5) : "");
    const pleat = (x: number, sp: number) => fold(`M${x} 372C${x + sp * 0.3} 500 ${x + sp * 0.8} 640 ${x + sp} 770L${x + sp + 11} 770C${x + sp * 0.8 + 7} 640 ${x + sp * 0.4 + 5} 500 ${x + 3} 372Z`, 0.17);
    const front = `M232 338C262 296 300 226 330 130C350 128 376 136 392 146C390 220 376 300 362 372C320 396 258 420 206 470C202 430 214 380 232 338Z`;
    const drape = (x1: number, y1: number, x2: number, y2: number) => seam(`M${x1} ${y1}C${x1 + 60} ${y1 - 40} ${x2 - 22} ${y2 + 110} ${x2} ${y2}`, c, 1.4);
    return piece(tail, s.cloth, edging("M392 146C420 250 440 420 452 640", w * 0.7) + ends + fold("M352 134C376 300 380 480 392 660L372 660C372 480 372 300 352 134Z", 0.16))
      + form() + choli(s.blouse, false)
      + piece(skirt, s.cloth, [[262, -36], [274, -24], [286, -12], [298, 2], [310, 14], [322, 28]].map(([x, sp]) => pleat(x, sp)).join("") + bottom + light("M372 420C384 520 398 640 404 740L420 740C410 620 396 500 384 430Z", 0.1))
      + piece(front, s.cloth, edging("M206 470C202 430 214 380 232 338C262 296 300 226 330 130", w * 0.75) + drape(220, 400, 350, 132) + drape(222, 430, 364, 136) + drape(240, 446, 378, 140) + fold("M206 470C258 420 320 396 362 372L366 340C320 372 250 396 210 440Z", 0.13));
  }
  const fall = `M206 146C226 132 262 128 284 132C330 200 372 280 392 372C400 480 396 560 402 652L252 664C246 520 236 330 206 146Z`;
  const ends = [652, 626, 602, 566].map((y, i) => line(`M240 ${y + 11}L420 ${y}`, [24, 6, 13, 4][i])).join("") + (s.rich ? line("M240 536L420 526", 16) + line("M240 498L420 488", 5) : "") + (s.temple ? temples(242, 560, 416, 550, 14, 14, e) : "");
  return form() + choli(s.blouse, true) + piece(skirt, s.cloth, bottom + fold("M240 380C220 520 200 660 190 770H214C224 640 244 500 250 380Z", 0.12))
    + piece(fall, s.cloth, edging("M206 146C236 330 246 520 252 664", w * 0.75) + edging("M284 132C330 200 372 280 392 372C400 480 396 560 402 652", w * 0.75) + ends + seam("M236 140C290 280 310 480 312 660M262 134C320 260 350 460 356 656", c, 1.4));
}

type Lehenga = { cloth: Cloth; blouse: Cloth; veil: Cloth; border: "zari" | "print" | "gota"; width?: number; temple?: boolean };
function lehenga(l: Lehenga, back: boolean) {
  const c = l.cloth.colour;
  const skirt = sym([[0, 346], [57, 346], [72, 420, 158, 590, 214, 716], [150, 752, 70, 758, 0, 758]]);
  const hem = "M66 700C150 752 230 758 300 758C370 758 450 752 534 700";
  let i = "";
  for (const r of [0.16, 0.38, 0.6, 0.82]) i += both(seam(`M${n(300 + 57 * r)} 346C${n(300 + 76 * r)} 440 ${n(300 + 160 * r)} 610 ${n(300 + 216 * r)} 770`, c, 1.5)) + both(fold(`M${n(300 + 57 * r)} 360C${n(300 + 76 * r)} 440 ${n(300 + 160 * r)} 610 ${n(300 + 216 * r)} 770H${n(300 + 216 * r + 24)}C${n(300 + 150 * r + 12)} 600 ${n(300 + 80 * r)} 450 ${n(300 + 57 * r)} 360Z`, 0.11));
  i += trim(hem, l.border, l.cloth, l.width ?? 46);
  const band = sym([[0, 340], [57, 340], [59, 362], [0, 364]]);
  const veil = back ? "M222 134C250 128 270 130 284 136C330 300 330 480 326 640L232 650C238 480 244 300 222 134Z" : "M330 130C352 126 376 134 392 146C430 260 470 420 476 622L398 634C396 460 372 280 330 130Z";
  const veilEnd = back ? "M220 650L340 638" : "M388 635L486 620";
  const scarf = piece(veil, l.veil, trim(veilEnd, l.border, l.veil, 20) + seam(back ? "M246 132C284 320 284 500 280 644" : "M354 130C404 270 432 460 436 628", l.veil.colour, 1.3) + fold(back ? "M270 132C310 320 312 500 308 640H326C330 480 330 300 284 136Z" : "M330 130C372 280 396 460 398 640H414C410 460 384 280 344 128Z", 0.12));
  return form() + choli(l.blouse, back, l.border === "print" ? "print" : l.border) + piece(skirt, l.cloth, i) + piece(band, l.border === "print" ? l.cloth : { colour: ZARI }) + scarf;
}

/** Folded over a rail, both ends showing. */
function dupatta(cloth: Cloth, kind: "print" | "scallop", back: boolean) {
  const c = cloth.colour, x = 176, r = 424;
  const long = kind === "scallop" ? 690 : 700, scallop = (a: number, b: number) => { const k = 8, w = (b - a) / k; return Array.from({ length: k }, () => `q${n(-w / 2)} 24 ${n(-w)} 0`).join(""); };
  const sheet = (a: number, b: number, y: number) => `M${a} 96L${b} 96L${b + 6} ${y}${kind === "scallop" ? scallop(a - 6, b + 6) : `L${a - 6} ${y}`}Z`;
  const deco = (a: number, b: number, y: number) => {
    const folds = [0.2, 0.42, 0.63, 0.84].map((k) => fold(`M${n(a + (b - a) * k)} 96C${n(a + (b - a) * k + 8)} 300 ${n(a + (b - a) * k - 6)} 500 ${n(a + (b - a) * k + 2)} ${y + 24}h20C${n(a + (b - a) * k + 12)} 500 ${n(a + (b - a) * k + 16)} 300 ${n(a + (b - a) * k + 7)} 96Z`, 0.12)).join("");
    return folds + (kind === "print" ? trim(`M${a - 20} ${y}H${b + 20}`, "print", cloth, 62) + trim(`M${a - 20} ${y - 76}H${b + 20}`, "plain", cloth, 0) : `<path d="M${b + 6} ${y}${scallop(a - 6, b + 6)}" fill="none" stroke="${ZARI}" stroke-width="12"/><path d="M${b + 6} ${y - 18}${scallop(a - 6, b + 6)}" fill="none" stroke="${ZARI}" stroke-width="2"/>`);
  };
  const tassel = kind === "print" ? Array.from({ length: 13 }, (_, i) => `<path d="M${n(x + 2 + i * 20.6)} ${long}v26" stroke="${INK}" stroke-width="${n(1.4 / pen)}"/><circle cx="${n(x + 2 + i * 20.6)}" cy="${long + 28}" r="4" fill="${c}" stroke="${INK}" stroke-width="${n(1.2 / pen)}"/>`).join("") : "";
  const behind = back ? "" : piece(sheet(x + 46, r + 40, 560), cloth, deco(x + 46, r + 40, 560) + `<rect width="600" height="800" fill="${INK}" fill-opacity=".1"/>`);
  return behind + tassel + piece(sheet(x, r, long), cloth, deco(x, r, long)) + `<path d="M96 90H504" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
}

const place = (x: number, y: number, s: number, body: string) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;

/* ---------- Each sample product ---------- */

const alt = (c: string, ifNot: string, ifSo: string) => (c === ifNot ? ifSo : ifNot);
const scarfOver = (cloth: Cloth, len = 600, border: "print" | "gota" | "zari" = "print") => piece(`M334 84C352 78 376 90 392 108C410 260 424 430 430 ${len}L350 ${len + 8}C352 420 348 240 334 84Z`, cloth, trim(`M340 ${len + 9}L440 ${len}`, border, cloth, 30) + fold(`M334 84C356 240 366 420 366 ${len + 20}H350C352 420 348 240 334 84Z`, 0.14) + seam(`M362 84C386 260 392 420 394 ${len}`, cloth.colour, 1.3));

const DRAW: Record<string, (c: string, back: boolean) => string> = {
  p01: (c, b) => top({ cloth: { colour: dye(c), print: "buta" }, back: b, neck: "notch", neckD: 40, waist: 78, waistY: 300, chest: 96, hem: 196, len: 716, sleeve: { len: 226, w: 58, out: 66, end: 46 }, border: "print", borderW: 46, panels: 4, curve: 30, over: scarfOver({ colour: dye(alt(c, "Rust", "Indigo")), print: "buta" }, 590) }),
  p02: (c, b) => top({ cloth: { colour: dye(c) }, back: b, neck: "stand", hem: 122, waist: 100, len: 668, slit: 150, sleeve: { len: 262, w: 60, out: 76, end: 48 }, buttons: [134, 236, 4], inside: b ? "" : both(seam("M398 420V500", dye(c), 2.4) + stitch("M390 414V506", dye(c))) }),
  p03: (c, b) => top({ cloth: { colour: dye(c), print: "chikan" }, back: b, neck: "vee", neckD: 74, hem: 146, waist: 98, len: 660, slit: 130, sleeve: { len: 250, w: 66, out: 80, end: 62 }, border: "plain", borderW: 26, curve: 20 }),
  p04: (c, b) => top({ cloth: { colour: dye(c), print: "linen" }, back: b, neck: "notch", hem: 176, waist: 104, waistY: 290, len: 620, sleeve: { len: 176, w: 70, out: 66, end: 66 }, curve: 26, over: b ? "" : `<path d="M294 140C284 176 288 196 280 224M306 140C314 172 310 200 320 218" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>` }),
  p05: (c, b) => saree({ cloth: { colour: dye(c), print: "butis", motif: c === "Mustard" ? dye("Maroon") : ZARI }, edge: c === "Mustard" ? dye("Maroon") : ZARI, temple: true, rich: true, width: 26, blouse: { colour: dye(c === "Mustard" ? "Maroon" : c === "Teal" ? "Maroon" : "Teal"), print: "butis" } }, b),
  p06: (c, b) => saree({ cloth: { colour: dye(c), print: "checks" }, edge: ZARI, width: 20, blouse: { colour: dye(c === "Black" ? "Rust" : "Black") } }, b),
  p07: (c, b) => saree({ cloth: { colour: dye(c), print: "linen" }, edge: ZARI, width: 17, blouse: { colour: dye(c === "Ivory" ? "Maroon" : "Ivory") } }, b),
  p08: (c, b) => saree({ cloth: { colour: dye(c), print: "brocade" }, edge: ZARI, rich: true, width: 26, blouse: { colour: dye(c), print: "butis" } }, b),
  p09: (c, b) => saree({ cloth: { colour: dye(c), print: "linen" }, edge: WHITE, width: 15, blouse: { colour: WHITE } }, b),
  p10: (c, b) => lehenga({ cloth: { colour: dye(c), print: "mirror" }, blouse: { colour: dye(c), print: "mirror" }, veil: { colour: dye(c), print: "net", opacity: 0.8 }, border: "gota", width: 40 }, b),
  p11: (c, b) => lehenga({ cloth: { colour: dye(c), print: "buta" }, blouse: { colour: dye(c), print: "buta" }, veil: { colour: dye(alt(c, "Rust", "Indigo")), print: "buta" }, border: "print", width: 52 }, b),
  p12: (c, b) => lehenga({ cloth: { colour: dye(c), print: "butis" }, blouse: { colour: dye(c), print: "brocade" }, veil: { colour: dye(c === "Ivory" ? "Rose" : "Ivory"), opacity: 0.86 }, border: "zari", width: 56 }, b),
  p13: (c, b) => { const d = dye(c); const tier = (y: number, w: number) => seam(`M${300 - w} ${y}C${300 - w * 0.5} ${y + 12} ${300 + w * 0.5} ${y + 12} ${300 + w} ${y}`, d, 2) + Array.from({ length: 19 }, (_, i) => { const x = 300 - w + 10 + (i * (2 * w - 20)) / 18; return seam(`M${n(x)} ${y + 8}q${i % 2 ? 3 : -3} 20 ${i % 2 ? 1 : -2} ${i % 3 ? 34 : 52}`, d, 1.2); }).join(""); return top({ cloth: { colour: d }, back: b, neck: "round", neckW: 56, neckD: 44, shoulder: 92, waist: 88, waistY: 292, hem: 192, len: 676, sleeve: { len: 104, w: 66, out: 44, end: 58 }, curve: 26, inside: tier(296, 96) + tier(424, 138) + tier(552, 176) }); },
  p14: (c, b) => { const d = dye(c); return top({ cloth: { colour: d, print: "linen" }, back: b, neck: "collar", waist: 84, waistY: 318, hem: 156, len: 670, sleeve: { len: 236, w: 60, out: 70, end: 48 }, buttons: [132, 640, 9], curve: 20, inside: b ? "" : both(seam("M330 176h48v52h-48zM330 190h48", d)), over: piece("M212 306H388L390 332H210Z", { colour: d }) + (b ? "" : `<rect x="282" y="301" width="36" height="36" rx="3" fill="none" stroke="${INK}" stroke-width="5"/><path d="M318 319L352 336" stroke="${INK}" stroke-width="3"/>`) }); },
  p15: (c, b) => { const d = dye(c); return top({ cloth: { colour: d, print: "buta" }, back: b, neck: "vee", neckD: 118, neckW: 46, waist: 80, waistY: 306, hem: 166, len: 650, sleeve: { len: 182, w: 62, out: 60, end: 64 }, border: "plain", borderW: 16, curve: 24, inside: b ? "" : seam("M258 96C284 180 330 260 380 306", d, 2.4) + seam("M360 312C392 440 400 560 396 690", d, 2.2) + fold("M360 312C392 440 400 560 396 690H420C424 560 410 420 380 312Z", 0.14), over: piece("M218 296C270 304 330 304 382 296L384 318C330 326 270 326 216 318Z", { colour: d }) + (b ? "" : piece("M368 308C392 340 402 380 398 430L382 432C384 390 374 350 360 320Z", { colour: d }) + piece("M362 312C366 350 356 390 342 420L328 412C342 380 348 350 350 316Z", { colour: d })) }); },
  p16: (c, b) => { const d = dye(c); const body = sym([[0, b ? 236 : 226], [30, b ? 226 : 214, 52, 184, 62, 158], [76, 200, 88, 222, 92, 250], [90, 300, 76, 330, 78, 372], [84, 470, 128, 600, 136, 706], [70, 724, 30, 724, 0, 724]]); return both(`<path d="M361 162C362 130 356 100 344 84C336 98 344 ${b ? 200 : 130} 356 ${b ? 214 : 166}" fill="none" stroke="${dark(d) ? INK : d}" stroke-width="${n(5 / pen)}"/><path d="M361 162C362 130 356 100 344 84C336 98 344 ${b ? 200 : 130} 356 ${b ? 214 : 166}" fill="none" stroke="${INK}" stroke-width="${n(1.4 / pen)}"/>`) + piece(body, { colour: d }, light("M250 260C240 360 226 520 210 710L236 716C250 540 262 380 266 262Z", dark(d) ? 0.13 : 0.16) + light("M334 300C346 420 370 580 386 716L402 712C384 560 362 420 350 306Z", dark(d) ? 0.12 : 0.14) + fold("M300 380C308 500 330 620 338 730H362C344 600 318 480 306 380Z", 0.16) + (b ? "" : seam("M252 178C270 240 330 244 348 178M262 196C280 266 322 268 338 196", d, 1.6)) + stitch("M150 696C230 714 370 714 450 696", d)); },
  p17: (c, b) => { const d = dye(c); return place(-78, 40, 1.26, top({ cloth: { colour: d }, back: b, neck: "collar", hem: 116, waist: 106, len: 470, sleeve: { len: 288, w: 58, out: 84, end: 42 }, buttons: [134, 440, 7], curve: 22, inside: b ? "" : both([20, 28, 36, 44, 52, 60].map((x) => seam(`M${300 + x} 116V300`, d, 1.2)).join("")), over: both(seam("M449 383L481 374", d, 2)) })); },
  p18: (c, b) => place(-150, 0, 1.5, top({ cloth: { colour: dye(c), print: "rib" }, back: b, neck: "scoop", neckW: 54, neckD: 58, shoulder: 88, chest: 86, waist: 78, hem: 86, len: 440, arm: 226, sleeve: { len: 128, w: 48, out: 34, end: 44 }, curve: 8 })),
  p19: (c, b) => place(-108, 30, 1.36, top({ cloth: { colour: dye(c), print: "eyelet" }, back: b, neck: "vee", neckD: 60, hem: 128, waist: 100, len: 420, sleeve: { len: 190, w: 80, out: 70, end: 86 }, curve: 20, border: "plain", borderW: 18 })),
  p20: (c, b) => { const d = dye(c); return place(-114, 16, 1.38, top({ cloth: { colour: d, print: "linen" }, back: b, neck: "collar", shoulder: 124, chest: 124, waist: 122, hem: 124, len: 440, arm: 252, sleeve: { len: 134, w: 80, out: 52, end: 76 }, buttons: [134, 414, 6], curve: 8, inside: b ? "" : seam("M338 186h58v58l-29 12-29-12zM338 202h58", d, 1.8) })); },
  p21: (c, b) => trousers({ cloth: { colour: dye(c) }, back: b, hem: 148, pleats: true, crease: true }),
  p22: (c, b) => trousers({ cloth: { colour: dye(c) }, back: b, hem: 84, gap: 16, waist: 80, hip: 100, crease: true }),
  p23: (c, b) => trousers({ cloth: { colour: dye(c), print: "crush" }, back: b, hem: 176, gap: 6, elastic: true, hip: 112, tie: true }),
  p24: (c, b) => trousers({ cloth: { colour: dye(c), print: "linen" }, back: b, hem: 112, gap: 12, waist: 78, pleats: true, crease: true }),
  p25: (c, b) => { const cloth: Cloth = { colour: dye(c), print: "buta" }; return place(116, 268, 0.66, trousers({ cloth, back: b, hem: 140, elastic: true })) + place(-6, -6, 0.98, top({ cloth, back: b, neck: "collar", shoulder: 116, chest: 114, waist: 112, hem: 116, len: 400, sleeve: { len: 150, w: 72, out: 54, end: 66 }, buttons: [134, 378, 6], curve: 8 })); },
  p26: (c, b) => { const d = dye(c); const vest = sym([[0, b ? 116 : 236], [14, b ? 114 : 200, 34, b ? 108 : 130, 40, 92], [84, 110], [70, 160, 74, 210, 104, 246], [100, 300, 88, 330, 92, 372], [60, 392, 34, 404, 24, 424], [10, 404, 4, 396, 0, 392]]); return place(116, 268, 0.66, trousers({ cloth: { colour: d, print: "linen" }, back: b, hem: 118, pleats: true, crease: true })) + place(-6, 0, 1.02, (b ? "" : `<path d="M260 92C276 104 324 104 340 92V236H260Z" fill="${d}"/><path d="M260 92C276 104 324 104 340 92V236H260Z" fill="${INK}" fill-opacity=".34" stroke="${INK}" stroke-width="1.6"/>`) + piece(vest, { colour: d, print: "linen" }, b ? seam("M300 116V392M246 330H354", d, 2) : seam("M300 236V392", d, 2) + both(seam("M330 318L374 308M344 246C346 290 344 330 338 372", d, 2))) + (b ? "" : [256, 292, 328, 364].map((y) => button(292, y, d)).join(""))); },
  p27: (c, b) => { const d = dye(c); return top({ cloth: { colour: d }, back: b, neck: "stand", hem: 132, waist: 96, len: 650, slit: 130, sleeve: { len: 266, w: 58, out: 74, end: 46 }, border: "gota", borderW: 30, inside: b ? "" : `<path d="M270 110V330H330V110" fill="none" stroke="${ZARI}" stroke-width="7"/><path d="M285 118V322M315 118V322" stroke="${ZARI}" stroke-width="6" stroke-dasharray="0 13" stroke-linecap="round"/>` + [150, 186, 222, 258, 294].map((y) => `<circle cx="300" cy="${y}" r="4.4" fill="${ZARI}" stroke="${INK}"/>`).join("") + light("M226 340C222 440 214 560 208 640H232C236 540 240 440 240 340Z", 0.08) }); },
  p28: (c, b) => { const d = dye(c); return `<defs></defs>` + place(74, 236, 0.75, trousers({ cloth: { colour: IVORY }, back: b, hem: 130, elastic: true, len: 700 })) + top({ cloth: { colour: d, print: "butis", motif: c === "Mustard" ? dye("Maroon") : ZARI }, back: b, neck: "vee", neckD: 66, hem: 134, waist: 94, len: 540, slit: 120, sleeve: { len: 232, w: 58, out: 68, end: 48 }, border: "zari", borderW: 26, over: scarfOver({ colour: dye(c === "Mustard" ? "Maroon" : "Ivory"), opacity: 0.92 }, 570, "zari") }); },
  p29: (c, b) => dupatta({ colour: dye(c), opacity: 0.9 }, "scallop", b),
  p30: (c, b) => dupatta({ colour: dye(c), print: "buta" }, "print", b),
  p31: (c, b) => saree({ cloth: { colour: dye(c), print: "sequin" }, edge: dark(dye(c)) ? GREY : IVORY, width: 12, blouse: { colour: dye(c), print: "sequin" } }, b),
  p32: (c, b) => saree({ cloth: { colour: dye(c), print: "brocade" }, edge: ZARI, temple: true, rich: true, width: 34, blouse: { colour: dye("Teal"), print: "brocade" } }, b),
  p33: (c, b) => top({ cloth: { colour: dye(c) }, back: b, neck: "stand", shoulder: 122, chest: 120, waist: 118, hem: 132, len: 660, slit: 130, sleeve: { len: 334, w: 64, out: 86, end: 46 }, buttons: [134, 262, 4] }),
  p34: (c, b) => { const d = dye(c); return place(74, 236, 0.75, trousers({ cloth: { colour: IVORY }, back: b, hem: 96, gap: 10, elastic: true, len: 700 })) + top({ cloth: { colour: d, print: "butis", motif: c === "Mustard" ? dye("Maroon") : ZARI }, back: b, neck: "stand", shoulder: 122, chest: 118, waist: 116, hem: 128, len: 560, slit: 120, sleeve: { len: 326, w: 62, out: 84, end: 46 }, buttons: [134, 262, 4] }); },
  p35: (c, b) => { const d = dye(c); return place(-114, 16, 1.38, top({ cloth: { colour: d, print: "buta" }, back: b, neck: "collar", shoulder: 124, chest: 122, waist: 120, hem: 122, len: 450, arm: 250, sleeve: { len: 138, w: 80, out: 50, end: 76 }, buttons: [134, 424, 6], curve: 4 })); },
  p36: (c, b) => { const d = dye(c); return place(-78, 40, 1.26, top({ cloth: { colour: d, print: "linen" }, back: b, neck: "collar", shoulder: 122, chest: 120, waist: 118, hem: 120, len: 480, sleeve: { len: 306, w: 60, out: 74, end: 44 }, buttons: [134, 450, 7], curve: 22, inside: b ? "" : seam("M336 186h56v56l-28 12-28-12z", d, 1.8), over: both(seam("M452 401L484 392", d, 2)) })); },
  p37: (c, b) => place(-150, 0, 1.5, top({ cloth: { colour: dye(c) }, back: b, neck: "round", neckW: 48, neckD: 34, shoulder: 112, chest: 108, waist: 106, hem: 108, len: 446, arm: 236, sleeve: { len: 116, w: 62, out: 42, end: 60 }, curve: 5 })),
  p38: (c, b) => trousers({ cloth: { colour: dye(c), print: "linen" }, back: b, hem: 92, gap: 16, waist: 86, hip: 106, pleats: true, crease: true }),
  p39: (c, b) => place(102, 300, 0.66, trousers({ cloth: { colour: IVORY }, back: b, hem: 92, gap: 12, elastic: true, len: 660 })) + place(0, 40, 1, top({ cloth: { colour: dye(c) }, back: b, neck: "stand", shoulder: 104, chest: 106, waist: 108, hem: 134, len: 480, slit: 90, sleeve: { len: 250, w: 66, out: 74, end: 54 }, buttons: [134, 236, 4], border: "print", borderW: 18 })),
  p40: (c, b) => { const cloth: Cloth = { colour: dye(c), print: "buta" }; const skirt = sym([[0, 330], [84, 330], [104, 410, 168, 560, 204, 690], [140, 720, 70, 726, 0, 726]]); const folds = [0.2, 0.46, 0.72].map((r) => both(seam(`M${n(300 + 84 * r)} 330C${n(300 + 104 * r)} 430 ${n(300 + 168 * r)} 590 ${n(300 + 208 * r)} 740`, cloth.colour, 1.5))).join(""); return piece(skirt, cloth, folds + trim("M80 676C160 720 230 726 300 726C370 726 440 720 520 676", "print", cloth, 48)) + top({ cloth, back: b, neck: "round", neckW: 46, neckD: 36, shoulder: 92, chest: 92, waist: 88, waistY: 300, hem: 112, len: 372, sleeve: { len: 104, w: 62, out: 42, end: 56 }, border: "print", borderW: 20, curve: 10 }); },
  p41: (c, b) => { const d = dye(c); const tier = (y: number, w: number) => seam(`M${300 - w} ${y}C${300 - w * 0.5} ${y + 12} ${300 + w * 0.5} ${y + 12} ${300 + w} ${y}`, d, 2) + Array.from({ length: 15 }, (_, i) => { const x = 300 - w + 10 + (i * (2 * w - 20)) / 14; return seam(`M${n(x)} ${y + 8}q${i % 2 ? 3 : -3} 18 ${i % 2 ? 1 : -2} ${i % 3 ? 30 : 44}`, d, 1.2); }).join(""); return place(-60, 20, 1.2, top({ cloth: { colour: d }, back: b, neck: "round", neckW: 48, neckD: 34, shoulder: 88, chest: 92, waist: 90, waistY: 280, hem: 178, len: 540, sleeve: { len: 96, w: 62, out: 44, end: 60 }, curve: 20, inside: tier(284, 98) + tier(368, 132) + tier(456, 160) })); },
  p42: (c, b) => place(-150, 0, 1.5, top({ cloth: { colour: dye(c) }, back: b, neck: "round", neckW: 46, neckD: 28, shoulder: 104, chest: 106, waist: 108, hem: 112, len: 420, arm: 236, sleeve: { len: 112, w: 64, out: 42, end: 64 }, curve: 5, inside: b ? "" : flower(300, 268, motifOn(dye(c)), 4.4) })),
  p43: (c) => { const bead = dye(c); const one = (x: number) => { const ring = Array.from({ length: 11 }, (_, i) => { const at = -80 + i * 16, y = 470 + 14 * Math.sqrt(1 - (at / 90) ** 2); return `<path d="M${n(x + at)} ${n(y - 6)}v14" stroke="${INK}" stroke-width="1.4"/><circle cx="${n(x + at)}" cy="${n(y + 18)}" r="9" fill="${bead}" stroke="${INK}" stroke-width="1.6"/>`; }).join("");
    return ring + `<path d="M${x} 196V320" stroke="${INK}" stroke-width="3"/>` + piece(`M${x - 88} 470C${x - 88} 400 ${x - 54} 330 ${x} 318C${x + 54} 330 ${x + 88} 400 ${x + 88} 470C${x + 48} 492 ${x - 48} 492 ${x - 88} 470Z`, { colour: ZARI }, seam(`M${x - 74} 408C${x - 34} 426 ${x + 34} 426 ${x + 74} 408M${x - 84} 440C${x - 40} 460 ${x + 40} 460 ${x + 84} 440`, ZARI, 2) + Array.from({ length: 7 }, (_, i) => `<circle cx="${x - 54 + i * 18}" cy="${n(396 + 8 * Math.sqrt(1 - ((i - 3) / 4) ** 2))}" r="5" fill="${bead}" stroke="${INK}" stroke-width="1.2"/>`).join("") + light(`M${x - 52} 460C${x - 50} 400 ${x - 34} 356 ${x - 10} 330L${x - 2} 334C${x - 24} 366 ${x - 34} 410 ${x - 34} 466Z`, 0.3))
      + piece(`M${x - 40} 196A40 40 0 1 1 ${x + 40} 196A40 40 0 1 1 ${x - 40} 196Z`, { colour: ZARI }) + Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; return `<circle cx="${n(x + 29 * Math.cos(a))}" cy="${n(196 + 29 * Math.sin(a))}" r="5" fill="${WHITE}" stroke="${INK}" stroke-width="1"/>`; }).join("") + piece(`M${x - 17} 196A17 17 0 1 1 ${x + 17} 196A17 17 0 1 1 ${x - 17} 196Z`, { colour: bead }); };
    used.push({ colour: bead }); return one(184) + one(416); },
  p44: (c, b) => { const cloth: Cloth = { colour: dye(c), print: "buta" }; const handle = (o: number) => `<path d="M208 300C208 ${120 + o} 236 ${84 + o} 300 ${84 + o}C364 ${84 + o} 392 ${120 + o} 392 300" fill="none" stroke="${INK}" stroke-width="25"/><path d="M208 300C208 ${120 + o} 236 ${84 + o} 300 ${84 + o}C364 ${84 + o} 392 ${120 + o} 392 300" fill="none" stroke="${cloth.colour}" stroke-width="21"/>`; return (b ? "" : `<g opacity=".7">${handle(-22)}</g>`) + piece("M118 270H482L494 706C494 716 488 722 478 722H122C112 722 106 716 106 706Z", cloth, trim("M96 722H504", "print", cloth, 54) + stitch("M118 296H482", cloth.colour) + fold("M118 270L106 722H140C132 560 136 400 150 270Z", 0.1) + fold("M440 270C452 420 452 580 440 722H500V270Z", 0.08)) + handle(0) + both(piece("M379 268H405V322H379Z", { colour: cloth.colour }, stitch("M384 274V316H400V274", cloth.colour))); },
  p45: (c) => { const d = dye(c), cloth: Cloth = { colour: d, print: "brocade", motif: c === "Mustard" ? dye("Maroon") : ZARI }; const tassel = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="9" fill="${ZARI}" stroke="${INK}" stroke-width="1.6"/><path d="M${x - 8} ${y + 8}L${x - 13} ${y + 60}H${x + 13}L${x + 8} ${y + 8}Z" fill="${ZARI}" stroke="${INK}" stroke-width="1.6"/><path d="M${x - 5} ${y + 14}L${x - 7} ${y + 58}M${x} ${y + 14}V${y + 58}M${x + 5} ${y + 14}L${x + 7} ${y + 58}" stroke="${INK}" stroke-opacity=".5"/>`;
    return `<path d="M252 300C232 190 256 110 300 110C344 110 368 190 348 300" fill="none" stroke="${INK}" stroke-width="7"/><path d="M252 300C232 190 256 110 300 110C344 110 368 190 348 300" fill="none" stroke="${ZARI}" stroke-width="4"/>` + piece(sym([[0, 256], [30, 262, 62, 244, 92, 250], [78, 276, 60, 296, 50, 316], [104, 350, 172, 440, 172, 540], [172, 640, 104, 700, 0, 700]]), cloth, [-60, -34, -10, 14, 38, 62].map((x) => fold(`M${300 + x * 0.7} 316C${300 + x * 1.2} 380 ${300 + x * 2} 450 ${300 + x * 2.3} 560C${300 + x * 2.2} 470 ${300 + x * 1.4} 370 ${300 + x * 0.7 + 7} 316Z`, 0.16)).join("") + trim("M128 640C180 724 240 740 300 740C360 740 420 724 472 640", "zari", { colour: d }, 40)) + `<path d="M246 316C270 326 330 326 354 316" fill="none" stroke="${INK}" stroke-width="13"/><path d="M246 316C270 326 330 326 354 316" fill="none" stroke="${ZARI}" stroke-width="9"/><path d="M262 320C240 360 226 390 222 420M338 320C360 360 374 390 378 420" fill="none" stroke="${ZARI}" stroke-width="4"/>` + tassel(222, 426) + tassel(378, 426); },
};

/** The cloth itself, one corner turned back. */
function fabric(cloth: Cloth) {
  const c = cloth.colour;
  const big = (body: string) => `<g transform="scale(2)">${body}</g>`;
  pen = 2;
  const flat = big(piece("M-10 -10H310V410H-10Z", cloth, fold("M40 -10C70 90 60 210 96 410H112C80 210 88 90 62 -10Z", 0.08) + fold("M196 -10C214 90 190 190 214 410H224C204 190 226 90 206 -10Z", 0.07)));
  const turned = big(piece("M310 232C270 240 206 300 168 410H310Z", { colour: c }, `<rect width="300" height="400" fill="${dark(c) ? WHITE : INK}" fill-opacity=".14"/>` + stitch("M318 246C278 254 218 310 182 412", c)));
  pen = 1;
  return flat + turned;
}

/* ---------- Files ---------- */

/* Close-ups: where to look on each kind of garment [x, y, width] */
const CLOSE: Record<string, [[number, number, number], [number, number, number]]> = {
  Kurtas: [[180, 64, 240], [300, 420, 240]], Sarees: [[200, 100, 230], [170, 500, 210]], Lehengas: [[196, 100, 240], [240, 480, 230]], Dresses: [[180, 64, 240], [290, 420, 230]],
  Tops: [[170, 120, 260], [300, 300, 230]], Trousers: [[176, 66, 250], [150, 470, 240]], "Co-ord sets": [[180, 66, 240], [180, 420, 240]], Dupattas: [[290, 70, 220], [170, 470, 210]],
  "Men’s kurtas": [[180, 64, 240], [300, 400, 240]], "Men’s shirts": [[170, 90, 260], [300, 320, 240]], "Men’s T-shirts": [[170, 100, 260], [300, 330, 240]], "Men’s trousers": [[176, 66, 250], [150, 470, 240]],
  "Kids’ festive wear": [[180, 64, 240], [180, 420, 240]], "Kids’ everyday wear": [[170, 90, 260], [290, 330, 240]], Jewellery: [[130, 130, 220], [130, 380, 220]], Bags: [[170, 90, 260], [180, 440, 240]],
};

const sheet = (body: string, box = "0 0 600 800") => `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="${box}"><rect width="600" height="800" fill="${WHITE}"/><rect width="600" height="800" fill="${GROUND}" fill-opacity=".55"/>${body}</svg>`;
const out = new URL("public/samples/", root);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
let files = 0;
const save = (name: string, svg: string) => { writeFileSync(new URL(name, out), svg); files++; };
const draw = (id: string, colour: string, back: boolean, zoom = 1) => { ids = 0; used = []; pen = zoom; const s = DRAW[id](colour, back); pen = 1; return s; };

for (const p of products) for (const colour of p.colours) {
  const name = `${p.id}-${colour.toLowerCase()}`;
  save(`${name}-front.svg`, sheet(draw(p.id, colour, false)));
  save(`${name}-back.svg`, sheet(draw(p.id, colour, true)));
  const own = used.filter((c) => c.colour === dye(colour));
  save(`${name}-fabric.svg`, sheet(fabric(own.findLast((c) => c.print) ?? own[0])));
  CLOSE[p.category].forEach(([x, y, w], i) => save(`${name}-${i ? "edge" : "neck"}.svg`, sheet(draw(p.id, colour, false, 600 / w * 0.7), `${x} ${y} ${w} ${n((w * 4) / 3)}`)));
}
console.log(`Drew ${files} sample pictures.`);
