import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Fields every page-like entry shares. See README › Content model. */
const pageFields = {
  /** Used in the <title> tag and, unless `heading` is set, as the H1. */
  title: z.string(),
  /** Optional H1 that differs from the title tag. */
  heading: z.string().optional(),
  /** Meta description. Falls back to the first paragraph, then the site description. */
  description: z.string().optional(),
  /** Adds <meta name="robots" content="noindex"> and leaves the page out of the sitemap. */
  noindex: z.boolean().default(false),
};

/** Standalone pages: the homepage intro, About and Contact. */
const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '*.{md,mdx}' }),
  schema: z.object(pageFields),
});

/** The journal (blog). Drafts show in `astro dev` and are left out of builds. */
const journal = defineCollection({
  loader: glob({ base: './src/content/journal', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z
      .object({
        ...pageFields,
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        tags: z.array(z.string()).default([]),
        /** Optional image, used for Open Graph. */
        image: image().optional(),
        imageAlt: z.string().optional(),
        draft: z.boolean().default(false),
      })
      .refine((d) => !d.image || d.imageAlt, { message: 'imageAlt is required when image is set' }),
});

/** "My projects": the portfolio grid and one page per project. */
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      ...pageFields,
      description: z.string(),
      year: z.number().int(),
      /** Link to the finished thing, if it lives somewhere else. */
      url: z.url().optional(),
      image: image(),
      imageAlt: z.string(),
      /** Render the image with hard pixel edges (for pixel art and screenshots of old screens). */
      pixelArt: z.boolean().default(false),
      tags: z.array(z.string()).default([]),
      /** Lower numbers sort first within the same year. */
      order: z.number().default(0),
      draft: z.boolean().default(false),
    }),
});

/** The Links page: categories, each holding links with a one-line note. */
const links = defineCollection({
  // The parser notes each category's position, so the page keeps the file's order.
  loader: file('src/content/links.json', {
    parser: (text) =>
      (JSON.parse(text) as Record<string, unknown>[]).map((entry, i) => ({ ...entry, position: i })),
  }),
  schema: z.object({
    position: z.number().int(),
    title: z.string(),
    intro: z.string().optional(),
    items: z.array(
      z.object({
        title: z.string(),
        url: z.url(),
        note: z.string(),
      }),
    ),
  }),
});

/**
 * The "What's new" log: one dated line per update, newest anywhere in the file.
 * Entries don't need ids; they're numbered as they load.
 */
const updates = defineCollection({
  loader: file('src/content/updates.json', {
    parser: (text) =>
      (JSON.parse(text) as Record<string, unknown>[]).map((entry, i) => ({ id: `update-${i}`, ...entry })),
  }),
  schema: z.object({
    date: z.coerce.date(),
    /** One line. Links use Markdown syntax: [label](/path/). */
    text: z.string(),
  }),
});

export const collections = { pages, journal, projects, links, updates };
