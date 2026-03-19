import TourismCard from './TourismCard';
import type { TourismPlace } from '@/types';

interface TourismGridProps {
  places: TourismPlace[];
}

export default function TourismGrid({ places }: TourismGridProps) {
  if (places.length === 0) return null;
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {places.map(place => (
        <TourismCard key={place.id} place={place} />
      ))}
    </div>
  );
}
