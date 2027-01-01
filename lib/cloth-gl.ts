/* Cloth that moves, drawn by the graphics chip. Nothing is downloaded for it: folds, light, weave and pattern are all worked out here.
   Three of them are drawings of silk, cotton or linen in general, never of one product, and the page says so.
   Three are the plain satin behind the first screen, in the colours of the shop.
   And there is plain silk, cotton and linen in any colour a product can have, for the page of a product.
   It moves when something stirs it (coming into view, a scroll, a touch) and then comes to rest, and at rest nothing is worked out. */

export const KINDS = ["Silk", "Cotton", "Linen"] as const;
export const STAGES = ["Rani", "Marigold", "Blush"] as const;
/** "Linen in olive": plain, in one of the shop's product colours. */
export type PlainKind = `${(typeof KINDS)[number]} in ${string}`;
export type Kind = (typeof KINDS)[number] | (typeof STAGES)[number] | PlainKind;
/** In the shader, 0 to 2 are silk, cotton and linen, 3 is plain satin and 4 is cotton without its print. */
const number = (k: Kind) => { const i = (KINDS as readonly string[]).indexOf(k); return i >= 0 ? i : k.startsWith("Linen in") ? 2 : k.startsWith("Cotton in") ? 4 : 3; };
/** Colours come from tokens.css, by name: the cloth, what it shows in the light, and its pattern or its shade. */
const COLOURS: Record<Exclude<Kind, PlainKind>, [base: string, across: string, motif: string]> = {
  Rani: ["--rani", "--rani-lit", "--rani-deep"], Marigold: ["--marigold", "--marigold-bright", "--marigold-deep"], Blush: ["--blush", "--white", "--blush-deep"],
  Silk: ["--dot-maroon", "--dot-rust", "--zari"], Cotton: ["--dot-indigo", "--dot-indigo", "--white"], Linen: ["--dot-olive", "--dot-sage", "--dot-ivory"],
};

const VERTEX = `#version 300 es
in vec2 at; void main() { gl_Position = vec4(at, 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size, from; uniform float time, wipe; uniform ivec2 kinds; uniform vec3 tones[6]; uniform vec3 touch[4]; uniform vec3 press; uniform vec2 light;
out vec4 colour;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
mat2 turn(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
/* 1 inside a shape, 0 outside, with an edge about one pixel wide */
float ink(float d) { return clamp(.5 - d * size.x * .8, 0., 1.); }

/* How high the cloth stands at a point. Silk falls in long deep folds, cotton in small light ones, linen in few, with creases. */
float height(vec2 p, int kind) {
  float h, t = time;
  if (kind == 0) {
    vec2 q = turn(-.42) * p;
    q.x += .075 * sin(q.y * 2.6 + t * .55) + .04 * sin(q.y * 5.3 - t * .4 + 1.7) + .06 * noise(q * vec2(1.4, 1.) + t * .06);
    float a = sin(q.x * 9.5 + .7), b = sin(q.x * 17. + sin(q.y * 1.9 + t * .3) * 1.4 + 2.1);
    h = .052 * (a + .28 * a * a) + .017 * b + .012 * sin(q.x * 31. + q.y * 2.2 - t * .5);
  } else if (kind == 1 || kind == 4) {
    vec2 q = turn(.24) * p;
    q.x += .06 * sin(q.y * 3.7 - t * .8) + .07 * noise(q * 2. + t * .1);
    float a = sin(q.x * 11. + t * .25), b = sin(q.x * 23. - q.y * 5. + t * .7);
    h = .044 * (a + .30 * a * a) + .013 * b + .012 * sin(q.y * 7. + q.x * 5. - t * .6) + .006 * noise(q * 10. + t * .15);
  } else if (kind == 3) {
    /* Satin gathered far above the right corner, so its folds open out across the screen */
    vec2 q = p - vec2(1.16, -.40); float far = length(q), a = atan(q.x, q.y);
    a += .060 * sin(far * 4.6 + t * .22) + .11 * noise(q * vec2(1.7, 2.1) + t * .035) + .018 * sin(far * 11. - t * .3 + a * 5.);
    float wide = sin(a * 17. + .2 + t * .05), mid = sin(a * 37. + sin(far * 3. + t * .16) * 1.5 + 1.9), fine = sin(a * 71. + far * 7. - t * .2);
    h = far * (.050 * (wide + .42 * wide * wide) + .0165 * mid * (1.3 + wide) + .0040 * fine);
    h += .026 * noise(q * 3.1 + vec2(t * .05, 4.)) - .012 * sin(far * 8. - a * 9. + t * .15);
  } else {
    vec2 q = turn(-.16) * p;
    float a = sin(q.x * 8.4 + .3 * sin(t * .5) + noise(q * 1.5 + t * .05) * 2.6);
    h = .044 * (a + .3 * a * a) + .012 * sin(q.x * 17. + q.y * 4. + t * .35);
    /* Creases: long soft ridges that cross */
    float r = 1. - abs(2. * noise(turn(.5) * q * vec2(3.4, 1.5) + 7.) - 1.), k = 1. - abs(2. * noise(turn(-.8) * q * vec2(4.2, 1.7) + 3.) - 1.);
    h += .013 * pow(r, 7.) + .010 * pow(k, 9.) + .006 * noise(q * 12.);
  }
  /* A touch pushes the cloth in and a wave runs out from it. The mouse presses softly wherever it is. */
  for (int i = 0; i < 4; i++) { float d = distance(p, touch[i].xy), age = touch[i].z; if (age < 3.) { float r = d - age * .42; h += .030 * exp(-age * 1.7) * exp(-r * r * 90.) * cos(r * 34.); } }
  float d = distance(p, press.xy); h -= press.z * .040 * exp(-d * d * 34.);
  return h;
}

float flower(vec2 q, float r, float n) { float a = atan(q.y, q.x); return length(q) - r * (.62 + .38 * abs(cos(a * n * .5))); }
/* Gold lines with a comb of temple spires, a chain of diamonds and a woven lattice: the border of a Kanchipuram saree */
float border(vec2 p) {
  float x = p.x, g = 0.;
  float y = abs(fract(p.y / .062) - .5) * .062;
  g = max(g, ink(max(x - .072, (.072 - x) * .43 - .031 + y)));
  g = max(g, ink(abs(x - .080) - .0035)); g = max(g, ink(abs(x - .092) - .0016));
  vec2 c = vec2(x - .118, (fract(p.y / .036) - .5) * .036); float m = abs(c.x) * .9 + abs(c.y); g = max(g, ink(m - .0155) - ink(m - .0095) + ink(m - .005));
  g = max(g, ink(abs(x - .144) - .0016)); g = max(g, ink(abs(x - .156) - .0035));
  if (x > .168 && x < .318) {
    vec2 l = vec2(x - .243, p.y) / .030; l = turn(.7854) * l; vec2 k = abs(fract(l) - .5);
    float w = max(k.x, k.y); g = max(g, ink((.43 - w) * .03)); g = max(g, ink(flower(fract(l) - .5, .27, 4.) * .03));
  }
  g = max(g, ink(abs(x - .330) - .0035)); g = max(g, ink(abs(x - .342) - .0016)); g = max(g, ink(abs(x - .372) - .020));
  return clamp(g, 0., 1.);
}

/* The cloth itself, laid flat: how much of the motif is here */
float pattern(vec2 p, int kind) {
  if (kind == 0) {
    float edge = p.x - .60;
    if (edge > -.002) return border(vec2(edge, p.y));
    vec2 g = p / vec2(.150, .172); g.y += mod(floor(g.x), 2.) * .5; vec2 q = (fract(g) - .5) * vec2(.150, .172);
    if ((floor(g.x) + 1.) * .150 > .60) return 0.;
    float m = ink(flower(q, .0165, 8.)) - ink(length(q) - .0062) + ink(length(q) - .0032);
    vec2 s = abs(q); return max(m, ink(abs(length(q) - .0225) - .0011) * step(.35, fract(atan(q.y, q.x) * 16. / 6.2832)));
  }
  if (kind == 1) {
    vec2 cell = vec2(.158, .205), g = p / cell; g.y += mod(floor(g.x), 2.) * .5; vec2 id = floor(g), q = (fract(g) - .5) * cell; q.y = -q.y;
    /* Printed by hand: each block sits a little differently, and the colour does not cover evenly */
    q += (vec2(hash(id), hash(id + 9.)) - .5) * .004; q = turn((hash(id + 3.) - .5) * .12) * q;
    vec2 f = q - vec2(.004, .034); float r = length(f), m = ink(flower(f, .036, 7.)) - ink(abs(r - .0165) - .0018) - ink(abs(r - .0095) - .0014) - ink(r - .0030);
    q.x -= .012 * sin(q.y * 26.); m = max(m, ink(max(abs(q.x) - .0017, abs(q.y + .036) - .042)));
    for (int i = 0; i < 4; i++) { float s = i < 2 ? -1. : 1., k = i % 2 == 0 ? 0. : 1.; vec2 l = turn(s * (.85 - .15 * k)) * (q - vec2(s * .019, -.018 - .036 * k - .009 * s)); float o = length(l * vec2(2.6 - .5 * k, 1.)) - .0195; m = max(m, ink(o) - ink(abs(l.x) - .0011) - ink(abs(o + .0062) - .0010)); }
    m = max(m, ink(flower(q - vec2(.062, -.004), .0085, 4.)));
    return clamp(m, 0., 1.) * (.78 + .22 * noise(p * 240.));
  }
  return 0.;
}

vec3 cloth(vec2 p, int slot) {
  int kind = slot == 0 ? kinds.x : kinds.y; vec3 base = tones[slot * 3], across = tones[slot * 3 + 1], motif = tones[slot * 3 + 2];
  const float e = .0022;
  float h = height(p, kind), hx = height(p + vec2(e, 0), kind), hy = height(p + vec2(0, e), kind);
  vec2 slope = vec2(hx - h, hy - h) / e;
  vec3 n = normalize(vec3(-slope, 1.));
  /* The pattern lies on the cloth, so it bends with the folds */
  vec2 uv = p + slope * (kind == 0 ? .034 : .026);
  float m = pattern(uv, kind);
  vec3 L = normalize(vec3(-.55 + light.x * .5, .62 - light.y * .4, .62)), H = normalize(L + vec3(0, 0, 1));
  float lit = dot(n, L), low = smoothstep(-.075, .06, h);
  /* Threads run down and across. Light glides along them. */
  vec3 T = normalize(vec3(1, 0, slope.x)), B = normalize(vec3(0, 1, slope.y));
  float down = sqrt(max(0., 1. - pow(dot(B, H), 2.))), over = sqrt(max(0., 1. - pow(dot(T, H), 2.)));
  vec2 fibre = vec2(noise(vec2(uv.x * 900., uv.y * 40.)), noise(vec2(uv.x * 40., uv.y * 900.)));
  vec3 c;
  if (kind == 0) {
    /* Shot silk: threads of two colours, so a fold turns from one to the other */
    vec3 shot = mix(base * vec3(.86, .46, .56), across * vec3(1.10, .50, .42), clamp(.02 + .50 * pow(1. - n.z, .7) + .28 * n.x, 0., .55));
    c = shot * (.10 + 1.05 * max(0., lit * .66 + .26)) * mix(.34, 1., low);
    c += mix(shot * 2.4, vec3(1., .74, .62), .10) * (.50 * pow(over, 22.) + .22 * pow(down, 44.)) * (.80 + .40 * fibre.y) * mix(.4, 1., low);
    float glint = .55 + .9 * fibre.x * fibre.y + .25 * noise(uv * 1500.);
    vec3 gold = motif * (.14 + .80 * max(0., lit * .7 + .22)) * mix(.42, 1., low) + mix(motif, vec3(1), .40) * (.95 * pow(over, 34.) + .55 * pow(down, 60.)) * glint;
    c = mix(c, gold, m);
  } else if (kind == 1) {
    float w = .88 + .14 * fibre.x + .10 * fibre.y;
    c = mix(base * vec3(.62, .84, .72), motif * vec3(.86, .85, .80), m) * w * (.08 + 1.20 * max(0., lit * .92 + .04)) * mix(.40, 1., low);
  } else if (kind == 4) {
    c = base * (.90 + .12 * fibre.x + .08 * fibre.y) * (.16 + 1.06 * max(0., lit * .90 + .08)) * mix(.50, 1., low);
  } else if (kind == 3) {
    /* Words stand on it, so it keeps to its own colours: its shade in the folds, its light on the ridges, and nothing beyond them */
    float body = smoothstep(.10, .80, lit * .84 + .10), sheen = .80 * pow(over, 20.) + .46 * pow(down, 42.);
    c = mix(motif, base, body * mix(.34, 1., low));
    c = mix(c, across, clamp(sheen * (.94 + .12 * fibre.y) * mix(.08, 1., low), 0., .72));
    return c;
  } else {
    /* Flax is uneven: thick and thin threads show both ways */
    float a = noise(vec2(uv.x * 330., uv.y * 9.)), b = noise(vec2(uv.x * 7., uv.y * 330.)), k = noise(vec2(uv.x * 140., uv.y * 3.));
    c = mix(base, across, .10 + .40 * (a * .5 + b * .5) + .16 * (k - .5)) * (.80 + .26 * a * b + .14 * fibre.x);
    c *= (.10 + 1.16 * max(0., lit * .86 + .10)) * mix(.44, 1., low);
    c += motif * .022 * pow(over, 6.);
  }
  return c;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / size.x;
  if (kinds.y == 3) {
    /* It fills its place as a picture 16 by 9 would, so the still one underneath fits it exactly. The next colour runs out from where it was asked for. */
    float across = max(size.x, size.y * 16. / 9.); p = (p * size.x - size * .5) / across + vec2(.5, .28125);
    float d = distance(p, from) - wipe * 1.35 + .03 * sin(atan(p.y - from.y, p.x - from.x) * 5. + time * 2.) * wipe;
    vec3 c = wipe < 1. && d > 0. ? cloth(p, 0) : cloth(p, 1);
    if (wipe < 1.) c *= 1. - .35 * smoothstep(.06, 0., abs(d));
    colour = vec4(pow(c, vec3(1. / 2.2)), 1.); return;
  }
  float line = wipe * (size.y / size.x + .12) - .06 + .018 * sin(p.x * 7. + time);
  /* The next cloth comes down over the one before */
  vec3 c = p.y < line ? cloth(p, 1) : cloth(p, 0);
  if (wipe < 1.) c *= 1. - .55 * smoothstep(.05, 0., p.y - line) * step(line, p.y);
  c = c * (1. + c * .12) / (1. + c * .35);
  colour = vec4(pow(c * 1.28, vec3(1. / 2.2)), 1.);
}`;

const linear = (v: number) => (v / 255) ** 2.2;
/** A colour from tokens.css as three numbers from 0 to 1, for working with light. */
function tone(name: string) {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const full = hex.length === 4 ? hex.replace(/[^#]/g, "$&$&") : hex;
  return [1, 3, 5].map((i) => linear(parseInt(full.slice(i, i + 2), 16)));
}

/** The three colours of a cloth. Plain ones are worked out from one colour: what it shows in the light, and its shade. */
function tonesOf(kind: Kind) {
  const [, of, shade] = /^(\w+) in (.+)$/.exec(kind) ?? [];
  if (!of) return COLOURS[kind as Exclude<Kind, PlainKind>].flatMap(tone);
  const base = tone(`--dot-${shade}`), pale = base[0] + base[1] + base[2] > 1.4;
  /* Brighter in its own colour. Mixed with light from outside, maroon would lose it. */
  const lit = base.map((v) => (pale ? v + (1 - v) * 0.6 : Math.min(1, v * 2.7 + 0.03))), dark = base.map((v) => v * (pale ? 0.5 : 0.22));
  return [base, lit, of === "Linen" ? tone("--dot-ivory") : dark].flat();
}

export type ClothView = { /** Uncovers another cloth. Satin spreads from a place, in parts of the width from the top left. */ show(kind: Kind, at?: { x: number; y: number }): void; /** A gust: 0 to 1. */ stir(strength: number): void; /** A touch, in parts of the width from the top left. */ touch(x: number, y: number): void; /** The mouse over it, or null when it leaves. */ hold(at: { x: number; y: number } | null): void; pause(paused: boolean): void; end(): void };

/** Draws on this canvas. Gives null when the browser cannot, so that whatever lies under it stays visible. `onStop` is called if it has to give up later. */
export async function weave(canvas: HTMLCanvasElement, first: Kind, onStop: () => void): Promise<ClothView | null> {
  const gl = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true, alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
  if (!gl) return null;
  /* Without a graphics chip the main processor would have to draw it, and the page would halt: then the picture stays. Not every browser refuses by itself. */
  const about = gl.getExtension("WEBGL_debug_renderer_info"), chip = String(gl.getParameter(about ? about.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(chip)) { gl.getExtension("WEBGL_lose_context")?.loseContext(); return null; }
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s); if (process.env.NODE_ENV !== "production" && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); }
  gl.linkProgram(program);
  /* The chip gets time to prepare, so the page does not halt while someone scrolls */
  const later = gl.getExtension("KHR_parallel_shader_compile");
  while (later && !gl.isContextLost() && !gl.getProgramParameter(program, later.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 30));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(program, "at")); gl.vertexAttribPointer(gl.getAttribLocation(program, "at"), 2, gl.FLOAT, false, 0, 0);
  const u = (name: string) => gl.getUniformLocation(program, name);
  const at = { size: u("size"), time: u("time"), wipe: u("wipe"), kinds: u("kinds"), tones: u("tones"), touch: u("touch"), press: u("press"), light: u("light"), from: u("from") };

  let from = first, to = first, origin = { x: 0.5, y: 0.3 }, wipe = 1, time = 4, energy = 0, frame = 0, last = 0, paused = false, over = false;
  const touches = Array.from({ length: 4 }, () => ({ x: 0, y: 0, age: 9 }));
  const press = { x: 0.5, y: 0.5, z: 0, toX: 0.5, toY: 0.5, toZ: 0 };
  /* Sharp where the device can keep up. Slow frames take a step down, and on the last step it stands still. */
  /* Satin covers the whole screen and has no pattern, so it needs fewer dots, and it takes longer to come to rest. */
  const satin = number(first) === 3;
  const steps = (satin ? [Math.min(devicePixelRatio || 1, 1), 0.7, 0.5] : [Math.min(devicePixelRatio || 1, 1.5), 1, 0.7]).filter((s, i, all) => !i || s < all[i - 1]);
  let step = 0, slow = 0, still = false;

  /* Satin fills its place as a picture 16 by 9 would, so a place on the screen is another place on the cloth. */
  const onCloth = (x: number, y: number) => {
    if (number(to) !== 3) return { x, y };
    const w = canvas.clientWidth, h = canvas.clientHeight, across = Math.max(w, h * 16 / 9);
    return { x: (x * w - w / 2) / across + 0.5, y: (y * w - h / 2) / across + 0.28125 };
  };
  const paint = () => {
    const w = Math.max(1, Math.round(canvas.clientWidth * steps[step])), h = Math.max(1, Math.round(canvas.clientHeight * steps[step]));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(at.size, w, h); gl.uniform1f(at.time, time); gl.uniform1f(at.wipe, wipe);
    gl.uniform2i(at.kinds, number(from), number(to)); gl.uniform2f(at.from, origin.x, origin.y);
    gl.uniform3fv(at.tones, [from, to].flatMap(tonesOf));
    gl.uniform3fv(at.touch, touches.flatMap((t) => [t.x, t.y, t.age]));
    gl.uniform3f(at.press, press.x, press.y, press.z); gl.uniform2f(at.light, press.z * (press.x - 0.5) * 2, press.z * (press.y - 0.5) * 2);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = (now: number) => {
    const gap = last ? now - last : 16, dt = Math.min(0.05, gap / 1000);
    last = now;
    /* A very slow frame counts for more, so a weak device does not stutter for long */
    if (gap > 45) slow += gap > 120 ? 4 : 1; else slow = Math.max(0, slow - 0.5);
    if (slow > 12) { slow = 0; if (step < steps.length - 1) step += 1; else still = true; }
    energy *= Math.exp(-dt * (satin ? 0.28 : 0.75)); time += dt * (0.12 + (satin ? 1.5 : 2.1) * energy) * Math.min(1, energy * 8);
    touches.forEach((t) => { t.age += dt; });
    const ease = 1 - Math.exp(-dt * 7);
    press.x += (press.toX - press.x) * ease; press.y += (press.toY - press.y) * ease; press.z += (press.toZ - press.z) * ease;
    if (wipe < 1) { wipe = Math.min(1, wipe + dt / 0.9); if (wipe === 1) from = to; }
    if (still) { wipe = 1; from = to; }
    paint();
    const busy = energy > 0.012 || wipe < 1 || touches.some((t) => t.age < 3) || Math.abs(press.toZ - press.z) + Math.abs(press.toX - press.x) + Math.abs(press.toY - press.y) > 0.004;
    frame = busy && !paused && !over && !still ? requestAnimationFrame(tick) : 0;
  };
  const go = () => { if (!frame && !paused && !over) { last = 0; if (still) { wipe = 1; from = to; paint(); } else frame = requestAnimationFrame(tick); } };
  const lost = (e: Event) => { e.preventDefault(); over = true; cancelAnimationFrame(frame); onStop(); };
  canvas.addEventListener("webglcontextlost", lost);
  const sized = new ResizeObserver(() => { if (!frame && !over) paint(); });
  sized.observe(canvas);

  return {
    show(kind, at) { if (kind === to) return; if (at) origin = onCloth(at.x, at.y); from = wipe > 0.5 ? to : from; to = kind; wipe = 0; energy = Math.max(energy, 0.6); go(); },
    stir(strength) { energy = Math.min(1, Math.max(energy, strength)); go(); },
    touch(x0, y0) { const { x, y } = onCloth(x0, y0), t = touches.reduce((a, b) => (b.age > a.age ? b : a)); t.x = x; t.y = y; t.age = 0; energy = Math.max(energy, 0.35); go(); },
    hold(at) { const p = at && onCloth(at.x, at.y); if (p) { if (press.z < 0.02) { press.x = p.x; press.y = p.y; } press.toX = p.x; press.toY = p.y; } press.toZ = p ? 1 : 0; go(); },
    pause(p) { paused = p; if (p) { cancelAnimationFrame(frame); frame = 0; } else go(); },
    end() { over = true; cancelAnimationFrame(frame); sized.disconnect(); canvas.removeEventListener("webglcontextlost", lost); gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
