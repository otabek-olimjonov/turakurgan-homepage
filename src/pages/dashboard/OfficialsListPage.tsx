import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useAllOfficials, useDeleteOfficial, useUpdateOfficial } from '@/hooks/useOfficials';

export default function OfficialsListPage() {
  const { data: officials = [], isLoading } = useAllOfficials();
  const { mutateAsync: del } = useDeleteOfficial();
  const { mutateAsync: update } = useUpdateOfficial();
  const [deleting, setDeleting] = useState<string | null>(null);

  async function handleDelete(id: string) {
    if (!confirm('Ushbu rasmiyni oʻchirishni tasdiqlaysizmi?')) return;
    setDeleting(id);
    try { await del(id); } finally { setDeleting(null); }
  }

  async function toggleVisibility(id: string, current: boolean) {
    await update({ id, is_visible: !current });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Rahbariyat</h1>
        <Link to="/dashboard/officials/new"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">
          <Plus size={16} /> Yangi rasmiй
        </Link>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-left text-xs font-semibold uppercase text-gray-500">
              <th className="px-4 py-3">Rasmiй</th>
              <th className="px-4 py-3">Lavozim</th>
              <th className="px-4 py-3">Tartib</th>
              <th className="px-4 py-3">Ko'rinish</th>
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
              : officials.length === 0
              ? <tr><td colSpan={5} className="px-4 py-12 text-center text-gray-400">Rasmiylar topilmadi</td></tr>
              : officials.map(official => (
                  <tr key={official.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {official.photo_url
                          ? <img src={official.photo_url} alt="" className="h-9 w-9 rounded-full object-cover" />
                          : <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                              {official.full_name_uz.charAt(0)}
                            </div>
                        }
                        <span className="font-medium text-gray-900">{official.full_name_uz}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{official.position_uz}</td>
                    <td className="px-4 py-3 text-gray-500">{official.sort_order}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleVisibility(official.id, official.is_visible)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${official.is_visible ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {official.is_visible ? 'Ko\'rinadigan' : 'Yashirilgan'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Link to={`/dashboard/officials/${official.id}`}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-primary/10 hover:text-primary">
                          <Pencil size={15} />
                        </Link>
                        <button onClick={() => handleDelete(official.id)} disabled={deleting === official.id}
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
