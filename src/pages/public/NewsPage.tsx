import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SEOHead from '@/components/common/SEOHead';
import Breadcrumb from '@/components/common/Breadcrumb';
import FeaturedPost from '@/components/posts/FeaturedPost';
import PostList from '@/components/posts/PostList';
import { usePosts } from '@/hooks/usePosts';
import type { PostCategory } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export default function NewsPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const TABS: { key: PostCategory | 'all'; label: string }[] = [
    { key: 'all',          label: t('common.all')               },
    { key: 'news',         label: t('categories.news')          },
    { key: 'announcement', label: t('categories.announcement')  },
    { key: 'press_release',label: t('categories.press_release') },
  ];

  const tab = (searchParams.get('tur') || 'all') as PostCategory | 'all';
  const page = parseInt(searchParams.get('sahifa') || '1', 10);
  const PER_PAGE = 12;

  const { data, isLoading } = usePosts({
    category: tab === 'all' ? undefined : tab,
    page,
    limit: PER_PAGE,
  });

  const posts = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / PER_PAGE);
  const featured = posts.find(p => p.is_featured);

  function setTab(key: PostCategory | 'all') {
    setSearchParams(key === 'all' ? { sahifa: '1' } : { tur: key, sahifa: '1' });
  }

  function setPage(p: number) {
    const params: Record<string, string> = { sahifa: String(p) };
    if (tab !== 'all') params.tur = tab;
    setSearchParams(params);
  }

  return (
    <>
      <SEOHead
        title="Yangiliklar — To'raqo'rg'on hokimiyati"
        description="To'raqo'rg'on tumani hokimiyatining rasmiy yangiliklari, e'lonlar va matbuot xabarlari."
        path="/yangiliklar"
      />
      <Header />
      <main className="container-custom py-8">
        <Breadcrumb items={[{ label: t('nav.news'), href: null }]} className="mb-6" />

        {/* Featured */}
        {!isLoading && featured && tab === 'all' && (
          <div className="mb-10">
            <FeaturedPost post={featured} />
          </div>
        )}

        {/* Filter tabs */}
        <div className="mb-8 flex flex-wrap gap-2 border-b border-gray-200 pb-4">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                tab === key
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Posts grid */}
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
          </div>
        ) : posts.length === 0 ? (
          <p className="py-16 text-center text-gray-400">{t('common.no_data')}</p>
        ) : (
          <PostList posts={posts} />
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="rounded-lg border p-2 disabled:opacity-40 hover:bg-gray-100"
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={cn(
                  'h-9 w-9 rounded-lg text-sm font-medium transition-colors',
                  p === page ? 'bg-primary text-white' : 'border hover:bg-gray-100'
                )}
              >
                {p}
              </button>
            ))}
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="rounded-lg border p-2 disabled:opacity-40 hover:bg-gray-100"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
