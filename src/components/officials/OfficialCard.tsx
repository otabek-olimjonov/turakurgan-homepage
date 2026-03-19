import { Mail, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { localize } from '@/lib/utils';
import type { Official } from '@/types';

interface OfficialCardProps {
  official: Official;
}

export default function OfficialCard({ official }: OfficialCardProps) {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const name = localize(official, 'full_name', lang);
  const position = localize(official, 'position', lang);
  const bio = localize(official, 'bio', lang);

  return (
    <div className="card flex flex-col items-center p-6 text-center">
      {official.photo_url ? (
        <img
          src={official.photo_url}
          alt={`${name} — ${position}`}
          width={120}
          height={120}
          loading="lazy"
          className="mb-4 h-28 w-28 rounded-full object-cover ring-4 ring-primary/10"
        />
      ) : (
        <div className="mb-4 flex h-28 w-28 items-center justify-center rounded-full bg-primary/10 text-primary text-3xl font-bold">
          {name.charAt(0)}
        </div>
      )}
      <h3 className="text-base font-semibold text-gray-900">{name}</h3>
      <p className="mt-1 text-sm text-primary font-medium">{position}</p>
      {bio && <p className="mt-2 text-sm text-gray-500 line-clamp-3">{bio}</p>}
      <div className="mt-4 flex flex-col items-center gap-1.5 text-sm">
        {official.email && (
          <a href={`mailto:${official.email}`} className="flex items-center gap-1.5 text-gray-500 hover:text-primary">
            <Mail size={14} />{official.email}
          </a>
        )}
        {official.phone && (
          <a href={`tel:${official.phone}`} className="flex items-center gap-1.5 text-gray-500 hover:text-primary">
            <Phone size={14} />{official.phone}
          </a>
        )}
      </div>
    </div>
  );
}
