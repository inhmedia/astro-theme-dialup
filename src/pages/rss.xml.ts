import rss from '@astrojs/rss';
import { getJournal } from '../lib/content';
import { excerpt } from '../lib/excerpt';
import { absoluteUrl } from '../lib/paths';
import { site } from '../site.config';

/** RSS for the journal. Posts marked noindex are left out. */
export async function GET() {
  const posts = (await getJournal()).filter((post) => !post.data.noindex);
  return rss({
    title: `${site.title}: journal`,
    description: site.description,
    site: absoluteUrl('/'),
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description ?? excerpt(post.body) ?? '',
      pubDate: post.data.pubDate,
      link: absoluteUrl(`/journal/${post.id}/`),
      categories: post.data.tags,
    })),
    customData: `<language>${site.locale}</language>`,
  });
}
