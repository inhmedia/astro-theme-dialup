#!/usr/bin/env node
/**
 * Dialup demo art. Draws every image the demo ships with, from code:
 *
 *   src/assets/projects/*.png   pixel-art project thumbnails (demo only)
 *   public/badges/bench-ring.png  an example "user-supplied" 88x31 PNG
 *   public/favicon.svg          a 16x16 pixel monitor
 *   public/og-default.png       the default 1200x630 Open Graph image
 *
 * Colours come from src/styles/tokens.css by name, text from the badge
 * pixel font, and the site name from src/site.config.ts.
 *
 *   npm run art          redraw everything
 *   npm run art -- og    redraw only the Open Graph image (after renaming your site)
 *
 * Needs Node 22.18+ (it imports the theme's TypeScript files directly).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { renderBadgeSvg } from '../src/lib/badge.ts';
import { parseTokens, resolveColor } from '../src/lib/color.ts';
import { measureText, textPath, textRows } from '../src/lib/pixel-font.ts';
import { site } from '../src/site.config.ts';

const root = new URL('../', import.meta.url);
const tokens = parseTokens(readFileSync(new URL('src/styles/tokens.css', root), 'utf8'));
const color = (name) => resolveColor(name, tokens);
const C = Object.fromEntries(
  [
    'web-black', 'web-white', 'web-gray', 'web-silver', 'web-navy', 'web-blue', 'web-teal',
    'web-green', 'web-lime', 'web-olive', 'web-yellow', 'web-maroon', 'web-red', 'web-purple',
    'art-beige', 'art-beige-lo', 'art-beige-hi', 'art-phosphor',
    'color-paper', 'color-ink', 'color-muted', 'color-silver-lo', 'color-silver-hi', 'color-link',
  ].map((name) => [name.replace(/^(web|art|color)-/, ''), color(name)]),
);

/** Absolute file path for a project path, creating its folder. */
const fsPath = (path) => {
  const url = new URL(path, root);
  mkdirSync(new URL('./', url), { recursive: true });
  return fileURLToPath(url);
};

/* ---------- A tiny pixel canvas ---------- */

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
/** Ordered dithering: pick `b` over `a` for roughly `t` (0–1) of the pixels. */
const dither = (x, y, t, a, b) => ((BAYER[y & 3][x & 3] + 0.5) / 16 < t ? b : a);

/** A seeded random generator, so the art is identical on every run. */
const seeded = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);

class Grid {
  constructor(w, h, fill) {
    this.w = w;
    this.h = h;
    this.px = new Array(w * h).fill(fill);
  }
  set(x, y, c) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c;
  }
  get(x, y) {
    return this.px[y * this.w + x];
  }
  /** Fill a rectangle with a colour, or with fn(x, y) → colour. */
  rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, typeof c === 'function' ? c(i, j) : c);
  }
  /** A vertical gradient between two colours, dithered. */
  gradient(x, y, w, h, top, bottom) {
    this.rect(x, y, w, h, (i, j) => dither(i, j, (j - y) / Math.max(1, h - 1), top, bottom));
  }
  /** A raised box: outline, face, light top-left edge, dark bottom-right edge. */
  box(x, y, w, h, face, hi, lo, outline = C.black) {
    this.rect(x, y, w, h, outline);
    this.rect(x + 1, y + 1, w - 2, h - 2, face);
    this.rect(x + 1, y + 1, w - 2, 1, hi);
    this.rect(x + 1, y + 1, 1, h - 2, hi);
    this.rect(x + 1, y + h - 2, w - 2, 1, lo);
    this.rect(x + w - 2, y + 1, 1, h - 2, lo);
  }
  circle(cx, cy, r, c) {
    for (let j = Math.floor(cy - r); j <= cy + r; j++)
      for (let i = Math.floor(cx - r); i <= cx + r; i++)
        if ((i - cx) ** 2 + (j - cy) ** 2 <= r * r) this.set(i, j, typeof c === 'function' ? c(i, j) : c);
  }
  text(str, x, y, c) {
    textRows(str).forEach((row, j) => [...row].forEach((p, i) => p === '#' && this.set(x + i, y + j, c)));
  }
  async png(path, scale) {
    const raw = Buffer.alloc(this.w * this.h * 3);
    this.px.forEach((hex, i) => {
      raw[i * 3] = parseInt(hex.slice(1, 3), 16);
      raw[i * 3 + 1] = parseInt(hex.slice(3, 5), 16);
      raw[i * 3 + 2] = parseInt(hex.slice(5, 7), 16);
    });
    await sharp(raw, { raw: { width: this.w, height: this.h, channels: 3 } })
      .resize(this.w * scale, this.h * scale, { kernel: sharp.kernel.nearest })
      .png({ palette: true, compressionLevel: 9, effort: 10 })
      .toFile(fsPath(path));
  }
  svg() {
    const paths = new Map();
    for (let y = 0; y < this.h; y++) {
      let x = 0;
      while (x < this.w) {
        const c = this.get(x, y);
        const start = x;
        while (x < this.w && this.get(x, y) === c) x++;
        paths.set(c, (paths.get(c) ?? '') + `M${start} ${y}h${x - start}v1h-${x - start}z`);
      }
    }
    const body = [...paths].map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h}" shape-rendering="crispEdges">${body}</svg>\n`;
  }
}

/* ---------- Project thumbnails: 80x60, drawn at 8x ---------- */

const W = 80;
const H = 60;
const SCALE = 8;
/** Bench-top wood: maroon with olive grain every third row. */
const wood = (i, j) => dither(i, j, j % 3 === 0 ? 0.6 : 0.2, C.maroon, C.olive);

function tower() {
  const g = new Grid(W, H, C.navy);
  g.gradient(0, 0, W, 44, C.navy, C.teal);
  g.rect(0, 44, W, 16, wood);
  g.rect(0, 44, W, 1, C['beige-lo']);
  // Two donor towers in the back, dark and dead.
  for (const [x, y] of [[7, 16], [57, 20]]) {
    g.box(x, y, 16, 28, C.gray, C.silver, C.black);
    g.rect(x + 3, y + 4, 10, 2, C.black);
    g.rect(x + 3, y + 8, 10, 2, C.black);
  }
  // The one that works.
  g.box(29, 6, 22, 40, C.beige, C['beige-hi'], C['beige-lo']);
  for (const y of [10, 15]) {
    g.rect(32, y, 16, 4, C['beige-hi']);
    g.rect(34, y + 2, 12, 1, C.black);
  }
  g.rect(35, 21, 10, 3, C['beige-hi']);
  g.rect(36, 22, 7, 1, C.black);
  g.rect(32, 27, 9, 7, C.black);
  g.text('66', 33, 28, C.red);
  g.rect(43, 28, 2, 1, C.lime);
  g.rect(46, 28, 2, 1, C.yellow);
  g.box(42, 32, 6, 4, C['beige-lo'], C['beige-hi'], C.black);
  for (const y of [39, 41, 43]) g.rect(32, y, 16, 1, C['beige-lo']);
  g.rect(29, 46, 22, 1, C.black);
  return g;
}

function allInOne() {
  const g = new Grid(W, H, C.navy);
  g.gradient(0, 0, W, 48, C.purple, C.navy);
  g.rect(0, 48, W, 12, (i, j) => dither(i, j, 0.35, C.beige, C['beige-lo']));
  g.box(26, 6, 28, 42, C.beige, C['beige-hi'], C['beige-lo']);
  g.rect(29, 9, 22, 22, C['beige-lo']);
  g.rect(30, 10, 20, 20, C.black);
  for (const [y, w] of [[13, 12], [16, 8], [19, 14], [22, 6]]) g.rect(32, y, w, 1, C.silver);
  g.rect(39, 22, 2, 2, C.white);
  g.rect(40, 37, 9, 1, C.black);
  g.rect(29, 41, 5, 1, C['beige-lo']);
  g.rect(28, 47, 24, 2, C['beige-lo']);
  // Capacitors on the desk; the one on the right has leaked.
  for (const [x, top] of [[9, C.silver], [15, C.silver], [62, C.maroon]]) {
    g.rect(x, 46, 4, 7, C.navy);
    g.rect(x, 46, 4, 1, top);
    g.rect(x + 1, 47, 1, 6, C.blue);
    g.rect(x + 1, 53, 1, 2, C.gray);
    g.rect(x + 2, 53, 1, 2, C.gray);
  }
  g.rect(60, 55, 9, 1, C.olive);
  g.rect(61, 56, 6, 1, C.olive);
  return g;
}

function ditherBooth() {
  const g = new Grid(W, H, C.black);
  // A floor that fades up out of the dark, with a few receding lines.
  g.gradient(0, 40, W, 20, C.black, C.navy);
  for (const y of [42, 45, 49, 54]) g.rect(0, y, W, 1, C.teal);
  // Shadow, then a sphere lit from the top left, in five dithered steps.
  for (let y = 43; y <= 49; y++)
    for (let x = 26; x <= 62; x++) if (((x - 44) / 17) ** 2 + ((y - 46) / 3) ** 2 <= 1) g.set(x, y, C.black);
  const ramp = [C.black, C.maroon, C.red, C.yellow, C.white];
  g.circle(40, 25, 17, (x, y) => {
    const d = Math.hypot(x - 33, y - 18) / 30;
    const v = Math.max(0, Math.min(3.999, (1 - d) * 4.4 - 0.2));
    const base = Math.floor(v);
    return dither(x, y, v - base, ramp[base], ramp[base + 1]);
  });
  return g;
}

function modemSong() {
  const g = new Grid(W, H, C.black);
  for (let x = 4; x < W; x += 8) g.rect(x, 0, 1, H, C.navy);
  for (let y = 6; y < H; y += 8) g.rect(0, y, W, 1, C.navy);
  g.text('56K', 4, 3, C.yellow);
  const rand = seeded(1999);
  let prev = 32;
  for (let x = 2; x < W - 2; x++) {
    let y;
    if (x < 26) y = 32 + Math.round(9 * Math.sin(x / 2.6));
    else if (x < 50) y = 32 + (Math.floor(x / 3) % 2 ? -7 : 7);
    else y = 32 + Math.round((rand() - 0.5) * 22 * Math.sin(((x - 50) / 28) * Math.PI));
    const [a, b] = prev < y ? [prev, y] : [y, prev];
    g.rect(x, a, 1, b - a + 1, C.phosphor);
    prev = y;
  }
  g.rect(2, 50, W - 4, 1, C.teal);
  return g;
}

function floppies() {
  const g = new Grid(W, H, C.navy);
  g.gradient(0, 0, W, 46, C.teal, C.navy);
  const disk = (x, y, body) => {
    g.rect(x, y, 20, 20, C.black);
    g.rect(x + 1, y + 1, 18, 18, body);
    g.rect(x + 6, y + 1, 10, 7, C.silver);
    g.rect(x + 12, y + 2, 2, 5, C.gray);
    g.rect(x + 3, y + 11, 14, 8, C.white);
    g.rect(x + 5, y + 13, 10, 1, C.silver);
    g.rect(x + 5, y + 15, 7, 1, C.silver);
    g.rect(x + 1, y + 17, 2, 2, C.black);
  };
  disk(8, 22, C.maroon);
  disk(22, 16, C.black);
  disk(37, 12, C.navy);
  disk(52, 19, C.olive);
  // The shoebox they came out of.
  g.box(4, 40, 72, 20, C['beige-lo'], C['beige-hi'], C.olive);
  g.rect(5, 44, 70, 1, C.olive);
  return g;
}

function benchPsu() {
  const g = new Grid(W, H, C.navy);
  g.gradient(0, 0, W, 46, C.navy, C.teal);
  g.rect(0, 46, W, 14, wood);
  g.rect(0, 46, W, 1, C['beige-lo']);
  g.box(10, 12, 60, 35, C.silver, C.white, C.gray);
  g.rect(14, 16, 24, 11, C.black);
  g.text('12.0', 19, 19, C.red);
  for (const [x, label] of [[49, 'V'], [61, 'A']]) {
    g.circle(x, 21, 4.5, C.black);
    g.set(x, 18, C.white);
    g.text(label, x - 1, 27, C.black);
  }
  g.circle(19.5, 38.5, 2.5, C.red);
  g.circle(28.5, 38.5, 2.5, C.black);
  g.circle(37.5, 38.5, 2.5, C.green);
  g.rect(53, 35, 11, 7, C.black);
  g.rect(54, 36, 9, 3, C.red);
  g.rect(10, 47, 60, 1, C.black);
  return g;
}

/* ---------- The example user-supplied badge ---------- */

function benchRingBadge() {
  const g = new Grid(88, 31, C.black);
  g.rect(1, 1, 86, 29, (x, y) => dither(x, y, x / 86, C.teal, C.navy));
  g.rect(1, 1, 86, 1, C.silver);
  g.rect(1, 1, 1, 29, C.silver);
  // A little chip on the left, legs and all.
  g.rect(6, 9, 11, 13, C.black);
  for (let y = 10; y <= 20; y += 2) {
    g.set(5, y, C.silver);
    g.set(17, y, C.silver);
  }
  g.set(8, 11, C.gray);
  g.text('THE BENCH', 23, 8, C.yellow);
  g.text('RING', 23 + Math.floor((measureText('THE BENCH') - measureText('RING')) / 2), 17, C.white);
  return g;
}

/* ---------- Favicon: a 16x16 monitor ---------- */

function favicon() {
  const g = new Grid(16, 16, 'none');
  g.rect(1, 1, 14, 11, C.black);
  g.rect(2, 2, 12, 9, C.silver);
  g.rect(3, 3, 10, 7, C.navy);
  g.rect(4, 5, 3, 1, C.yellow);
  g.rect(4, 7, 2, 1, C.yellow);
  g.rect(7, 7, 1, 1, C.white);
  g.rect(6, 12, 4, 1, C.black);
  g.rect(4, 13, 8, 2, C.black);
  g.rect(5, 13, 6, 1, C.silver);
  return g;
}

/* ---------- Open Graph image ---------- */

async function ogImage() {
  const width = 1200;
  const height = 630;
  const margin = 80;
  const fitScale = (lines, max) => {
    let s = max;
    while (s > 1 && lines.some((l) => measureText(l) * s > width - margin * 2)) s--;
    return s;
  };
  const title = site.title.toUpperCase();
  const titleScale = fitScale([title], 12);
  const tagLines = site.tagline
    .toUpperCase()
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean)
    .slice(0, 3);
  const tagScale = fitScale(tagLines, 4);
  const host = new URL(site.url).host.toUpperCase();
  const badges = [site.ownBadge, ...site.badges.filter((b) => !b.image)].slice(0, 3);

  let y = 120;
  const parts = [`<path fill="${C.paper}" d="M0 0h${width}v${height}H0z"/>`];
  parts.push(`<path fill="${C.ink}" d="${textPath(title, margin, y, titleScale)}"/>`);
  y += 5 * titleScale + 48;
  for (const line of tagLines) {
    parts.push(`<path fill="${C.muted}" d="${textPath(line, margin, y, tagScale)}"/>`);
    y += 5 * tagScale + 18;
  }
  y += 30;
  parts.push(`<path fill="${C['silver-lo']}" d="M0 ${y}h${width}v3H0z"/>`);
  parts.push(`<path fill="${C['silver-hi']}" d="M0 ${y + 3}h${width}v3H0z"/>`);
  y += 6 + 44;
  badges.forEach((badge, i) => {
    const svg = renderBadgeSvg(badge, tokens, { width: 264, height: 93 });
    parts.push(svg.replace('<svg', `<svg x="${margin + i * (264 + 32)}" y="${y}"`));
  });
  parts.push(`<path fill="${C.link}" d="${textPath(host, margin, height - 70, 3)}"/>`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">${parts.join('')}</svg>`;
  await sharp(Buffer.from(svg)).png({ palette: true, compressionLevel: 9 }).toFile(fsPath('public/og-default.png'));
}

/* ---------- Run ---------- */

const only = process.argv[2];

if (!only || only === 'og') {
  await ogImage();
  console.log('wrote public/og-default.png');
}

if (!only || only === 'demo') {
  const thumbs = {
    'three-towers-one-486': tower,
    'compact-recap': allInOne,
    'dither-booth': ditherBooth,
    'modem-song': modemSong,
    'shoebox-floppies': floppies,
    'bench-supply': benchPsu,
  };
  for (const [name, draw] of Object.entries(thumbs)) {
    await draw().png(`src/assets/projects/${name}.png`, SCALE);
    console.log(`wrote src/assets/projects/${name}.png`);
  }
  await benchRingBadge().png('public/badges/bench-ring.png', 1);
  console.log('wrote public/badges/bench-ring.png');
  writeFileSync(fsPath('public/favicon.svg'), favicon().svg().replace(/<path fill="none"[^>]*\/>/, ''));
  console.log('wrote public/favicon.svg');
}
