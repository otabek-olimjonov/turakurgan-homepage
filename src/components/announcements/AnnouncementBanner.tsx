import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Megaphone, ArrowRight, X } from 'lucide-react';
import { useState } from 'react';
import { localize } from '@/lib/utils';
import type { Post } from '@/types';

interface AnnouncementBannerProps {
  announcement: Post;
}

export default function AnnouncementBanner({ announcement }: AnnouncementBannerProps) {
  const { i18n, t } = useTranslation();
  const lang = i18n.language;
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const title = localize(announcement, 'title', lang);

  return (
    <div className="sticky top-0 z-40 bg-amber-500 text-amber-950 shadow">
      <div className="container-custom flex items-center gap-3 py-2.5">
        <Megaphone size={16} className="shrink-0" />
        <span className="flex-1 text-sm font-medium line-clamp-1">{title}</span>
        <Link
          to={`/elon/${announcement.slug}`}
          className="flex items-center gap-1 shrink-0 text-xs font-semibold hover:underline"
        >
          {t('common.readMore')} <ArrowRight size={12} />
        </Link>
        <button
          onClick={() => setDismissed(true)}
          className="shrink-0 rounded p-0.5 hover:bg-amber-600/30"
          aria-label={t('common.close')}
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
