import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';

// Lazy-load every page for code splitting
const HomePage            = lazy(() => import('@/pages/public/HomePage'));
const NewsPage            = lazy(() => import('@/pages/public/NewsPage'));
const AnnouncementsPage   = lazy(() => import('@/pages/public/AnnouncementsPage'));
const PressReleasesPage   = lazy(() => import('@/pages/public/PressReleasesPage'));
const PostDetailPage      = lazy(() => import('@/pages/public/PostDetailPage'));
const TourismPage         = lazy(() => import('@/pages/public/TourismPage'));
const TourismDetailPage   = lazy(() => import('@/pages/public/TourismDetailPage'));
const EventsPage          = lazy(() => import('@/pages/public/EventsPage'));
const EventDetailPage     = lazy(() => import('@/pages/public/EventDetailPage'));
const OfficialsPage       = lazy(() => import('@/pages/public/OfficialsPage'));
const AboutPage           = lazy(() => import('@/pages/public/AboutPage'));
const ContactPage         = lazy(() => import('@/pages/public/ContactPage'));
const SearchPage          = lazy(() => import('@/pages/public/SearchPage'));
const NotFoundPage        = lazy(() => import('@/pages/public/NotFoundPage'));

const LoginPage           = lazy(() => import('@/pages/auth/LoginPage'));
const AcceptInvitePage    = lazy(() => import('@/pages/auth/AcceptInvitePage'));

const DashboardHomePage   = lazy(() => import('@/pages/dashboard/DashboardHomePage'));
const PostsListPage       = lazy(() => import('@/pages/dashboard/PostsListPage'));
const PostEditorPage      = lazy(() => import('@/pages/dashboard/PostEditorPage'));
const TourismListPage     = lazy(() => import('@/pages/dashboard/TourismListPage'));
const TourismEditorPage   = lazy(() => import('@/pages/dashboard/TourismEditorPage'));
const EventsListPage      = lazy(() => import('@/pages/dashboard/EventsListPage'));
const EventEditorPage     = lazy(() => import('@/pages/dashboard/EventEditorPage'));
const OfficialsListPage   = lazy(() => import('@/pages/dashboard/OfficialsListPage'));
const OfficialEditorPage  = lazy(() => import('@/pages/dashboard/OfficialEditorPage'));
const SiteSettingsPage    = lazy(() => import('@/pages/dashboard/SiteSettingsPage'));
const UsersPage           = lazy(() => import('@/pages/dashboard/admin/UsersPage'));
const InvitePage          = lazy(() => import('@/pages/dashboard/admin/InvitePage'));

import DashboardLayout from '@/components/layout/DashboardLayout';

const PageLoader = () => (
  <div className="flex h-64 items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
  </div>
);

const withSuspense = (element: React.ReactNode) => (
  <Suspense fallback={<PageLoader />}>{element}</Suspense>
);

const router = createBrowserRouter([
  // ─── Public Routes ────────────────────────────────────────────────────────
  { path: '/',           element: withSuspense(<HomePage />) },
  { path: '/yangiliklar',element: withSuspense(<NewsPage />) },
  { path: '/elon',       element: withSuspense(<AnnouncementsPage />) },
  { path: '/matbuot',    element: withSuspense(<PressReleasesPage />) },
  { path: '/yangiliklar/:slug', element: withSuspense(<PostDetailPage />) },
  { path: '/elon/:slug',        element: withSuspense(<PostDetailPage />) },
  { path: '/matbuot/:slug',     element: withSuspense(<PostDetailPage />) },
  { path: '/turizm',            element: withSuspense(<TourismPage />) },
  { path: '/turizm/:slug',      element: withSuspense(<TourismDetailPage />) },
  { path: '/tadbirlar',         element: withSuspense(<EventsPage />) },
  { path: '/tadbirlar/:slug',   element: withSuspense(<EventDetailPage />) },
  { path: '/rahbariyat',        element: withSuspense(<OfficialsPage />) },
  { path: '/haqida',            element: withSuspense(<AboutPage />) },
  { path: '/aloqa',             element: withSuspense(<ContactPage />) },
  { path: '/qidiruv',           element: withSuspense(<SearchPage />) },

  // ─── Auth Routes ──────────────────────────────────────────────────────────
  { path: '/auth/login',          element: withSuspense(<LoginPage />) },
  { path: '/auth/accept-invite',  element: withSuspense(<AcceptInvitePage />) },

  // ─── Dashboard (protected) ────────────────────────────────────────────────
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: '/dashboard',                  element: withSuspense(<DashboardHomePage />) },
          { path: '/dashboard/posts',            element: withSuspense(<PostsListPage />) },
          { path: '/dashboard/posts/new',        element: withSuspense(<PostEditorPage />) },
          { path: '/dashboard/posts/:id',        element: withSuspense(<PostEditorPage />) },
          { path: '/dashboard/tourism',          element: withSuspense(<TourismListPage />) },
          { path: '/dashboard/tourism/new',      element: withSuspense(<TourismEditorPage />) },
          { path: '/dashboard/tourism/:id',      element: withSuspense(<TourismEditorPage />) },
          { path: '/dashboard/events',           element: withSuspense(<EventsListPage />) },
          { path: '/dashboard/events/new',       element: withSuspense(<EventEditorPage />) },
          { path: '/dashboard/events/:id',       element: withSuspense(<EventEditorPage />) },

          // ─── Superadmin only ─────────────────────────────────────────────
          {
            element: <AdminRoute />,
            children: [
              { path: '/dashboard/officials',        element: withSuspense(<OfficialsListPage />) },
              { path: '/dashboard/officials/new',    element: withSuspense(<OfficialEditorPage />) },
              { path: '/dashboard/officials/:id',    element: withSuspense(<OfficialEditorPage />) },
              { path: '/dashboard/settings',         element: withSuspense(<SiteSettingsPage />) },
              { path: '/dashboard/admin/users',      element: withSuspense(<UsersPage />) },
              { path: '/dashboard/admin/invite',     element: withSuspense(<InvitePage />) },
            ],
          },
        ],
      },
    ],
  },

  // ─── 404 ──────────────────────────────────────────────────────────────────
  { path: '*', element: withSuspense(<NotFoundPage />) },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
