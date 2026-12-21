/**
 * /llms.txt: a plain-text map of the site for AI crawlers and agents
 * (https://llmstxt.org). Pages marked noindex are left out.
 */
import { getJournal, getLinkCategories, getPage, getProjects } from '../lib/content';
import { excerpt } from '../lib/excerpt';
import { absoluteUrl } from '../lib/paths';
import { site } from '../site.config';

export async function GET() {
  const [projects, posts, categories, home, about, contact] = await Promise.all([
    getProjects(),
    getJournal(),
    getLinkCategories(),
    getPage('home'),
    getPage('about'),
    getPage('contact'),
  ]);
  const line = (title: string, path: string, note?: string) =>
    `- [${title}](${absoluteUrl(path)})${note ? `: ${note}` : ''}`;

  const sections = [
    `# ${site.title}`,
    '',
    `> ${site.description}`,
    '',
    `${site.tagline.replace(/([^.!?…])$/, '$1.')} A personal homepage by ${site.author.name}.`,
    '',
    '## Pages',
    '',
    line('Home', '/', home.data.description),
    ...(about.data.noindex ? [] : [line(about.data.title, '/about/', about.data.description ?? excerpt(about.body))]),
    line('My projects', '/projects/', 'Everything restored or built, newest first.'),
    line('Journal', '/journal/', 'Notes and write-ups, newest first.'),
    line('Links', '/links/', 'Curated links with a one-line note each.'),
    line('What’s new', '/new/', 'A dated log of every change to the site.'),
    ...(contact.data.noindex ? [] : [line(contact.data.title, '/contact/', contact.data.description)]),
    '',
    '## Projects',
    '',
    ...projects
      .filter((p) => !p.data.noindex)
      .map((p) => line(p.data.title, `/projects/${p.id}/`, `${p.data.year}. ${p.data.description}`)),
    '',
    '## Journal',
    '',
    ...posts
      .filter((p) => !p.data.noindex)
      .map((p) =>
        line(
          p.data.title,
          `/journal/${p.id}/`,
          `${p.data.pubDate.toISOString().slice(0, 10)}. ${p.data.description ?? excerpt(p.body) ?? ''}`.trim(),
        ),
      ),
    '',
    '## Link categories',
    '',
    ...categories.map((c) => line(c.data.title, `/links/#${c.id}`, c.data.intro)),
    '',
    '## Optional',
    '',
    line('RSS feed', '/rss.xml'),
    line('Sitemap', '/sitemap-index.xml'),
    '',
  ];

  return new Response(sections.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
