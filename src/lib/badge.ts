/**
 * Renders an 88x31 badge (the classic web "button") as SVG markup.
 *
 * One renderer serves the inline badges on every page, the /88x31.svg and
 * /88x31.png files other sites hotlink, and the demo-art script. Colours are
 * resolved from tokens.css by name, so nothing here is a hard-coded colour.
 *
 * Plain TypeScript with explicit `.ts` imports so Node can run it directly.
 */
import { resolveColor, shiftLightness } from './color.ts';
import { GLYPH_HEIGHT, measureText, textPath } from './pixel-font.ts';

export interface BadgeColors {
  /** Each value is a token name from tokens.css (`web-navy`) or a CSS colour (`oklch(…)`, `#hex`). */
  bg?: string;
  fg?: string;
  border?: string;
  /** Bevel highlight. Defaults to a lighter shade of `bg`. */
  light?: string;
  /** Bevel shadow. Defaults to a darker shade of `bg`. */
  shade?: string;
  tagBg?: string;
  tagFg?: string;
}

export interface BadgeConfig {
  /** First line. Caps, digits and basic punctuation; about 16 characters fit. */
  label?: string;
  /** Second, optional line. */
  sublabel?: string;
  /** Optional short block on the left (2–4 characters), e.g. `RSS`. */
  tag?: string;
  colors?: BadgeColors;
  /**
   * Use your own 88x31 GIF or PNG instead of a generated badge. A path under
   * `public/`, e.g. `/badges/my-friend.gif`. Animated GIFs keep animating.
   */
  image?: string;
  /** Where the badge links to. Internal paths (`/rss.xml`) and full URLs both work. */
  href?: string;
  /** Text alternative. Defaults to the label and sublabel. */
  alt?: string;
}

export const BADGE_WIDTH = 88;
export const BADGE_HEIGHT = 31;

const DEFAULT_COLORS: Required<Omit<BadgeColors, 'light' | 'shade'>> = {
  bg: 'badge-bg',
  fg: 'badge-fg',
  border: 'badge-border',
  tagBg: 'badge-tag-bg',
  tagFg: 'badge-tag-fg',
};

const escapeXml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Text alternative for a badge. */
export function badgeAlt(badge: BadgeConfig): string {
  return badge.alt ?? [badge.label, badge.sublabel].filter(Boolean).join(' ').trim();
}

interface RenderOptions {
  /** Rendered size. The drawing is always 88x31; larger sizes scale it up crisply. */
  width?: number;
  height?: number;
  /** Adds a <title> and xmlns, for a standalone .svg file. */
  standalone?: boolean;
  /** Extra attributes for the root <svg>, e.g. `role="img"`. */
  attrs?: Record<string, string>;
  /** Called when text is too wide to fit. */
  warn?: (message: string) => void;
}

export function renderBadgeSvg(
  badge: BadgeConfig,
  tokens: Map<string, string>,
  options: RenderOptions = {},
): string {
  const colors = { ...DEFAULT_COLORS, ...badge.colors };
  const c = (v: string) => resolveColor(v, tokens);
  const bg = c(colors.bg);
  const fg = c(colors.fg);
  const light = badge.colors?.light ? c(badge.colors.light) : shiftLightness(bg, 0.2);
  const shade = badge.colors?.shade ? c(badge.colors.shade) : shiftLightness(bg, -0.2);
  const label = (badge.label ?? '').toUpperCase();
  const sublabel = (badge.sublabel ?? '').toUpperCase();
  const tag = (badge.tag ?? '').toUpperCase();
  const warn = options.warn ?? ((m: string) => console.warn(m));

  const shapes: string[] = [
    // 1px outline, then the face.
    `<path fill="${c(colors.border)}" d="M0 0h88v31H0z"/>`,
    `<path fill="${bg}" d="M1 1h86v29H1z"/>`,
    // Raised bevel: highlight on top and left, shadow on bottom and right.
    `<path fill="${light}" d="M1 1h86v1H2v28H1z"/>`,
    `<path fill="${shade}" d="M86 2h1v28H2v-1h84z"/>`,
  ];

  let areaX = 3;
  if (tag) {
    const tagWidth = Math.max(measureText(tag) + 6, 15);
    shapes.push(`<path fill="${c(colors.tagBg)}" d="M3 3h${tagWidth}v25H3z"/>`);
    const tx = 3 + Math.floor((tagWidth - measureText(tag)) / 2);
    shapes.push(`<path fill="${c(colors.tagFg)}" d="${textPath(tag, tx, 13)}"/>`);
    areaX = 3 + tagWidth + 1;
  }
  const areaWidth = 85 - areaX;

  const lines: { text: string; y: number; scale: number }[] = [];
  if (label && sublabel) {
    lines.push({ text: label, y: 9, scale: 1 }, { text: sublabel, y: 17, scale: 1 });
  } else if (label) {
    // A short single label is drawn at double size, like the chunky buttons of the era.
    const scale = measureText(label) * 2 <= areaWidth ? 2 : 1;
    lines.push({ text: label, y: Math.floor((BADGE_HEIGHT - GLYPH_HEIGHT * scale) / 2), scale });
  }

  let text = '';
  for (const line of lines) {
    const width = measureText(line.text) * line.scale;
    if (width > areaWidth) {
      warn(`Dialup: badge text "${line.text}" is ${width}px wide; ${areaWidth}px fits. Shorten it.`);
    }
    const x = areaX + Math.max(0, Math.floor((areaWidth - width) / 2));
    text += textPath(line.text, x, line.y, line.scale);
  }
  if (text) shapes.push(`<path fill="${fg}" d="${text}"/>`);

  const width = options.width ?? BADGE_WIDTH;
  const height = options.height ?? BADGE_HEIGHT;
  const attrs = Object.entries(options.attrs ?? {})
    .map(([k, v]) => ` ${k}="${escapeXml(v)}"`)
    .join('');
  const ns = options.standalone ? ' xmlns="http://www.w3.org/2000/svg"' : '';
  const title = options.standalone ? `<title>${escapeXml(badgeAlt(badge))}</title>` : '';
  return `<svg${ns} width="${width}" height="${height}" viewBox="0 0 88 31" shape-rendering="crispEdges"${attrs}>${title}${shapes.join('')}</svg>`;
}
