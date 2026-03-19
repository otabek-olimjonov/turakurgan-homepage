import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard, FileText, MapPin, Calendar, Users, Settings,
  UserPlus, LogOut, Menu, X, ChevronRight, Globe,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';

function NavItem({
  to, icon: Icon, label, end = false,
}: { to: string; icon: React.ElementType; label: string; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
          isActive
            ? 'bg-primary text-white shadow-sm'
            : 'text-gray-600 hover:bg-gray-100 hover:text-primary'
        )
      }
    >
      <Icon size={17} />
      <span>{label}</span>
    </NavLink>
  );
}

export default function DashboardLayout() {
  const { t } = useTranslation();
  const { profile, signOut } = useAuthStore();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isSuperadmin = profile?.role === 'superadmin';

  async function handleSignOut() {
    await signOut();
    navigate('/auth/login');
  }

  const Sidebar = () => (
    <aside className="flex h-full flex-col gap-1 overflow-y-auto bg-white p-4 shadow-md">
      {/* Logo */}
      <Link to="/" className="mb-4 flex items-center gap-3 px-1">
        <img
          src="/logo.svg"
          alt="O'zbekiston Respublikasi gerbi"
          className="h-9 w-9 object-contain drop-shadow-sm"
        />
        <div className="leading-tight">
          <div className="text-sm font-semibold text-primary">To'raqo'rg'on</div>
          <div className="text-xs text-gray-400">Boshqaruv paneli</div>
        </div>
      </Link>

      {/* Nav groups */}
      <div className="space-y-1">
        <NavItem to="/dashboard" icon={LayoutDashboard} label={t('dashboard.overview')} end />
        <NavItem to="/dashboard/posts" icon={FileText} label={t('dashboard.posts')} />
        <NavItem to="/dashboard/tourism" icon={MapPin} label={t('dashboard.tourism')} />
        <NavItem to="/dashboard/events" icon={Calendar} label={t('dashboard.events')} />
      </div>

      {isSuperadmin && (
        <>
          <div className="my-2 border-t border-gray-100" />
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">
            Superadmin
          </p>
          <div className="space-y-1">
            <NavItem to="/dashboard/officials" icon={Users} label={t('dashboard.officials')} />
            <NavItem to="/dashboard/settings" icon={Settings} label={t('dashboard.settings')} />
            <NavItem to="/dashboard/admin/users" icon={Users} label={t('dashboard.users')} />
            <NavItem to="/dashboard/admin/invite" icon={UserPlus} label={t('dashboard.invite')} />
          </div>
        </>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* View site link */}
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-500 hover:text-primary hover:bg-gray-100"
      >
        <Globe size={16} />
        Saytni ko'rish
        <ChevronRight size={14} className="ml-auto" />
      </a>

      {/* Profile + sign out */}
      <div className="mt-1 border-t border-gray-100 pt-3">
        <div className="mb-2 px-3">
          <div className="text-sm font-medium text-gray-800 truncate">{profile?.full_name || 'Admin'}</div>
          <div className="text-xs text-gray-400 capitalize">{profile?.role}</div>
        </div>
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors"
        >
          <LogOut size={16} />
          {t('auth.logout')}
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Desktop sidebar */}
      <div className="hidden w-64 shrink-0 lg:flex lg:flex-col">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-64 flex flex-col">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile topbar */}
        <div className="flex h-14 items-center gap-4 border-b border-gray-200 bg-white px-4 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-md p-2 text-gray-600 hover:bg-gray-100"
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>
          <span className="font-semibold text-primary">Boshqaruv</span>
          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-auto rounded-md p-2 text-gray-600 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
