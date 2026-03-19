import JsonLd from './JsonLd';
import { ORGANIZATION } from '@/lib/seo';
import type { Event } from '@/types';

interface EventSchemaProps {
  event: Event;
}

export default function EventSchema({ event }: EventSchemaProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title_uz,
    startDate: event.event_date,
    description: event.description_uz || '',
    image: event.cover_url ? [event.cover_url] : [],
    location: {
      '@type': 'Place',
      name: event.location || "To'raqo'rg'on",
      address: {
        '@type': 'PostalAddress',
        addressLocality: "To'raqo'rg'on",
        addressRegion: 'Namangan viloyati',
        addressCountry: 'UZ',
      },
    },
    organizer: {
      '@type': 'Organization',
      name: ORGANIZATION.name,
    },
    eventStatus: event.status === 'past'
      ? 'https://schema.org/EventScheduled'
      : 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  };

  return <JsonLd data={data} />;
}
