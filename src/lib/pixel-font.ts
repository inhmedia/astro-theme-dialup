/**
 * A 5-pixel-high bitmap face for 88x31 badges.
 *
 * Badges are drawn as SVG squares rather than set in a webfont. That keeps
 * them crisp at 88x31 and self-contained: other sites hotlink the badge as an
 * <img>, and an SVG loaded as an image can't fetch fonts. It also lets sharp
 * rasterise the same SVG to PNG without any fonts installed.
 *
 * Letters are caps only (lowercase input is upper-cased). `#` is an inked
 * pixel, `.` is blank. Each glyph is followed by one blank column.
 */

const GLYPHS: Record<string, readonly string[]> = {
  A: ['.##.', '#..#', '####', '#..#', '#..#'],
  B: ['###.', '#..#', '###.', '#..#', '###.'],
  C: ['.###', '#...', '#...', '#...', '.###'],
  D: ['###.', '#..#', '#..#', '#..#', '###.'],
  E: ['####', '#...', '###.', '#...', '####'],
  F: ['####', '#...', '###.', '#...', '#...'],
  G: ['.###', '#...', '#.##', '#..#', '.###'],
  H: ['#..#', '#..#', '####', '#..#', '#..#'],
  I: ['###', '.#.', '.#.', '.#.', '###'],
  J: ['..##', '...#', '...#', '#..#', '.##.'],
  K: ['#..#', '#.#.', '##..', '#.#.', '#..#'],
  L: ['#...', '#...', '#...', '#...', '####'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
  O: ['.##.', '#..#', '#..#', '#..#', '.##.'],
  P: ['###.', '#..#', '###.', '#...', '#...'],
  Q: ['.##.', '#..#', '#..#', '#.#.', '.#.#'],
  R: ['###.', '#..#', '###.', '#.#.', '#..#'],
  S: ['.###', '#...', '.##.', '...#', '###.'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#..#', '#..#', '#..#', '#..#', '.##.'],
  V: ['#...#', '#...#', '.#.#.', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
  Y: ['#...#', '.#.#.', '..#..', '..#..', '..#..'],
  Z: ['####', '...#', '.##.', '#...', '####'],
  '0': ['###', '#.#', '#.#', '#.#', '###'],
  '1': ['.#.', '##.', '.#.', '.#.', '###'],
  '2': ['##.', '..#', '.#.', '#..', '###'],
  '3': ['##.', '..#', '.#.', '..#', '##.'],
  '4': ['#.#', '#.#', '###', '..#', '..#'],
  '5': ['###', '#..', '##.', '..#', '##.'],
  '6': ['.##', '#..', '###', '#.#', '###'],
  '7': ['###', '..#', '.#.', '.#.', '.#.'],
  '8': ['###', '#.#', '###', '#.#', '###'],
  '9': ['###', '#.#', '###', '..#', '##.'],
  ' ': ['..', '..', '..', '..', '..'],
  '.': ['.', '.', '.', '.', '#'],
  ',': ['.', '.', '.', '#', '#'],
  "'": ['#', '#', '.', '.', '.'],
  '’': ['#', '#', '.', '.', '.'],
  '"': ['#.#', '#.#', '...', '...', '...'],
  '!': ['#', '#', '#', '.', '#'],
  '?': ['##.', '..#', '.#.', '...', '.#.'],
  '-': ['...', '...', '###', '...', '...'],
  '–': ['....', '....', '####', '....', '....'],
  '+': ['...', '.#.', '###', '.#.', '...'],
  '=': ['...', '###', '...', '###', '...'],
  ':': ['.', '#', '.', '#', '.'],
  '/': ['..#', '..#', '.#.', '#..', '#..'],
  '&': ['.#..', '#.#.', '.#..', '#.#.', '.#.#'],
  '(': ['.#', '#.', '#.', '#.', '.#'],
  ')': ['#.', '.#', '.#', '.#', '#.'],
  '*': ['#.#', '.#.', '#.#', '...', '...'],
  '×': ['...', '#.#', '.#.', '#.#', '...'],
  '#': ['.#.#.', '#####', '.#.#.', '#####', '.#.#.'],
  '@': ['.###.', '#.###', '#.#.#', '#.##.', '.###.'],
  '%': ['#..#', '..#.', '.#..', '#...', '#..#'],
  '_': ['...', '...', '...', '...', '###'],
  '<': ['..#', '.#.', '#..', '.#.', '..#'],
  '>': ['#..', '.#.', '..#', '.#.', '#..'],
  '[': ['##', '#.', '#.', '#.', '##'],
  ']': ['##', '.#', '.#', '.#', '##'],
};

export const GLYPH_HEIGHT = 5;

const glyphFor = (ch: string): readonly string[] => GLYPHS[ch.toUpperCase()] ?? GLYPHS['?'];

/** Characters the face can draw. Anything else renders as `?`. */
export const supportedCharacters = Object.keys(GLYPHS).join('');

/** Width in design pixels of `text` at scale 1, without trailing spacing. */
export function measureText(text: string): number {
  if (!text) return 0;
  return [...text].reduce((w, ch) => w + glyphFor(ch)[0].length + 1, 0) - 1;
}

/** `text` as rows of `#` and `.`, for stamping into a pixel grid. */
export function textRows(text: string): string[] {
  const rows = Array.from({ length: GLYPH_HEIGHT }, () => '');
  [...text].forEach((ch, i) => {
    glyphFor(ch).forEach((row, r) => {
      rows[r] += (i > 0 ? '.' : '') + row;
    });
  });
  return rows;
}

/**
 * SVG path data for `text`, drawn with its top-left corner at (x, y).
 * Each run of inked pixels in a row becomes one rectangle, so paths stay short.
 */
export function textPath(text: string, x: number, y: number, scale = 1): string {
  let d = '';
  let cursor = x;
  for (const ch of text) {
    const rows = glyphFor(ch);
    rows.forEach((row, r) => {
      let c = 0;
      while (c < row.length) {
        if (row[c] !== '#') {
          c++;
          continue;
        }
        const start = c;
        while (row[c] === '#') c++;
        const w = (c - start) * scale;
        d += `M${cursor + start * scale} ${y + r * scale}h${w}v${scale}h-${w}z`;
      }
    });
    cursor += (rows[0].length + 1) * scale;
  }
  return d;
}
