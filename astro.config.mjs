// @ts-check
import { existsSync, readFileSync } from 'node:fs';
import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import { scrollableCode } from './src/lib/scrollable-code.mjs';
import { site } from './src/site.config.ts';

/** @type {URL | undefined} */
let outDir;
/** @type {string} */
let base = '';

/**
 * Pages with `noindex: true` print <meta name="robots" content="noindex">.
 * Rather than keep a second list in sync, the sitemap reads that tag from the
 * built HTML and leaves those pages out.
 */
const captureBuildPaths = {
  name: 'dialup:noindex-sitemap',
  hooks: {
    /** @param {{ config: import('astro').AstroConfig }} options */
    'astro:config:done': ({ config }) => {
      outDir = config.outDir;
      base = config.base.replace(/\/$/, '');
    },
  },
};

/** @param {string} page */
function isIndexable(page) {
  if (!outDir) return true;
  let path = new URL(page).pathname;
  if (base && path.startsWith(base)) path = path.slice(base.length);
  const file = new URL(`.${path.endsWith('/') ? `${path}index.html` : path}`, outDir);
  if (!existsSync(file)) return true;
  return !/<meta name="robots" content="[^"]*noindex/.test(readFileSync(file, 'utf8'));
}

// https://astro.build/config
export default defineConfig({
  site: site.url,
  integrations: [captureBuildPaths, mdx(), sitemap({ filter: isIndexable })],
  markdown: {
    // Code blocks stay plain, like a 1999 <pre>: no syntax colours to fight the tokens.
    syntaxHighlight: false,
    processor: satteri({ hastPlugins: [scrollableCode] }),
  },
  fonts: [
    {
      // Silkscreen (Jason Kottke, 1999) for tiny labels only. Georgia and Verdana are system fonts.
      provider: fontProviders.fontsource(),
      name: 'Silkscreen',
      cssVariable: '--font-silkscreen',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['monospace'],
    },
  ],
});
