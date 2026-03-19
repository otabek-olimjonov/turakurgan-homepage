import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, Menu, X, LayoutDashboard } from 'lucide-react';
import LanguageSwitcher from '@/components/common/LanguageSwitcher';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { key: 'nav.home',      to: '/'           },
  { key: 'nav.news',      to: '/yangiliklar'},
  { key: 'nav.tourism',   to: '/turizm'     },
  { key: 'nav.events',    to: '/tadbirlar'  },
  { key: 'nav.officials', to: '/rahbariyat' },
  { key: 'nav.about',     to: '/haqida'     },
  { key: 'nav.contact',   to: '/aloqa'      },
];

export default function Header() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/qidiruv?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      {/* Top bar */}
      <div className="bg-primary">
        <div className="container-custom flex items-center justify-between py-1.5 text-xs text-white/80">
          <span>To'raqo'rg'on tumani hokimiyati — Namangan viloyati</span>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="container-custom flex h-16 items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <img
            src="/logo.svg"
            alt="O'zbekiston Respublikasi gerbi"
            className="h-10 w-10 object-contain drop-shadow-sm"
          />
          <div className="hidden sm:block leading-tight">
            <div className="font-semibold text-primary text-sm">To'raqo'rg'on</div>
            <div className="text-xs text-gray-500">Hokimiyati</div>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.slice(1).map(({ key, to }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  isActive
                    ? 'text-primary bg-primary/10'
                    : 'text-gray-600 hover:text-primary hover:bg-gray-100'
                )
              }
            >
              {t(key)}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {/* Search */}
          {searchOpen ? (
            <form onSubmit={handleSearch} className="flex items-center">
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={t('common.search')}
                className="w-48 rounded-l-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="submit"
                className="rounded-r-md bg-primary px-3 py-1.5 text-white hover:bg-primary/90"
              >
                <Search size={16} />
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="ml-1 p-1 text-gray-500 hover:text-gray-800"
              >
                <X size={16} />
              </button>
            </form>
          ) : (
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded-md text-gray-600 hover:text-primary hover:bg-gray-100"
              aria-label={t('common.search')}
            >
              <Search size={18} />
            </button>
          )}

          {user ? (
            <Link
              to="/dashboard"
              className="hidden sm:flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm text-white hover:bg-primary/90"
            >
              <LayoutDashboard size={15} />
              {t('dashboard.title')}
            </Link>
          ) : (
            <Link
              to="/auth/login"
              className="hidden sm:block rounded-md border border-primary px-3 py-1.5 text-sm text-primary hover:bg-primary hover:text-white transition-colors"
            >
              {t('auth.login')}
            </Link>
          )}

          {/* Mobile hamburger */}
          <button
            className="lg:hidden p-2 rounded-md text-gray-600 hover:text-primary"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-gray-100 bg-white pb-4">
          <nav className="container-custom flex flex-col gap-1 pt-3">
            {NAV_LINKS.map(({ key, to }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'px-3 py-2 rounded-md text-sm font-medium',
                    isActive ? 'text-primary bg-primary/10' : 'text-gray-700 hover:bg-gray-100'
                  )
                }
              >
                {t(key)}
              </NavLink>
            ))}
            {user ? (
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm text-white"
              >
                <LayoutDashboard size={15} />
                {t('dashboard.title')}
              </Link>
            ) : (
              <Link
                to="/auth/login"
                onClick={() => setMobileOpen(false)}
                className="mt-2 rounded-md border border-primary px-3 py-2 text-sm text-primary text-center"
              >
                {t('auth.login')}
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
