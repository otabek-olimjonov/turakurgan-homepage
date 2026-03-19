import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, AlertCircle } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SEOHead from '@/components/common/SEOHead';
import Breadcrumb from '@/components/common/Breadcrumb';
import { usePosts } from '@/hooks/usePosts';
import { localize, formatDate, truncate, stripHtml } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

export default function AnnouncementsPage() {
  const { i18n, t } = useTranslation();
  const lang = i18n.language;
  const { data, isLoading } = usePosts({ category: 'announcement', limit: 20 });
  const announcements = data?.data ?? [];

  return (
    <>
      <SEOHead
        title="E'lonlar — To'raqo'rg'on hokimiyati"
        description="To'raqo'rg'on tumani hokimiyatining rasmiy e'lonlari, tenderlar va muhim xabarnomalar."
        path="/elon"
      />
      <Header />
      <main className="container-custom py-8 max-w-3xl">
        <Breadcrumb items={[{ label: t('nav.announcements'), href: null }]} className="mb-6" />
        <h1 className="mb-8 text-3xl font-bold text-gray-900">{t('nav.announcements')}</h1>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : announcements.length === 0 ? (
          <p className="py-16 text-center text-gray-400">Hozircha e'lon yo'q.</p>
        ) : (
          <div className="space-y-4">
            {announcements.map(post => {
              const title = localize(post, 'title', lang);
              const excerpt = localize(post, 'excerpt', lang) || stripHtml(localize(post, 'content', lang));
              return (
                <Link
                  key={post.id}
                  to={`/elon/${post.slug}`}
                  className="flex gap-4 rounded-xl border-l-4 border-amber-400 bg-amber-50 p-5 hover:bg-amber-100 transition-colors"
                >
                  <AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-600" />
                  <div>
                    <h2 className="font-semibold text-gray-900 line-clamp-2">{title}</h2>
                    {excerpt && <p className="mt-1 text-sm text-gray-600 line-clamp-2">{truncate(stripHtml(excerpt), 140)}</p>}
                    {post.published_at && (
                      <div className="mt-2 flex items-center gap-1 text-xs text-gray-400">
                        <Calendar size={11} />
                        {formatDate(post.published_at, lang)}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
