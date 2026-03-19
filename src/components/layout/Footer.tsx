import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Phone, Mail, MapPin, Clock, Send, Facebook, Instagram, Youtube } from 'lucide-react';
import { useSiteSettings } from '@/hooks/useSiteSettings';

export default function Footer() {
  const { t } = useTranslation();
  const { data: settings } = useSiteSettings();
  const contact = settings?.contact_info;
  const social = settings?.social_links;
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Col 1 — branding */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img
                src="/logo.svg"
                alt="O'zbekiston Respublikasi gerbi"
                className="h-10 w-10 object-contain"
              />
              <div className="leading-tight">
                <div className="font-semibold text-white text-sm">To'raqo'rg'on</div>
                <div className="text-xs text-gray-400">{t('nav.home')} — Namangan viloyati</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-gray-400">
              To'raqo'rg'on tumani hokimiyatining rasmiy veb-sayti. Barcha rasmiy ma'lumotlar, yangiliklar va xizmatlar.
            </p>
            {/* Social links */}
            <div className="mt-5 flex items-center gap-3">
              {social?.telegram && (
                <a href={social.telegram} target="_blank" rel="noopener noreferrer"
                  className="p-2 rounded-full bg-white/10 hover:bg-primary transition-colors" aria-label="Telegram">
                  <Send size={16} />
                </a>
              )}
              {social?.facebook && (
                <a href={social.facebook} target="_blank" rel="noopener noreferrer"
                  className="p-2 rounded-full bg-white/10 hover:bg-primary transition-colors" aria-label="Facebook">
                  <Facebook size={16} />
                </a>
              )}
              {social?.instagram && (
                <a href={social.instagram} target="_blank" rel="noopener noreferrer"
                  className="p-2 rounded-full bg-white/10 hover:bg-primary transition-colors" aria-label="Instagram">
                  <Instagram size={16} />
                </a>
              )}
              {social?.youtube && (
                <a href={social.youtube} target="_blank" rel="noopener noreferrer"
                  className="p-2 rounded-full bg-white/10 hover:bg-primary transition-colors" aria-label="YouTube">
                  <Youtube size={16} />
                </a>
              )}
            </div>
          </div>

          {/* Col 2 — quick links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              {t('nav.home')} — Tezkor havolalar
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                [t('nav.news'),          '/yangiliklar'],
                [t('nav.announcements'), '/elon'],
                [t('nav.press'),         '/matbuot'],
                [t('nav.tourism'),       '/turizm'],
                [t('nav.events'),        '/tadbirlar'],
                [t('nav.officials'),     '/rahbariyat'],
                [t('nav.about'),         '/haqida'],
                [t('nav.contact'),       '/aloqa'],
              ].map(([label, path]) => (
                <li key={path}>
                  <Link to={path} className="hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3 — contact */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              {t('nav.contact')}
            </h3>
            <ul className="space-y-3 text-sm">
              {contact?.address && (
                <li className="flex gap-2">
                  <MapPin size={15} className="mt-0.5 shrink-0 text-secondary" />
                  <span>{contact.address}</span>
                </li>
              )}
              {contact?.phone && (
                <li className="flex gap-2">
                  <Phone size={15} className="mt-0.5 shrink-0 text-secondary" />
                  <a href={`tel:${contact.phone}`} className="hover:text-white">{contact.phone}</a>
                </li>
              )}
              {contact?.email && (
                <li className="flex gap-2">
                  <Mail size={15} className="mt-0.5 shrink-0 text-secondary" />
                  <a href={`mailto:${contact.email}`} className="hover:text-white">{contact.email}</a>
                </li>
              )}
              {contact?.workingHours && (
                <li className="flex gap-2">
                  <Clock size={15} className="mt-0.5 shrink-0 text-secondary" />
                  <span>{contact.workingHours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container-custom flex flex-col items-center justify-between gap-2 py-4 text-xs text-gray-500 sm:flex-row">
          <span>© {year} To'raqo'rg'on tumani hokimiyati. Barcha huquqlar himoyalangan.</span>
          <span>Namangan viloyati, O'zbekiston</span>
        </div>
      </div>
    </footer>
  );
}
