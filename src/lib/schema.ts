/**
 * JSON-LD for every page: one @graph with linked @ids.
 * WebSite → publisher (Person, or Organization if configured) → WebPage,
 * plus BlogPosting / CreativeWork and BreadcrumbList where they apply.
 */
import { site } from '../site.config.ts';
import { absoluteUrl } from './paths.ts';

export type PageType = 'WebPage' | 'ProfilePage' | 'ContactPage' | 'CollectionPage' | 'AboutPage';

export interface Crumb {
  name: string;
  path: string;
}

export interface ArticleInfo {
  type: 'BlogPosting' | 'CreativeWork';
  published?: Date;
  modified?: Date;
  /** For projects: the year it was made. */
  year?: number;
  keywords?: string[];
}

interface GraphInput {
  url: string;
  title: string;
  description: string;
  pageType: PageType;
  image?: string;
  breadcrumbs?: Crumb[];
  article?: ArticleInfo;
}

type Node = Record<string, unknown>;

export function buildGraph({ url, title, description, pageType, image, breadcrumbs, article }: GraphInput) {
  const home = absoluteUrl('/');
  const ids = {
    website: `${home}#website`,
    person: `${home}#person`,
    organization: `${home}#organization`,
    page: `${url}#webpage`,
    article: `${url}#article`,
    breadcrumb: `${url}#breadcrumb`,
  };
  const publisher = { '@id': site.organization ? ids.organization : ids.person };
  const graph: Node[] = [];

  graph.push({
    '@type': 'WebSite',
    '@id': ids.website,
    url: home,
    name: site.title,
    description: site.description,
    inLanguage: site.locale,
    publisher,
  });

  graph.push({
    '@type': 'Person',
    '@id': ids.person,
    name: site.author.name,
    url: absoluteUrl(site.author.url ?? '/about/'),
    ...(site.social.length ? { sameAs: site.social.map((s) => s.url) } : {}),
  });

  if (site.organization) {
    graph.push({
      '@type': 'Organization',
      '@id': ids.organization,
      name: site.organization.name,
      url: site.organization.url,
      ...(site.organization.logo ? { logo: absoluteUrl(site.organization.logo) } : {}),
    });
  }

  const hasCrumbs = Boolean(breadcrumbs && breadcrumbs.length > 1);
  graph.push({
    '@type': pageType,
    '@id': ids.page,
    url,
    name: title,
    description,
    inLanguage: site.locale,
    isPartOf: { '@id': ids.website },
    ...(pageType === 'ProfilePage' ? { mainEntity: { '@id': ids.person } } : {}),
    ...(image ? { primaryImageOfPage: { '@type': 'ImageObject', url: image } } : {}),
    ...(hasCrumbs ? { breadcrumb: { '@id': ids.breadcrumb } } : {}),
  });

  if (article) {
    graph.push({
      '@type': article.type,
      '@id': ids.article,
      ...(article.type === 'BlogPosting' ? { headline: title } : { name: title }),
      description,
      url,
      inLanguage: site.locale,
      mainEntityOfPage: { '@id': ids.page },
      isPartOf: { '@id': ids.website },
      author: { '@id': ids.person },
      publisher,
      ...(article.published ? { datePublished: article.published.toISOString() } : {}),
      ...(article.modified || article.published
        ? { dateModified: (article.modified ?? article.published)!.toISOString() }
        : {}),
      ...(article.year ? { dateCreated: String(article.year) } : {}),
      ...(image ? { image } : {}),
      ...(article.keywords?.length ? { keywords: article.keywords.join(', ') } : {}),
    });
  }

  if (hasCrumbs) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': ids.breadcrumb,
      itemListElement: breadcrumbs!.map((crumb, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: crumb.name,
        item: absoluteUrl(crumb.path),
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}
