import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SEOHead from '@/components/common/SEOHead';
import Breadcrumb from '@/components/common/Breadcrumb';
import OfficialCard from '@/components/officials/OfficialCard';
import { useOfficials } from '@/hooks/useOfficials';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/ui/skeleton';

export default function OfficialsPage() {
  const { t } = useTranslation();
  const { data: officials, isLoading } = useOfficials();

  return (
    <>
      <SEOHead
        title="Rahbariyat — To'raqo'rg'on tumani hokimiyati"
        description="To'raqo'rg'on tumani hokimiyati rahbariyati — hokim va boshqa mas'ul xodimlar."
        path="/rahbariyat"
      />
      <Header />
      <main className="container-custom py-8">
        <Breadcrumb items={[{ label: t('nav.officials'), href: null }]} className="mb-6" />
        <h1 className="mb-8 text-3xl font-bold text-gray-900">{t('nav.officials')}</h1>

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
          </div>
        ) : (officials ?? []).length === 0 ? (
          <p className="py-16 text-center text-gray-400">{t('common.no_data')}</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {officials!.map(official => (
              <OfficialCard key={official.id} official={official} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
