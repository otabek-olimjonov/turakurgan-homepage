import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

const LANGUAGES = [
  { code: 'uz', label: "O'z" },
  { code: 'ru', label: 'Ру' },
  { code: 'en', label: 'En' },
];

interface LanguageSwitcherProps {
  className?: string;
}

export default function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { i18n } = useTranslation();

  function changeLanguage(code: string) {
    i18n.changeLanguage(code);
    localStorage.setItem('i18nextLng', code);
  }

  return (
    <div className={cn('flex items-center gap-0.5', className)} role="navigation" aria-label="Language switcher">
      {LANGUAGES.map(({ code, label }) => (
        <button
          key={code}
          onClick={() => changeLanguage(code)}
          className={cn(
            'rounded px-2 py-0.5 text-xs font-medium transition-colors',
            i18n.language === code
              ? 'bg-white text-primary'
              : 'text-white/70 hover:text-white hover:bg-white/20'
          )}
          aria-label={`Switch to ${label}`}
          aria-current={i18n.language === code ? 'true' : undefined}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
