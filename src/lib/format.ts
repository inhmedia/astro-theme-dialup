import { site } from '../site.config.ts';

/** "Dec 14, 2026" in the site's locale. */
export function formatDate(date: Date, style: 'short' | 'long' = 'short'): string {
  return date.toLocaleDateString(site.locale, {
    year: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** `2026-12-14` for <time datetime>. */
export const isoDate = (date: Date): string => date.toISOString().slice(0, 10);

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Render one line of text with Markdown-style links, for "What's new" entries:
 * `Added the [bench supply](/projects/bench-psu/) to my projects.`
 * Everything else is escaped. `resolve` turns site paths into real hrefs.
 */
export function inlineLinks(text: string, resolve: (href: string) => string): string {
  return escapeHtml(text).replace(
    /\[([^\]]+)\]\(([^)\s]+)\)/g,
    (_, label: string, href: string) => `<a href="${resolve(href)}">${label}</a>`,
  );
}

/** The same line with the link syntax removed, for feeds and plain-text indexes. */
export const stripInlineLinks = (text: string): string => text.replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1');
