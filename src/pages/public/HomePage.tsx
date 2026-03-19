import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Users, Ruler, MapPin, CalendarDays } from 'lucide-react';
import Header from '@/components/layout/Header';
import HeroBanner from '@/components/layout/HeroBanner';
import Footer from '@/components/layout/Footer';
import SEOHead from '@/components/common/SEOHead';
import OrganizationSchema from '@/components/seo/OrganizationSchema';
import FeaturedPost from '@/components/posts/FeaturedPost';
import PostList from '@/components/posts/PostList';
import TourismGrid from '@/components/tourism/TourismGrid';
import OfficialCard from '@/components/officials/OfficialCard';
import AnnouncementBanner from '@/components/announcements/AnnouncementBanner';
import { usePosts } from '@/hooks/usePosts';
import { useTourismPlaces } from '@/hooks/useTourism';
import { useEvents } from '@/hooks/useEvents';
import { useOfficials } from '@/hooks/useOfficials';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { localize, formatDate } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

export default function HomePage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  const { data: newsData, isLoading: newsLoading } = usePosts({ category: 'news', limit: 6 });
  const { data: tourismData, isLoading: tourismLoading } = useTourismPlaces();
  const { data: eventsData } = useEvents('upcoming');
  const { data: officials } = useOfficials();
  const { data: settings } = useSiteSettings();
  const { data: announcementsData } = usePosts({ category: 'announcement', limit: 1 });

  const news = newsData?.data ?? [];
  const featured = news.find(p => p.is_featured) || news[0];
  const restNews = news.filter(p => p.id !== featured?.id).slice(0, 3);
  const tourismPlaces = (tourismData ?? []).slice(0, 6);
  const upcomingEvents = (eventsData ?? []).slice(0, 3);
  const stats = settings?.district_stats;
  const heroSlides = (settings?.hero_banner ?? []);
  const latestAnnouncement = announcementsData?.data?.[0];

  return (
    <>
      <SEOHead
        title="To'raqo'rg'on tumani hokimiyati — Namangan viloyati"
        description="To'raqo'rg'on tumani hokimiyatining rasmiy veb-sayti. Yangiliklar, e'lonlar, turizm va tadbirlar haqida ma'lumotlar."
        path="/"
      />
      <OrganizationSchema />

      {/* Sticky announcement banner */}
      {latestAnnouncement && <AnnouncementBanner announcement={latestAnnouncement} />}

      <Header />

      <main>
        {/* Full-width hero banner slider */}
        <HeroBanner slides={heroSlides} />

        {/* Featured post */}
        {featured && (
          <section className="container-custom py-8">
            <FeaturedPost post={featured} />
          </section>
        )}

        {/* District quick stats */}
        {stats && (
          <section className="bg-primary text-white">
            <div className="container-custom grid grid-cols-2 gap-px bg-white/20 sm:grid-cols-4">
              {[
                { icon: Users,        label: t('home.stats_population'),          value: stats.population },
                { icon: Ruler,        label: `${t('home.stats_area')} (km²)`,     value: stats.area },
                { icon: MapPin,       label: t('home.stats_villages'),             value: stats.villages },
                { icon: CalendarDays, label: t('home.stats_founded'),              value: stats.founded },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex flex-col items-center gap-1 bg-primary/95 px-4 py-6 text-center">
                  <Icon size={22} className="mb-1 opacity-80" />
                  <span className="text-2xl font-bold">{value ?? '—'}</span>
                  <span className="text-xs text-white/70">{label}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Latest news */}
        <section className="container-custom py-12">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">{t('nav.news')}</h2>
            <Link to="/yangiliklar" className="flex items-center gap-1 text-sm text-primary hover:underline">
              {t('common.viewAll')} <ArrowRight size={14} />
            </Link>
          </div>
          {newsLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1,2,3].map(i => <Skeleton key={i} className="h-72 rounded-xl" />)}
            </div>
          ) : (
            <PostList posts={restNews} />
          )}
        </section>

        {/* Tourism */}
        {tourismPlaces.length > 0 && (
          <section className="bg-gray-50 py-12">
            <div className="container-custom">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">{t('nav.tourism')}</h2>
                <Link to="/turizm" className="flex items-center gap-1 text-sm text-primary hover:underline">
                  {t('common.viewAll')} <ArrowRight size={14} />
                </Link>
              </div>
              {tourismLoading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}
                </div>
              ) : (
                <TourismGrid places={tourismPlaces} />
              )}
            </div>
          </section>
        )}

        {/* Upcoming events */}
        {upcomingEvents.length > 0 && (
          <section className="container-custom py-12">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">{t('nav.events')}</h2>
              <Link to="/tadbirlar" className="flex items-center gap-1 text-sm text-primary hover:underline">
                {t('common.viewAll')} <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingEvents.map(ev => {
                const title = localize(ev, 'title', lang);
                const desc = localize(ev, 'description', lang);
                return (
                  <Link
                    key={ev.id}
                    to={`/tadbirlar/${ev.slug}`}
                    className="card flex gap-4 p-5 hover:border-primary/30 border border-transparent transition-colors"
                  >
                    <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <span className="text-xl font-bold leading-none">
                        {new Date(ev.event_date).getDate()}
                      </span>
                      <span className="text-xs">
                        {new Date(ev.event_date).toLocaleString(lang, { month: 'short' })}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-gray-900 line-clamp-2 text-sm">{title}</h3>
                      {desc && <p className="mt-1 text-xs text-gray-500 line-clamp-2">{desc}</p>}
                      {ev.location && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                          <MapPin size={11} />{ev.location}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Officials teaser */}
        {officials && officials.length > 0 && (
          <section className="bg-gray-50 py-12">
            <div className="container-custom">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">{t('nav.officials')}</h2>
                <Link to="/rahbariyat" className="flex items-center gap-1 text-sm text-primary hover:underline">
                  {t('common.viewAll')} <ArrowRight size={14} />
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {officials.slice(0, 4).map(official => (
                  <OfficialCard key={official.id} official={official} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
