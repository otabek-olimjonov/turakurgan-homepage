import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapPin } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SEOHead from '@/components/common/SEOHead';
import Breadcrumb from '@/components/common/Breadcrumb';
import { RichTextDisplay } from '@/components/common/RichTextDisplay';
import TourismSchema from '@/components/seo/TourismSchema';
import { useTourismPlace } from '@/hooks/useTourism';
import { localize } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

export default function TourismDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { i18n, t } = useTranslation();
  const lang = i18n.language;
  const { data: place, isLoading, isError } = useTourismPlace(slug!);

  if (isLoading) return (
    <>
      <Header />
      <main className="container-custom py-12 space-y-6">
        <Skeleton className="h-80 w-full rounded-2xl" />
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-4 w-full" />
      </main>
      <Footer />
    </>
  );

  if (isError || !place) return (
    <>
      <Header />
      <main className="container-custom py-24 text-center">
        <h1 className="text-2xl font-bold">{t('tourism.not_found')}</h1>
        <Link to="/turizm" className="mt-4 inline-block text-primary hover:underline">← {t('tourism.back')}</Link>
      </main>
      <Footer />
    </>
  );

  const name = localize(place, 'name', lang);
  const description = localize(place, 'description', lang);
  const content = localize(place, 'content', lang);

  return (
    <>
      <SEOHead
        title={`${name} — To'raqo'rg'on turizmi`}
        description={description}
        image={place.cover_url}
        path={`/turizm/${place.slug}`}
      />
      <TourismSchema place={place} />
      <Header />
      <main className="container-custom py-8 max-w-4xl">
        <Breadcrumb items={[
          { label: t('nav.tourism'), href: '/turizm' },
          { label: name, href: null },
        ]} className="mb-6" />

        {place.cover_url && (
          <div className="mb-8 overflow-hidden rounded-2xl">
            <img
              src={place.cover_url}
              alt={`${name} — To'raqo'rg'on`}
              width={1200}
              height={600}
              loading="eager"
              className="w-full max-h-[500px] object-cover"
            />
          </div>
        )}

        <h1 className="mb-3 text-3xl font-bold text-gray-900 sm:text-4xl">{name}</h1>

        {place.address && (
          <p className="mb-6 flex items-center gap-1.5 text-sm text-gray-500">
            <MapPin size={15} className="text-primary" />
            {place.address}
          </p>
        )}

        {description && (
          <p className="mb-8 text-lg text-gray-600 leading-relaxed">{description}</p>
        )}

        {content && <RichTextDisplay html={content} />}

        {/* Gallery */}
        {place.gallery && place.gallery.length > 0 && (
          <div className="mt-10">
            <h2 className="mb-4 text-xl font-bold">Galereya</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {place.gallery.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`${name} — ${i + 1}`}
                  width={400}
                  height={300}
                  loading="lazy"
                  className="h-48 w-full rounded-xl object-cover cursor-pointer hover:opacity-90 transition-opacity"
                />
              ))}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
