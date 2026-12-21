// @ts-check
import { existsSync, readFileSync } from 'node:fs';
import { satteri } from '@astrojs/markdown-satteri';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import { baseLinks, pathWithoutBase, readBase } from './src/lib/base-links.mjs';
import { scrollableCode } from './src/lib/scrollable-code.mjs';
import { site } from './src/site.config.ts';

/** @type {URL | undefined} */
let outDir;

/**
 * Pages with `noindex: true` print <meta name="robots" content="noindex">.
 * Rather than keep a second list in sync, the sitemap reads that tag from the
 * built HTML and leaves those pages out.
 */
const captureOutDir = {
  name: 'dialup:noindex-sitemap',
  hooks: {
    /** @param {{ config: import('astro').AstroConfig }} options */
    'astro:config:done': ({ config }) => {
      outDir = config.outDir;
    },
  },
};

/** @param {string} page */
function isIndexable(page) {
  if (!outDir) return true;
  const path = pathWithoutBase(page);
  const file = new URL(`.${path.endsWith('/') ? `${path}index.html` : path}`, outDir);
  if (!existsSync(file)) return true;
  return !/<meta name="robots" content="[^"]*noindex/.test(readFileSync(file, 'utf8'));
}

// https://astro.build/config
export default defineConfig({
  site: site.url,
  integrations: [captureOutDir, readBase, mdx(), sitemap({ filter: isIndexable })],
  markdown: {
    // Code blocks stay plain, like a 1999 <pre>: no syntax colours to fight the tokens.
    syntaxHighlight: false,
    processor: satteri({ hastPlugins: [baseLinks, scrollableCode] }),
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
