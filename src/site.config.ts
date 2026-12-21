/**
 * Dialup site settings. Everything you'd want to change about the site's
 * identity lives here: name, URL, author, navigation, badges and the webring.
 *
 * Page content lives in src/content/ (Markdown and JSON). Colours and fonts
 * live in src/styles/tokens.css.
 *
 * This file only imports types, so the demo-art script can read it too.
 */
import type { BadgeConfig } from './lib/badge.ts';

export type { BadgeConfig };

export interface NavItem {
  label: string;
  /** Site path, e.g. `/journal/`. The base path is added for you. */
  href: string;
}

export interface SocialLink {
  /** Shown as plain text, e.g. "Mastodon". */
  label: string;
  url: string;
}

export interface Person {
  name: string;
  /** Shown on the contact page and in the sidebar. Leave out to hide. */
  email?: string;
  /** A page about you. Defaults to /about/. */
  url?: string;
}

export interface Organization {
  name: string;
  url: string;
  /** Absolute URL or site path to a logo image. */
  logo?: string;
}

export interface WebringConfig {
  /** The ring's name, linked to `home`. */
  name: string;
  /** One short phrase after the name, e.g. "a loop of homepages about old machines". */
  blurb?: string;
  home: string;
  prev?: string;
  random?: string;
  next?: string;
}

export interface SiteConfig {
  /** The site's name. Used in the masthead, the title tag and the badge alt text. */
  title: string;
  /** One line under the masthead name. */
  tagline: string;
  /** Default meta description, used when a page doesn't set its own. */
  description: string;
  /** Production URL with no trailing slash. Used for canonical URLs, the sitemap and feeds. */
  url: string;
  /** BCP 47 locale, e.g. `en-US`. Sets `<html lang>` and date formatting. */
  locale: string;
  author: Person;
  /** Set this if the site belongs to a company or group; it becomes the publisher in JSON-LD. */
  organization?: Organization;
  nav: NavItem[];
  social: SocialLink[];
  /** Your own 88x31 button. Served at /88x31.png and /88x31.svg for other people to link with. */
  ownBadge: BadgeConfig;
  /** The badge wall in the footer: your friends, your tools, your causes. */
  badges: BadgeConfig[];
  /** Leave undefined (or delete it) to hide the webring block. */
  webring?: WebringConfig;
  /** The "What's new" ticker under the masthead. It pauses on hover and focus and stays still for reduced motion. */
  marquee: { enabled: boolean; items: number };
  /** Default Open Graph image, a site path to a 1200x630 image in public/. */
  defaultImage: { src: string; alt: string; width: number; height: number };
  /** Shows "Theme: Dialup by PixelRaider" in the footer. Set to false to remove it. */
  credit: boolean;
}

export const site: SiteConfig = {
  title: 'Wren’s Bench',
  tagline: 'Old computers, brought back. Small web toys, built from scratch.',
  description:
    'The homepage of Wren Halvorsen: restoration notes on old computers, small web toys, a journal, and a page of links worth keeping.',
  url: 'https://dialup.pixelraider.com',
  locale: 'en-US',
  author: {
    name: 'Wren Halvorsen',
    email: 'wren@example.com',
  },
  nav: [
    { label: 'Home', href: '/' },
    { label: 'About me', href: '/about/' },
    { label: 'Projects', href: '/projects/' },
    { label: 'Journal', href: '/journal/' },
    { label: 'Links', href: '/links/' },
    { label: 'Contact', href: '/contact/' },
  ],
  // Add your profiles here, e.g. { label: 'Mastodon', url: 'https://…' }.
  // They appear in the sidebar and as `sameAs` in the JSON-LD.
  social: [],
  ownBadge: {
    tag: 'WB',
    label: 'WREN’S BENCH',
    sublabel: 'OLD COMPUTERS',
    colors: { bg: 'web-navy', fg: 'web-yellow', tagBg: 'web-yellow', tagFg: 'web-navy' },
  },
  badges: [
    {
      label: 'VIEWABLE WITH',
      sublabel: 'ANY BROWSER',
      colors: { bg: 'web-teal', fg: 'web-white' },
      alt: 'Viewable with any browser',
    },
    {
      tag: 'RSS',
      label: 'JOURNAL',
      sublabel: 'FEED',
      href: '/rss.xml',
      colors: { tagBg: 'web-maroon', tagFg: 'web-yellow' },
      alt: 'RSS feed for the journal',
    },
    {
      label: 'MADE WITH',
      sublabel: 'ASTRO',
      href: 'https://astro.build/',
      colors: { bg: 'web-black', fg: 'web-white' },
      alt: 'Made with Astro',
    },
    {
      label: 'HAND-CODED',
      sublabel: 'HTML & CSS',
      alt: 'Hand-coded HTML and CSS',
    },
    {
      label: 'NO COOKIES',
      sublabel: 'NO TRACKING',
      colors: { bg: 'web-maroon', fg: 'web-white' },
      alt: 'No cookies, no tracking',
    },
    {
      // A user-supplied badge: any 88x31 GIF or PNG dropped into public/badges/.
      image: '/badges/bench-ring.png',
      href: 'https://example.com/',
      alt: 'The Bench Ring',
    },
  ],
  // Demo values: point these at your ring's URLs, or delete the block to hide it.
  webring: {
    name: 'The Bench Ring',
    blurb: 'a loop of homepages about repairing old machines',
    home: 'https://example.com/',
    prev: 'https://example.org/',
    random: 'https://example.com/',
    next: 'https://example.net/',
  },
  marquee: { enabled: true, items: 3 },
  defaultImage: {
    src: '/og-default.png',
    alt: 'Wren’s Bench, drawn in pixel letters, above a row of 88x31 badges.',
    width: 1200,
    height: 630,
  },
  credit: true,
};
