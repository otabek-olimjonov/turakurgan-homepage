import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, MapPin } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SEOHead from '@/components/common/SEOHead';
import Breadcrumb from '@/components/common/Breadcrumb';
import EventSchema from '@/components/seo/EventSchema';
import { useEvents } from '@/hooks/useEvents';
import { localize, formatDate } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

export default function EventsPage() {
  const { i18n, t } = useTranslation();
  const lang = i18n.language;
  const { data: upcoming, isLoading } = useEvents('upcoming');
  const { data: past } = useEvents('past');

  return (
    <>
      <SEOHead
        title="Tadbirlar — To'raqo'rg'on hokimiyati"
        description="To'raqo'rg'on tumanidagi rasmiy tadbirlar, anjumanlar va madaniy hodisalar."
        path="/tadbirlar"
      />
      <Header />
      <main className="container-custom py-8">
        <Breadcrumb items={[{ label: t('nav.events'), href: null }]} className="mb-6" />
        <h1 className="mb-8 text-3xl font-bold text-gray-900">{t('nav.events')}</h1>

        {/* Upcoming */}
        <h2 className="mb-4 text-xl font-semibold text-gray-700">{t('events.upcoming')}</h2>
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-10">
            {[1,2,3].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        ) : (upcoming ?? []).length === 0 ? (
          <p className="mb-10 text-gray-400">{t('events.no_upcoming')}</p>
        ) : (
          <div className="mb-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {(upcoming ?? []).map(ev => {
              const title = localize(ev, 'title', lang);
              const desc = localize(ev, 'description', lang);
              return (
                <article key={ev.id} className="card overflow-hidden group">
                  <EventSchema event={ev} />
                  {ev.cover_url && (
                    <Link to={`/tadbirlar/${ev.slug}`} className="block overflow-hidden">
                      <img src={ev.cover_url} alt={title} width={800} height={450} loading="lazy"
                        className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    </Link>
                  )}
                  <div className="p-5">
                    <div className="mb-2 flex items-center gap-2 text-xs text-primary font-medium">
                      <Calendar size={13} />
                      {formatDate(ev.event_date, lang)}
                    </div>
                    <Link to={`/tadbirlar/${ev.slug}`} className="block mb-2 font-semibold text-gray-900 hover:text-primary line-clamp-2">
                      {title}
                    </Link>
                    {desc && <p className="text-sm text-gray-500 line-clamp-2">{desc}</p>}
                    {ev.location && (
                      <div className="mt-3 flex items-center gap-1 text-xs text-gray-400">
                        <MapPin size={12} />{ev.location}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Past */}
        {(past ?? []).length > 0 && (
          <>
            <h2 className="mb-4 text-xl font-semibold text-gray-500">{t('events.past')}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 opacity-70">
              {(past ?? []).slice(0, 6).map(ev => {
                const title = localize(ev, 'title', lang);
                return (
                  <Link key={ev.id} to={`/tadbirlar/${ev.slug}`}
                    className="flex gap-3 rounded-xl border border-gray-200 bg-white p-4 hover:border-primary/30 transition-colors">
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-gray-100 text-gray-600">
                      <span className="text-lg font-bold leading-none">{new Date(ev.event_date).getDate()}</span>
                      <span className="text-xs">{new Date(ev.event_date).toLocaleString(lang, { month: 'short' })}</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800 line-clamp-2">{title}</p>
                      {ev.location && <p className="mt-1 text-xs text-gray-400">{ev.location}</p>}
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
