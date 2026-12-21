/**
 * The site's own 88x31 button as a standalone SVG, for other sites to
 * hotlink. Drawn from `ownBadge` in site.config.ts.
 */
import { renderBadgeSvg } from '../lib/badge';
import { tokens } from '../lib/tokens';
import { site } from '../site.config';

export function GET() {
  const svg = renderBadgeSvg({ alt: site.title, ...site.ownBadge }, tokens, { standalone: true });
  return new Response(`${svg}\n`, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
}
