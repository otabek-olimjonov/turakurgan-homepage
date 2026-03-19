import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SEOHead from '@/components/common/SEOHead';
import { useSearch } from '@/hooks/useSearch';
import { localize } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

export default function SearchPage() {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const { data, isLoading } = useSearch(q);

  const posts = data?.posts ?? [];
  const tourism = data?.tourism ?? [];
  const events = data?.events ?? [];
  const total = posts.length + tourism.length + events.length;

  return (
    <>
      <SEOHead title={`Qidiruv: ${q}`} description="" path="/qidiruv" noindex />
      <Header />
      <main className="container-custom py-8 max-w-3xl">
        {/* Search input */}
        <form
          onSubmit={e => { e.preventDefault(); const v = (e.currentTarget.elements.namedItem('q') as HTMLInputElement).value; setSearchParams({ q: v }); }}
          className="mb-8 flex gap-2"
        >
          <input
            name="q"
            defaultValue={q}
            placeholder="Qidirish..."
            className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button type="submit" className="btn-primary px-5">
            <Search size={18} />
          </button>
        </form>

        {q && (
          <p className="mb-6 text-sm text-gray-500">
            "{q}" bo'yicha {isLoading ? '...' : total} natija topildi
          </p>
        )}

        {isLoading && (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
          </div>
        )}

        {!isLoading && total === 0 && q && (
          <p className="py-16 text-center text-gray-400">Natija topilmadi.</p>
        )}

        {/* Results */}
        {posts.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-gray-700">Yangiliklar</h2>
            <div className="space-y-3">
              {posts.map(p => (
                <Link key={p.id} to={`/yangiliklar/${p.slug}`}
                  className="block rounded-xl border border-gray-200 bg-white p-4 hover:border-primary/40 transition-colors">
                  <p className="font-medium text-gray-900">{localize(p, 'title', lang)}</p>
                  <p className="mt-1 text-sm text-gray-500 line-clamp-2">{localize(p, 'excerpt', lang)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {tourism.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-gray-700">Turizm joylari</h2>
            <div className="space-y-3">
              {tourism.map(t => (
                <Link key={t.id} to={`/turizm/${t.slug}`}
                  className="block rounded-xl border border-gray-200 bg-white p-4 hover:border-primary/40 transition-colors">
                  <p className="font-medium text-gray-900">{localize(t, 'name', lang)}</p>
                  <p className="mt-1 text-sm text-gray-500 line-clamp-1">{localize(t, 'description', lang)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {events.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-gray-700">Tadbirlar</h2>
            <div className="space-y-3">
              {events.map(e => (
                <Link key={e.id} to={`/tadbirlar/${e.slug}`}
                  className="block rounded-xl border border-gray-200 bg-white p-4 hover:border-primary/40 transition-colors">
                  <p className="font-medium text-gray-900">{localize(e, 'title', lang)}</p>
                  <p className="mt-1 text-sm text-gray-500">{e.location}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
