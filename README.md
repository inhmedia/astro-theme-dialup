# Dialup

A free personal-homepage theme for [Astro](https://astro.build), in the style of the hand-made web around 1999: Georgia and Verdana, link blue and visited purple, bevelled buttons, a "What's new" log, a links page, 88x31 buttons and a webring.

It borrows the vocabulary of that web, not its problems. Pages are fast, accessible, responsive down to 320px, and built with no client-side framework. There's no hit counter, no guestbook spam, and nothing blinks.

Made by [PixelRaider](https://pixelraider.com/themes/dialup/). MIT licensed.

## Features

- **Homepage as an index.** A short welcome, then What's new, the latest journal posts and every project, with a sidebar for your button, your webring and how to reach you.
- **88x31 buttons, drawn from config.** Describe a button in `site.config.ts` (label, second line, colours) and Dialup draws it as a crisp, pixel-exact SVG. You can also drop in your own GIF or PNG buttons.
- **"Link to me" box.** Your own button, plus copy-paste HTML for other people's sites. Your button is also served as `/88x31.png` and `/88x31.svg` for hotlinking.
- **Webring block.** Previous, Random and Next buttons from config. It hides itself when you haven't joined a ring.
- **What's new log and marquee.** One JSON file feeds the log on the homepage, the full log at `/new/`, and an optional ticker under the masthead. The ticker pauses on hover, stops and turns into a plain list on keyboard focus, has a Stop button, and never moves for visitors who prefer reduced motion.
- **Projects** with pixel-art thumbnails, a grid and a page each.
- **Journal** in Markdown or MDX, with RSS.
- **Links page** grouped into categories, with a note on every link.
- **Contact page** instead of a guestbook.
- **SEO and feeds.** Canonical URLs, Open Graph and Twitter cards, JSON-LD (WebSite, Person, WebPage, BlogPosting, BreadcrumbList), a sitemap that leaves out `noindex` pages, RSS at `/rss.xml`, and `/llms.txt`.
- **Accessible.** WCAG 2.2 AA contrast, a skip link, visible focus rings, landmarks and alt text throughout.
- **Almost no JavaScript.** One small inline script powers the "Copy HTML" button on the homepage. Everything else is HTML and CSS.

## Quick start

```sh
npm create astro@latest -- --template inhmedia/astro-theme-dialup
cd my-homepage
npm install
npm run dev
```

The dev server runs at <http://localhost:4324>.

Dialup needs Node 22.23.4 or later. `.nvmrc` pins Node 24, so `nvm use` picks the right version.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server on port 4324 |
| `npm run build` | Build the site to `dist/` |
| `npm run preview` | Serve the built site on port 4324 |
| `npm run check` | Type-check the project with `astro check` |
| `npm run art` | Regenerate the demo art (see [Images](#images)) |
| `npm run og` | Regenerate only the default Open Graph image |

## Configuration

Everything about the site's identity lives in `src/site.config.ts`.

| Setting | What it's for |
| --- | --- |
| `title`, `tagline`, `description` | Your site's name, the line under it, and the default meta description |
| `url` | Your production URL, with no trailing slash. Used for canonical URLs, the sitemap, feeds and the "Link to me" code |
| `locale` | Sets `<html lang>` and date formats, e.g. `en-GB` |
| `author` | Your name and (optional) email address. The email shows on the contact page and in the sidebar |
| `organization` | Optional. Set it if the site belongs to a group; it becomes the publisher in the JSON-LD |
| `nav` | The links in the masthead |
| `social` | Optional profile links, shown in the sidebar and added to your JSON-LD |
| `ownBadge` | Your own 88x31 button |
| `badges` | The wall of buttons in the footer |
| `webring` | Your ring's URLs. Delete the block to hide it |
| `marquee` | Turn the ticker on or off, and set how many entries it shows |
| `defaultImage` | The Open Graph image used when a page doesn't set its own |
| `credit` | The "Theme: Dialup by PixelRaider" footer link |

When you change `url`, also update the `Sitemap:` line in `public/robots.txt`.

### 88x31 buttons

A generated button takes up to two lines of text and an optional tag block on the left:

```ts
{
  tag: 'RSS',               // optional, 2–4 characters
  label: 'JOURNAL',         // first line
  sublabel: 'FEED',         // optional second line
  colors: { bg: 'web-silver', fg: 'web-black', tagBg: 'web-maroon', tagFg: 'web-yellow' },
  href: '/rss.xml',
}
```

- Colours are token names from `tokens.css`. The sixteen HTML 3.2 colours are there as `web-black`, `web-navy`, `web-teal` and so on, and any other token or OKLCH value works too.
- Buttons are drawn with a built-in 5-pixel bitmap font, so they stay sharp and need no web font. It covers capitals, digits and common punctuation: `A–Z 0–9 . , ' ’ " ! ? - – + = : / & ( ) * × # @ % _ < > [ ]`. Lowercase letters are drawn as capitals.
- About 16 characters fit on a line, fewer with a tag. The build prints a warning if text doesn't fit.
- To use a ready-made button instead, put the file in `public/badges/` and set `image: '/badges/friend.gif'`, plus `href` and `alt`. Animated GIFs keep animating, so prefer still images if you can.

### Webring

```ts
webring: {
  name: 'The Bench Ring',
  blurb: 'a loop of homepages about repairing old machines',
  home: 'https://ring.example/',
  prev: 'https://ring.example/prev?site=you',
  random: 'https://ring.example/random',
  next: 'https://ring.example/next?site=you',
}
```

Any button whose URL you leave out isn't shown. If you delete the whole block, the webring box disappears. The demo uses `example.com` addresses.

## Content model

All content lives in `src/content/`.

| Collection | Where | Fields |
| --- | --- | --- |
| `pages` | `pages/home.md`, `about.md`, `contact.md` | `title`, `heading?`, `description?`, `noindex?` |
| `journal` | `journal/*.md` or `*.mdx` | `title`, `pubDate`, `description?`, `updatedDate?`, `tags`, `image?` + `imageAlt`, `heading?`, `noindex?`, `draft?` |
| `projects` | `projects/*.md` | `title`, `description`, `year`, `image` + `imageAlt`, `url?`, `tags`, `pixelArt?`, `order?`, `heading?`, `noindex?`, `draft?` |
| `links` | `links.json` | Categories, each with an `id`, `title`, optional `intro`, and `items` of `{ title, url, note }` |
| `updates` | `updates.json` | `{ date, text }` entries for What's new. Links use Markdown syntax: `[label](/path/)` |

- `title` fills the `<title>` tag. The page's H1 uses `heading` when you set it, so the two can differ.
- `description` falls back to an excerpt of the first paragraph, then to the site description.
- `noindex: true` adds a robots `noindex` tag and leaves the page out of the sitemap, RSS and `llms.txt`.
- `draft: true` hides a post or project from the build. It still shows in `npm run dev`.
- Set `pixelArt: true` on a project whose image is pixel art. The image is scaled with hard edges and kept as a PNG instead of being smoothed into a WebP.
- Projects sort by year, newest first, then by `order`.
- Links categories appear in the order they're listed in `links.json`.

## Fonts

Dialup uses fonts that are already on your visitors' computers:

- **Georgia** for headings and **Verdana** for body text. Both were made for screens in the 1990s and are still installed almost everywhere, so they cost no download and never flash in late. That's the point: it's how pages looked when nobody shipped fonts.
- Code uses the system monospace font.
- **Silkscreen**, a 1999 pixel font, is used only for the tiny NEW chips and project labels. Astro's fonts API downloads it from Fontsource at build time and serves it from your own site, so there are no requests to a font CDN.

The fonts are set in `src/styles/tokens.css` (`--font-display`, `--font-body`, `--font-pixel`, `--font-code`) and in the `fonts` block of `astro.config.mjs`.

## Images

**The project thumbnails, the default Open Graph image, the Bench Ring button and the favicon are demo art.** They're generated by `scripts/generate-demo-art.mjs` with [sharp](https://sharp.pixelplumbing.com/), from the colour tokens in `tokens.css`. Replace them with your own pictures.

- Project images go in `src/assets/projects/` and are optimised by `astro:assets`.
- The default Open Graph image is `public/og-default.png` (1200×630). After changing your site name or badges, run `npm run og` to redraw it, or replace it with any 1200×630 image.
- `npm run art` redraws everything and overwrites the demo files, so don't run it once you've added your own images under the same names.

## Customising tokens

Colours, fonts, spacing and motion are design tokens in `src/styles/tokens.css`. Change a token and the whole site follows, including the generated buttons and the "Link to me" PNG.

- All colours are OKLCH. The main ones are `--color-paper` (background), `--color-ink` (text), `--color-link`, `--color-visited`, and `--color-silver` (panels and buttons).
- Link colours match the classic defaults: `--color-link` is `#0000EE` and `--color-visited` is `#551A8B`.
- Components never use raw colour values, so adding a dark variant or a new palette means editing this one file.

## Deployment

`npm run build` writes a static site to `dist/`. Any static host works.

- **Cloudflare Pages:** build command `npm run build`, output directory `dist`.
- **Netlify:** build command `npm run build`, publish directory `dist`.
- **Vercel:** choose the Astro framework preset. The defaults (`npm run build`, `dist`) work.

On every host, use Node 22.23.4 or later. `.nvmrc` pins 24; if your host ignores it, set `NODE_VERSION=24`.

**A site in a subfolder:** for an address like `https://example.com/blog/`, add `base: '/blog'` to `astro.config.mjs`. Menus, feeds, the sitemap and the links and images in your Markdown follow it. Links you write as HTML tags don't, so include the folder in those.

## Removing the credit

Set `credit: false` in `src/site.config.ts`.

## License

MIT © 2026 PixelRaider (Ian Howells). See [LICENSE](LICENSE).

The demo content (Wren Halvorsen and Wren's Bench) is fictional. Silkscreen is licensed under the SIL Open Font License 1.1.
