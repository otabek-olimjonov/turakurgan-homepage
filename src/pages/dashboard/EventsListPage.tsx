import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Calendar, MapPin, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { useAllEvents, useDeleteEvent } from '@/hooks/useEvents';
import type { EventStatus } from '@/types';

const STATUS_BADGE: Record<EventStatus, string> = {
  upcoming:  'bg-blue-100 text-blue-700',
  ongoing:   'bg-green-100 text-green-700',
  past:      'bg-gray-100 text-gray-500',
  draft:     'bg-yellow-100 text-yellow-700',
};
const STATUS_LABEL: Record<EventStatus, string> = {
  upcoming: 'Kelayotgan', ongoing: "O'tkazilmoqda", past: "O'tdi", draft: 'Qoralama',
};

export default function EventsListPage() {
  const { data: events = [], isLoading } = useAllEvents();
  const { mutateAsync: del } = useDeleteEvent();
  const [deleting, setDeleting] = useState<string | null>(null);

  async function handleDelete(id: string) {
    if (!confirm('Ushbu tadbirni oʻchirishni tasdiqlaysizmi?')) return;
    setDeleting(id);
    try { await del(id); } finally { setDeleting(null); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Tadbirlar</h1>
        <Link to="/dashboard/events/new"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">
          <Plus size={16} /> Yangi tadbir
        </Link>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-left text-xs font-semibold uppercase text-gray-500">
              <th className="px-4 py-3">Tadbir</th>
              <th className="px-4 py-3">Sana</th>
              <th className="px-4 py-3">Joyi</th>
              <th className="px-4 py-3">Holat</th>
              <th className="px-4 py-3 text-right">Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 5 }).map((__, j) => (
                      <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                    ))}
                  </tr>
                ))
              : events.length === 0
              ? <tr><td colSpan={5} className="px-4 py-12 text-center text-gray-400">Tadbirlar topilmadi</td></tr>
              : events.map(event => (
                  <tr key={event.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 line-clamp-1">{event.title_uz}</p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                      <span className="flex items-center gap-1">
                        <Calendar size={13} className="text-gray-400" />
                        {format(new Date(event.event_date), 'dd.MM.yyyy')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {event.location
                        ? <span className="flex items-center gap-1"><MapPin size={13} className="text-gray-400" />{event.location}</span>
                        : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[event.status]}`}>
                        {STATUS_LABEL[event.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <a href={`/tadbirlar/${event.slug}`} target="_blank" rel="noopener noreferrer"
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
                          <Eye size={15} />
                        </a>
                        <Link to={`/dashboard/events/${event.id}`}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-primary/10 hover:text-primary">
                          <Pencil size={15} />
                        </Link>
                        <button onClick={() => handleDelete(event.id)} disabled={deleting === event.id}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
            }
          </tbody>
        </table>
      </div>
    </div>
  );
}
