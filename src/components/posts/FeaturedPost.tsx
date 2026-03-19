import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import { localize, formatDate, readingTime, stripHtml } from '@/lib/utils';
import type { Post } from '@/types';

interface FeaturedPostProps {
  post: Post;
}

export default function FeaturedPost({ post }: FeaturedPostProps) {
  const { i18n, t } = useTranslation();
  const lang = i18n.language;
  const title = localize(post, 'title', lang);
  const excerpt = localize(post, 'excerpt', lang) || '';
  const coverAlt = localize(post, 'cover_alt', lang) || title;
  const mins = readingTime(stripHtml(localize(post, 'content', lang)));

  return (
    <article className="relative overflow-hidden rounded-2xl shadow-lg group min-h-[420px] flex items-end">
      {/* Background image */}
      {post.cover_url ? (
        <img
          src={post.cover_url}
          alt={coverAlt}
          width={1200}
          height={630}
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 bg-primary" />
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

      {/* Content */}
      <div className="relative z-10 w-full p-6 sm:p-8">
        <span className="mb-3 inline-block rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-white">
          {t('home.featured')}
        </span>
        <h2 className="mb-3 text-2xl font-bold text-white sm:text-3xl leading-tight">
          <Link to={`/yangiliklar/${post.slug}`} className="hover:underline line-clamp-3">
            {title}
          </Link>
        </h2>
        {excerpt && (
          <p className="mb-4 line-clamp-2 text-white/80 text-sm sm:text-base">{excerpt}</p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-xs text-white/70">
            {post.published_at && (
              <span className="flex items-center gap-1">
                <Calendar size={12} />
                {formatDate(post.published_at, lang)}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Clock size={12} />
              {mins} {t('common.minRead')}
            </span>
          </div>
          <Link
            to={`/yangiliklar/${post.slug}`}
            className="flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-sm px-4 py-2 text-sm text-white hover:bg-white/30 transition-colors"
          >
            {t('common.readMore')} <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
