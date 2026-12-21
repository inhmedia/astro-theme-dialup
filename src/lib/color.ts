/**
 * Small colour helpers shared by the badge renderer, the badge endpoints
 * and the demo-art script.
 *
 * The theme's colours live in `src/styles/tokens.css` as OKLCH. Inline SVG
 * in the page could use them directly, but an 88x31 badge that other people
 * hotlink as an <img>, or that sharp rasterises to PNG, needs plain sRGB hex.
 * These functions turn a token's OKLCH value into that hex at build time.
 *
 * Plain TypeScript with no imports, so Node can run it directly
 * (type stripping) from `scripts/`.
 */

type Rgb = [number, number, number];

const toLinear = (c: number): number =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;

const toGamma = (c: number): number =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;

function oklabToLinearRgb(L: number, a: number, b: number): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const inGamut = (rgb: Rgb): boolean => rgb.every((c) => c >= -0.0001 && c <= 1.0001);

/** OKLCH (L 0–1, C, H in degrees) to sRGB channels 0–1. Out-of-gamut colours lose chroma, not hue. */
export function oklchToRgb(L: number, C: number, H: number): Rgb {
  const rad = (H * Math.PI) / 180;
  const lab = (c: number) => oklabToLinearRgb(L, c * Math.cos(rad), c * Math.sin(rad));
  let rgb = lab(C);
  if (!inGamut(rgb)) {
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(lab(mid))) lo = mid;
      else hi = mid;
    }
    rgb = lab(lo);
  }
  return rgb.map((c) => Math.min(1, Math.max(0, toGamma(c)))) as Rgb;
}

/** sRGB hex to OKLCH (L 0–1, C, H in degrees). */
export function hexToOklch(hex: string): [number, number, number] {
  const n = hex.replace('#', '');
  const full = n.length === 3 ? [...n].map((ch) => ch + ch).join('') : n;
  const [r, g, b] = [0, 2, 4].map((i) => toLinear(parseInt(full.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(A, B);
  const H = ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
  return [L, C, H];
}

const hex2 = (c: number): string => Math.round(c * 255).toString(16).padStart(2, '0');

/**
 * Turn a CSS colour string into sRGB hex. Understands `oklch(L C H)` (L as a
 * percentage or 0–1) and hex. Anything else is returned unchanged, so a
 * browser can still make sense of it.
 */
export function toHex(value: string): string {
  const v = value.trim();
  if (v.startsWith('#')) return v.toLowerCase();
  const m = v.match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*\)$/i);
  if (!m) return v;
  const L = m[2] === '%' ? Number(m[1]) / 100 : Number(m[1]);
  const [r, g, b] = oklchToRgb(L, Number(m[3]), Number(m[4]));
  return `#${hex2(r)}${hex2(g)}${hex2(b)}`;
}

/**
 * Lighten (positive delta) or darken (negative) a hex colour in OKLCH, keeping
 * its hue. Used to derive a badge's bevel highlight and shadow from its fill.
 */
export function shiftLightness(hex: string, delta: number): string {
  if (!/^#[0-9a-f]{3,6}$/i.test(hex)) return hex;
  const [L, C, H] = hexToOklch(hex);
  const next = Math.min(0.99, Math.max(0.2, L + delta));
  const [r, g, b] = oklchToRgb(next, C, H);
  return `#${hex2(r)}${hex2(g)}${hex2(b)}`;
}

/**
 * Read every `--name: value;` custom property out of a stylesheet. Used to
 * look up tokens.css values by name, so badge colours have one source of truth.
 */
export function parseTokens(css: string): Map<string, string> {
  const tokens = new Map<string, string>();
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, name, value] of withoutComments.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
    if (!tokens.has(name)) tokens.set(name, value.trim());
  }
  return tokens;
}

/**
 * Resolve a badge colour. A bare token name (`web-navy`, `color-paper`)
 * is looked up in tokens.css, following `var(--x)` references; anything that
 * looks like a CSS colour is used as given. Always returns hex where it can.
 */
export function resolveColor(nameOrValue: string, tokens: Map<string, string>): string {
  let value = nameOrValue.trim();
  for (let depth = 0; depth < 6; depth++) {
    const ref = value.match(/^var\(\s*--([\w-]+)\s*\)$/);
    const name = ref ? ref[1] : /^[a-z][\w-]*$/i.test(value) ? value.replace(/^--/, '') : null;
    if (!name) break;
    const next = tokens.get(name);
    if (!next) throw new Error(`Dialup: no colour token named --${name} in src/styles/tokens.css`);
    value = next;
  }
  return toHex(value);
}
