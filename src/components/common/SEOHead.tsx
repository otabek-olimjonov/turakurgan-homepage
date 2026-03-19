import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { buildTitle, buildDescription, buildCanonical, SITE_URL, GEO } from '@/lib/seo';

interface SEOHeadProps {
  title: string;
  description?: string;
  image?: string;
  path?: string;
  type?: 'website' | 'article';
  publishedAt?: string;
  updatedAt?: string;
  author?: string;
  noindex?: boolean;
}

export default function SEOHead({
  title,
  description = '',
  image,
  path = '',
  type = 'website',
  publishedAt,
  updatedAt,
  author,
  noindex = false,
}: SEOHeadProps) {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const fullTitle = buildTitle(title, lang);
  const metaDesc = buildDescription(description);
  const canonical = buildCanonical(path);
  const ogImage = image || `${SITE_URL}/og-default.jpg`;

  const localeMap: Record<string, string> = {
    uz: 'uz_UZ',
    ru: 'ru_RU',
    en: 'en_US',
  };

  return (
    <Helmet>
      {/* Core */}
      <title>{fullTitle}</title>
      <meta name="description" content={metaDesc} />
      <link rel="canonical" href={canonical} />

      {/* hreflang — multilingual */}
      <link rel="alternate" hrefLang="uz" href={`${SITE_URL}${path}`} />
      <link rel="alternate" hrefLang="ru" href={`${SITE_URL}${path}?lang=ru`} />
      <link rel="alternate" hrefLang="en" href={`${SITE_URL}${path}?lang=en`} />
      <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}${path}`} />

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDesc} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:url" content={canonical} />
      <meta property="og:locale" content={localeMap[lang] || 'uz_UZ'} />
      <meta property="og:site_name" content="To'raqo'rg'on Hokimiyati" />

      {/* Twitter / X */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDesc} />
      <meta name="twitter:image" content={ogImage} />

      {/* Geo — local SEO */}
      <meta name="geo.region" content={GEO.region} />
      <meta name="geo.placename" content={GEO.placename} />
      <meta name="geo.position" content={GEO.position} />
      <meta name="ICBM" content={GEO.icbm} />

      {/* Article-specific */}
      {publishedAt && <meta property="article:published_time" content={publishedAt} />}
      {updatedAt && <meta property="article:modified_time" content={updatedAt} />}
      {author && <meta property="article:author" content={author} />}

      {/* Robots */}
      <meta
        name="robots"
        content={noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large'}
      />
    </Helmet>
  );
}
