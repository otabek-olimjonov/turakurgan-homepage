import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, Clock, Eye, User, ArrowLeft } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SEOHead from '@/components/common/SEOHead';
import Breadcrumb from '@/components/common/Breadcrumb';
import { RichTextDisplay } from '@/components/common/RichTextDisplay';
import ShareButtons from '@/components/common/ShareButtons';
import ArticleSchema from '@/components/seo/ArticleSchema';
import PostList from '@/components/posts/PostList';
import { usePost, usePosts } from '@/hooks/usePosts';
import { localize, formatDate, readingTime, stripHtml, buildCanonical } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { SITE_URL } from '@/lib/seo';

const CATEGORY_PATHS: Record<string, string> = {
  news: 'yangiliklar',
  announcement: 'elon',
  press_release: 'matbuot',
  article: 'maqola',
};

export default function PostDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  const { data: post, isLoading, isError } = usePost(slug!);
  const { data: relatedData } = usePosts({
    category: post?.category,
    limit: 4,
  });

  if (isLoading) return (
    <>
      <Header />
      <main className="container-custom max-w-4xl py-12 space-y-6">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-96 w-full rounded-2xl" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/6" />
      </main>
      <Footer />
    </>
  );

  if (isError || !post) return (
    <>
      <Header />
      <main className="container-custom py-24 text-center">
        <h1 className="text-2xl font-bold text-gray-800">{t('news.not_found')}</h1>
        <Link to="/yangiliklar" className="mt-4 inline-block text-primary hover:underline">← {t('news.back')}</Link>
      </main>
      <Footer />
    </>
  );

  const title = localize(post, 'title', lang);
  const content = localize(post, 'content', lang);
  const excerpt = localize(post, 'excerpt', lang);
  const coverAlt = localize(post, 'cover_alt', lang) || title;
  const seoTitle = localize(post, 'seo_title', lang) || title;
  const seoDesc = localize(post, 'seo_desc', lang) || excerpt;
  const categoryPath = CATEGORY_PATHS[post.category] || 'yangiliklar';
  const postUrl = `${SITE_URL}/${categoryPath}/${post.slug}`;
  const mins = readingTime(stripHtml(content));
  const related = (relatedData?.data ?? []).filter(p => p.id !== post.id).slice(0, 3);

  return (
    <>
      <SEOHead
        title={seoTitle}
        description={seoDesc}
        image={post.cover_url}
        path={`/${categoryPath}/${post.slug}`}
        type="article"
        publishedAt={post.published_at}
        updatedAt={post.updated_at}
      />
      <ArticleSchema post={post} />
      <Header />

      <main>
        <article className="container-custom max-w-4xl py-8">
          <div className="mb-4">
            <Breadcrumb items={[
              { label: t('nav.news'), href: '/yangiliklar' },
              { label: title, href: null },
            ]} />
          </div>

          {/* Cover */}
          {post.cover_url && (
            <div className="mb-8 overflow-hidden rounded-2xl">
              <img
                src={post.cover_url}
                alt={coverAlt}
                width={1200}
                height={630}
                loading="eager"
                className="w-full object-cover max-h-[500px]"
              />
            </div>
          )}

          {/* Title */}
          <h1 className="mb-4 text-3xl font-bold text-gray-900 leading-tight sm:text-4xl">
            {title}
          </h1>

          {/* Meta */}
          <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-gray-500 border-b border-gray-100 pb-6">
            {post.published_at && (
              <span className="flex items-center gap-1.5">
                <Calendar size={15} />
                {formatDate(post.published_at, lang)}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Clock size={15} />
              {mins} {t('common.minRead')}
            </span>
            {post.view_count > 0 && (
              <span className="flex items-center gap-1.5">
                <Eye size={15} />
                {post.view_count.toLocaleString()} {t('common.views')}
              </span>
            )}
          </div>

          {/* Body */}
          <RichTextDisplay html={content} className="mb-8" />

          {/* Share */}
          <ShareButtons url={postUrl} title={title} className="mb-10 border-t border-gray-100 pt-6" />
        </article>

        {/* Related */}
        {related.length > 0 && (
          <section className="bg-gray-50 py-12">
            <div className="container-custom max-w-4xl">
              <h2 className="mb-6 text-xl font-bold text-gray-900">{t('common.related')}</h2>
              <PostList posts={related} />
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
