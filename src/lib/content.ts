import { type CollectionEntry, getCollection, getEntry } from 'astro:content';

const visible = (entry: { data: { draft?: boolean } }): boolean => import.meta.env.DEV || !entry.data.draft;

/** Journal posts, newest first. Drafts only appear in `astro dev`. */
export async function getJournal(): Promise<CollectionEntry<'journal'>[]> {
  const posts = await getCollection('journal', visible);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** Projects, newest year first, then by `order`, then by title. */
export async function getProjects(): Promise<CollectionEntry<'projects'>[]> {
  const projects = await getCollection('projects', visible);
  return projects.sort(
    (a, b) =>
      b.data.year - a.data.year || a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );
}

/** "What's new" entries, newest first. */
export async function getUpdates(): Promise<CollectionEntry<'updates'>[]> {
  const updates = await getCollection('updates');
  return updates.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Link categories in the order they appear in links.json. */
export async function getLinkCategories(): Promise<CollectionEntry<'links'>[]> {
  const categories = await getCollection('links');
  return categories.sort((a, b) => a.data.position - b.data.position);
}

/** A standalone page from src/content/pages/, e.g. `about`. */
export async function getPage(id: string): Promise<CollectionEntry<'pages'>> {
  const page = await getEntry('pages', id);
  if (!page) throw new Error(`Dialup: missing src/content/pages/${id}.md`);
  return page;
}

/**
 * "Last updated" for the whole site: the newest date across the What's new
 * log and the journal. It moves when the content does, not on every rebuild.
 */
export async function getLastUpdated(): Promise<Date | undefined> {
  const [updates, posts] = await Promise.all([getUpdates(), getJournal()]);
  const dates = [
    ...updates.map((u) => u.data.date),
    ...posts.map((p) => p.data.updatedDate ?? p.data.pubDate),
  ];
  return dates.length ? new Date(Math.max(...dates.map((d) => d.valueOf()))) : undefined;
}

/** The neighbours of an entry in a sorted list. */
export function neighbours<T extends { id: string }>(list: T[], id: string): { prev?: T; next?: T } {
  const i = list.findIndex((item) => item.id === id);
  return { prev: list[i + 1], next: i > 0 ? list[i - 1] : undefined };
}
