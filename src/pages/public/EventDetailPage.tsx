import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, MapPin } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SEOHead from '@/components/common/SEOHead';
import Breadcrumb from '@/components/common/Breadcrumb';
import { RichTextDisplay } from '@/components/common/RichTextDisplay';
import EventSchema from '@/components/seo/EventSchema';
import { useEvent } from '@/hooks/useEvents';
import { localize, formatDate } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

export default function EventDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { i18n, t } = useTranslation();
  const lang = i18n.language;
  const { data: event, isLoading, isError } = useEvent(slug!);

  if (isLoading) return (
    <>
      <Header />
      <main className="container-custom py-12 space-y-4">
        <Skeleton className="h-72 w-full rounded-2xl" />
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-4 w-full" />
      </main>
      <Footer />
    </>
  );

  if (isError || !event) return (
    <>
      <Header />
      <main className="container-custom py-24 text-center">
        <h1 className="text-2xl font-bold">{t('events.not_found')}</h1>
        <Link to="/tadbirlar" className="mt-4 inline-block text-primary hover:underline">← {t('events.back')}</Link>
      </main>
      <Footer />
    </>
  );

  const title = localize(event, 'title', lang);
  const description = localize(event, 'description', lang);
  const content = localize(event, 'content', lang);

  return (
    <>
      <SEOHead
        title={`${title} — To'raqo'rg'on tadbirlari`}
        description={description}
        image={event.cover_url}
        path={`/tadbirlar/${event.slug}`}
      />
      <EventSchema event={event} />
      <Header />
      <main className="container-custom py-8 max-w-4xl">
        <Breadcrumb items={[
          { label: t('nav.events'), href: '/tadbirlar' },
          { label: title, href: null },
        ]} className="mb-6" />

        {event.cover_url && (
          <div className="mb-8 overflow-hidden rounded-2xl">
            <img src={event.cover_url} alt={title} width={1200} height={600} loading="eager"
              className="w-full max-h-[480px] object-cover" />
          </div>
        )}

        <h1 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl">{title}</h1>

        <div className="mb-6 flex flex-wrap gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1.5 text-primary">
            <Calendar size={15} />
            {formatDate(event.event_date, lang)}
          </span>
          {event.location && (
            <span className="flex items-center gap-1.5">
              <MapPin size={15} />
              {event.location}
            </span>
          )}
        </div>

        {description && <p className="mb-8 text-lg text-gray-600">{description}</p>}
        {content && <RichTextDisplay html={content} />}
      </main>
      <Footer />
    </>
  );
}
