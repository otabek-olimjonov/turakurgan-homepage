import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SEOHead from '@/components/common/SEOHead';
import Breadcrumb from '@/components/common/Breadcrumb';
import { RichTextDisplay } from '@/components/common/RichTextDisplay';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/ui/skeleton';
import JsonLd from '@/components/seo/JsonLd';

export default function AboutPage() {
  const { i18n, t } = useTranslation();
  const lang = i18n.language;
  const { data: settings, isLoading } = useSiteSettings();

  const aboutHtml = settings?.about_content
    ? (settings.about_content as Record<string, string>)[lang] ||
      (settings.about_content as Record<string, string>)['uz'] || ''
    : '';

  const stats = settings?.district_stats as Record<string, string | number> | undefined;

  const faqSchema = stats ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: "To'raqo'rg'on tumanining aholisi qancha?",
        acceptedAnswer: { '@type': 'Answer', text: String(stats.population || '—') },
      },
      {
        '@type': 'Question',
        name: "To'raqo'rg'on tumani qachon tashkil etilgan?",
        acceptedAnswer: { '@type': 'Answer', text: String(stats.founded || '—') },
      },
      {
        '@type': 'Question',
        name: "To'raqo'rg'on tumani maydoni qancha?",
        acceptedAnswer: { '@type': 'Answer', text: `${stats.area || '—'} km²` },
      },
    ],
  } : null;

  return (
    <>
      <SEOHead
        title="To'raqo'rg'on tumani haqida — Namangan viloyati hokimiyati"
        description="To'raqo'rg'on tumani tarixi, geografiyasi, aholisi va iqtisodiyoti haqida rasmiy ma'lumotlar."
        path="/haqida"
      />
      {faqSchema && <JsonLd data={faqSchema} />}
      <Header />
      <main className="container-custom py-8 max-w-4xl">
        <Breadcrumb items={[{ label: t('seo.about_title'), href: null }]} className="mb-6" />
        <h1 className="mb-8 text-3xl font-bold text-gray-900">{t('about.title')}</h1>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-4 w-full" />)}
          </div>
        ) : aboutHtml ? (
          <RichTextDisplay html={aboutHtml} />
        ) : (
          <p className="text-gray-400">{t('about.no_data')}</p>
        )}

        {/* Stats table */}
        {stats && (
          <div className="mt-10 overflow-hidden rounded-xl border border-gray-200">
            <table className="w-full text-sm">
              <thead className="bg-primary text-white">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">{t('about.indicator')}</th>
                  <th className="px-4 py-3 text-left font-semibold">{t('about.data')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[
                  [t('home.stats_population'), stats.population],
                  [`${t('home.stats_area')} (km²)`, `${stats.area} km²`],
                  [t('home.stats_villages'), stats.villages],
                  [t('home.stats_founded'), stats.founded],
                ].map(([key, val]) => (
                  <tr key={String(key)} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-600">{key}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{val || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
