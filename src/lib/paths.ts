import { site } from '../site.config.ts';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

const isExternal = (href: string): boolean => /^([a-z][a-z\d+.-]*:|\/\/|#)/i.test(href);

/** Prefix a site path with the configured `base`, so the theme works from a subfolder. */
export function withBase(href: string): string {
  if (isExternal(href)) return href;
  return `${BASE}${href.startsWith('/') ? href : `/${href}`}`;
}

/** Absolute URL for a site path, e.g. for canonical links, feeds and JSON-LD. */
export function absoluteUrl(href: string): string {
  if (/^https?:\/\//i.test(href)) return href;
  return new URL(withBase(href), site.url).href;
}

/** The current path with the base removed, e.g. `/projects/bench-psu/`. */
export function stripBase(pathname: string): string {
  const path = BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname;
  return path.startsWith('/') ? path : `/${path}`;
}

/** Ensure a page path ends in a slash (files like /rss.xml are left alone). */
export function withTrailingSlash(path: string): string {
  return path.endsWith('/') || /\.[a-z0-9]+$/i.test(path) ? path : `${path}/`;
}
