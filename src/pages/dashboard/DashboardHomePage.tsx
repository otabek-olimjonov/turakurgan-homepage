import { Link } from 'react-router-dom';
import { FileText, MapPin, Calendar, Plus, Eye } from 'lucide-react';
import { useAllPosts } from '@/hooks/usePosts';
import { useAllTourismPlaces } from '@/hooks/useTourism';
import { useAllEvents } from '@/hooks/useEvents';
import { localize, formatDate } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

function StatCard({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: number; color: string }) {
  return (
    <div className={`rounded-xl p-5 text-white ${color}`}>
      <Icon size={22} className="mb-2 opacity-80" />
      <div className="text-3xl font-bold">{value}</div>
      <div className="text-sm opacity-80">{label}</div>
    </div>
  );
}

export default function DashboardHomePage() {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const { data: posts } = useAllPosts();
  const { data: tourism } = useAllTourismPlaces();
  const { data: events } = useAllEvents();

  const publishedPosts = (posts ?? []).filter(p => p.status === 'published').length;
  const draftPosts = (posts ?? []).filter(p => p.status === 'draft').length;
  const recentPosts = (posts ?? []).slice(0, 5);
  const upcomingEvents = (events ?? []).filter(e => e.status === 'upcoming').slice(0, 3);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Boshqaruv paneli</h1>
        <Link to="/dashboard/posts/new" className="btn-primary flex items-center gap-1.5">
          <Plus size={16} /> Yangi maqola
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard icon={FileText} label="Jami maqolalar" value={posts?.length ?? 0} color="bg-primary" />
        <StatCard icon={Eye} label="Nashr qilingan" value={publishedPosts} color="bg-secondary" />
        <StatCard icon={MapPin} label="Turizm joylari" value={tourism?.length ?? 0} color="bg-purple-500" />
        <StatCard icon={Calendar} label="Tadbirlar" value={events?.length ?? 0} color="bg-amber-500" />
      </div>

      {/* Recent posts */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">So'nggi maqolalar</h2>
          <Link to="/dashboard/posts" className="text-sm text-primary hover:underline">Barchasi</Link>
        </div>
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Sarlavha</th>
                <th className="hidden px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase sm:table-cell">Holat</th>
                <th className="hidden px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase md:table-cell">Sana</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentPosts.map(post => (
                <tr key={post.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900 max-w-xs truncate">
                    {localize(post, 'title', lang)}
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      post.status === 'published' ? 'bg-green-100 text-green-700' :
                      post.status === 'draft'     ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-gray-100 text-gray-600'
                    }`}>
                      {post.status === 'published' ? 'Nashr' : post.status === 'draft' ? 'Qoralama' : 'Arxiv'}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 text-gray-500 md:table-cell">
                    {post.published_at ? formatDate(post.published_at, lang) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/dashboard/posts/${post.id}`} className="text-primary hover:underline text-xs">Tahrirlash</Link>
                  </td>
                </tr>
              ))}
              {recentPosts.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400">Maqolalar yo'q</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Yangi maqola',    to: '/dashboard/posts/new',    icon: FileText },
          { label: 'Turizm joyi',     to: '/dashboard/tourism/new',  icon: MapPin   },
          { label: 'Yangi tadbir',    to: '/dashboard/events/new',   icon: Calendar },
        ].map(({ label, to, icon: Icon }) => (
          <Link key={to} to={to}
            className="flex items-center gap-3 rounded-xl border border-dashed border-gray-300 p-4 text-gray-600 hover:border-primary hover:text-primary transition-colors">
            <Icon size={18} />
            <span className="text-sm font-medium">{label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
