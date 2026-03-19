import JsonLd from './JsonLd';
import { SITE_URL, ORGANIZATION } from '@/lib/seo';
import type { Post } from '@/types';

interface ArticleSchemaProps {
  post: Post;
  authorName?: string;
}

export default function ArticleSchema({ post, authorName }: ArticleSchemaProps) {
  const typeMap: Record<string, string> = {
    news: 'NewsArticle',
    announcement: 'SpecialAnnouncement',
    press_release: 'Article',
    article: 'Article',
  };

  const schemaType = typeMap[post.category] || 'Article';
  const url = `${SITE_URL}/${post.category === 'news' ? 'yangiliklar' : post.category === 'announcement' ? 'elon' : 'matbuot'}/${post.slug}`;

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    headline: post.title_uz,
    image: post.cover_url ? [post.cover_url] : [],
    datePublished: post.published_at,
    dateModified: post.updated_at,
    author: authorName
      ? { '@type': 'Person', name: authorName }
      : { '@type': 'Organization', name: ORGANIZATION.name },
    publisher: {
      '@type': 'Organization',
      name: ORGANIZATION.name,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` },
    },
    description: post.excerpt_uz || '',
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    ...(post.category === 'press_release' ? { genre: 'PressRelease' } : {}),
  };

  return <JsonLd data={data} />;
}
