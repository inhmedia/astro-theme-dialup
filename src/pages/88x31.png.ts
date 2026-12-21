/**
 * The same button as a PNG, for forums and old software that won't take
 * SVG. sharp rasterises the SVG at build time; the badge is drawn from
 * squares, so it needs no fonts and comes out pixel-exact.
 */
import sharp from 'sharp';
import { renderBadgeSvg } from '../lib/badge';
import { tokens } from '../lib/tokens';
import { site } from '../site.config';

export async function GET() {
  const svg = renderBadgeSvg({ alt: site.title, ...site.ownBadge }, tokens, { standalone: true });
  const png = await sharp(Buffer.from(svg)).png({ palette: true, compressionLevel: 9 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
