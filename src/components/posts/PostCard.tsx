import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, Clock, Eye } from 'lucide-react';
import { localize, formatDate, truncate, readingTime, stripHtml } from '@/lib/utils';
import type { Post } from '@/types';

const CATEGORY_PATHS: Record<string, string> = {
  news: 'yangiliklar',
  announcement: 'elon',
  press_release: 'matbuot',
  article: 'maqola',
};

const CATEGORY_COLORS: Record<string, string> = {
  news: 'bg-blue-100 text-blue-700',
  announcement: 'bg-amber-100 text-amber-700',
  press_release: 'bg-purple-100 text-purple-700',
  article: 'bg-gray-100 text-gray-700',
};

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const { i18n, t } = useTranslation();
  const lang = i18n.language;
  const title = localize(post, 'title', lang);
  const excerpt = localize(post, 'excerpt', lang) || stripHtml(localize(post, 'content', lang));
  const coverAlt = localize(post, 'cover_alt', lang) || title;
  const path = `/${CATEGORY_PATHS[post.category] || 'yangiliklar'}/${post.slug}`;
  const mins = readingTime(stripHtml(localize(post, 'content', lang)));

  return (
    <article className="card group flex flex-col overflow-hidden">
      {post.cover_url && (
        <Link to={path} className="block overflow-hidden">
          <img
            src={post.cover_url}
            alt={coverAlt}
            width={800}
            height={450}
            loading="lazy"
            className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
      )}
      <div className="flex flex-1 flex-col p-5">
        {/* Category badge */}
        <span className={`mb-3 inline-block self-start rounded-full px-2.5 py-0.5 text-xs font-medium ${CATEGORY_COLORS[post.category]}`}>
          {t(`categories.${post.category}`)}
        </span>

        {/* Title */}
        <Link to={path} className="mb-2 line-clamp-2 text-base font-semibold text-gray-900 hover:text-primary transition-colors">
          {title}
        </Link>

        {/* Excerpt */}
        {excerpt && (
          <p className="mb-4 line-clamp-3 text-sm text-gray-500 leading-relaxed flex-1">
            {truncate(stripHtml(excerpt), 140)}
          </p>
        )}

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400 mt-auto">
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
          {post.view_count > 0 && (
            <span className="flex items-center gap-1">
              <Eye size={12} />
              {post.view_count.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
