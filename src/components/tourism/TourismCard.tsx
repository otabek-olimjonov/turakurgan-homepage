import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapPin } from 'lucide-react';
import { localize, truncate } from '@/lib/utils';
import type { TourismPlace } from '@/types';

const CATEGORY_LABELS: Record<string, string> = {
  nature: 'Tabiat',
  historical: 'Tarixiy',
  cultural: 'Madaniy',
  religious: 'Diniy',
  recreational: 'Dam olish',
};

const CATEGORY_COLORS: Record<string, string> = {
  nature: 'bg-green-100 text-green-700',
  historical: 'bg-amber-100 text-amber-700',
  cultural: 'bg-blue-100 text-blue-700',
  religious: 'bg-purple-100 text-purple-700',
  recreational: 'bg-teal-100 text-teal-700',
};

interface TourismCardProps {
  place: TourismPlace;
}

export default function TourismCard({ place }: TourismCardProps) {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const name = localize(place, 'name', lang);
  const description = localize(place, 'description', lang);

  return (
    <article className="card group overflow-hidden flex flex-col">
      {place.cover_url && (
        <Link to={`/turizm/${place.slug}`} className="block overflow-hidden">
          <img
            src={place.cover_url}
            alt={`${name} — To'raqo'rg'on`}
            width={800}
            height={500}
            loading="lazy"
            className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
      )}
      <div className="flex flex-1 flex-col p-5">
        <span className={`mb-3 inline-block self-start rounded-full px-2.5 py-0.5 text-xs font-medium ${CATEGORY_COLORS[place.category]}`}>
          {CATEGORY_LABELS[place.category] || place.category}
        </span>
        <Link
          to={`/turizm/${place.slug}`}
          className="mb-2 text-base font-semibold text-gray-900 hover:text-primary transition-colors line-clamp-1"
        >
          {name}
        </Link>
        {description && (
          <p className="text-sm text-gray-500 leading-relaxed flex-1 line-clamp-3">
            {truncate(description, 120)}
          </p>
        )}
        {place.address && (
          <div className="mt-3 flex items-center gap-1 text-xs text-gray-400">
            <MapPin size={12} className="shrink-0" />
            <span className="truncate">{place.address}</span>
          </div>
        )}
      </div>
    </article>
  );
}
