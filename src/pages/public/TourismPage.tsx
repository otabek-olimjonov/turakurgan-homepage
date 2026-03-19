import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SEOHead from '@/components/common/SEOHead';
import Breadcrumb from '@/components/common/Breadcrumb';
import TourismGrid from '@/components/tourism/TourismGrid';
import { useTourismPlaces } from '@/hooks/useTourism';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export default function TourismPage() {
  const { t } = useTranslation();
  const [category, setCategory] = useState('');
  const { data: places, isLoading } = useTourismPlaces(category || undefined);

  const CATEGORIES = [
    { key: '',             label: t('common.all')                },
    { key: 'nature',       label: t('categories.nature')         },
    { key: 'historical',   label: t('categories.historical')     },
    { key: 'cultural',     label: t('categories.cultural')       },
    { key: 'religious',    label: t('categories.religious')      },
    { key: 'recreational', label: t('categories.recreational')   },
  ];


  return (
    <>
      <SEOHead
        title="To'raqo'rg'on tumani turizmi — Namangan viloyati"
        description="To'raqo'rg'on tumanidagi tarixiy, madaniy, tabiat va diniy diqqatga sazovor joylar. Namangan viloyati Turizm."
        path="/turizm"
      />
      <Header />
      <main className="container-custom py-8">
        <Breadcrumb items={[{ label: t('nav.tourism'), href: null }]} className="mb-6" />
        <h1 className="mb-2 text-3xl font-bold text-gray-900">{t('nav.tourism')}</h1>
        <p className="mb-8 text-gray-500">{t('tourism.desc')}</p>

        {/* Category filter */}
        <div className="mb-8 flex flex-wrap gap-2">
          {CATEGORIES.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setCategory(key)}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                category === key
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        ) : (places ?? []).length === 0 ? (
          <p className="py-16 text-center text-gray-400">{t('common.no_data')}</p>
        ) : (
          <TourismGrid places={places ?? []} />
        )}
      </main>
      <Footer />
    </>
  );
}
