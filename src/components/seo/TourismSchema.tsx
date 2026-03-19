import JsonLd from './JsonLd';
import type { TourismPlace } from '@/types';

interface TourismSchemaProps {
  place: TourismPlace;
}

export default function TourismSchema({ place }: TourismSchemaProps) {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'TouristAttraction',
    name: place.name_uz,
    description: place.description_uz || '',
    image: [
      ...(place.cover_url ? [place.cover_url] : []),
      ...(place.gallery ?? []),
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: place.address || '',
      addressLocality: "To'raqo'rg'on",
      addressRegion: 'Namangan viloyati',
      addressCountry: 'UZ',
    },
    ...(place.location_lat && place.location_lng
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: place.location_lat,
            longitude: place.location_lng,
          },
        }
      : {}),
    touristType: place.category,
  };

  return <JsonLd data={data} />;
}
