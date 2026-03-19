import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useAllTourismPlaces, useDeleteTourismPlace } from '@/hooks/useTourism';
import { localize } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

export default function TourismListPage() {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const { data: places, isLoading } = useAllTourismPlaces();
  const { mutate: deletePlace } = useDeleteTourismPlace();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Turizm joylari</h1>
        <Link to="/dashboard/tourism/new" className="btn-primary flex items-center gap-1.5">
          <Plus size={16} /> Yangi joy
        </Link>
      </div>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Nomi</th>
              <th className="hidden px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase sm:table-cell">Kategoriya</th>
              <th className="hidden px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase md:table-cell">Holat</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading && <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400">Yuklanmoqda...</td></tr>}
            {!isLoading && (places ?? []).length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400">Joy yo'q</td></tr>}
            {(places ?? []).map(p => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900 max-w-xs">
                  <div className="flex items-center gap-3">
                    {p.cover_url && <img src={p.cover_url} alt="" className="h-8 w-8 rounded object-cover" />}
                    <span className="line-clamp-1">{localize(p, 'name', lang)}</span>
                  </div>
                </td>
                <td className="hidden px-4 py-3 text-gray-500 capitalize sm:table-cell">{p.category}</td>
                <td className="hidden px-4 py-3 md:table-cell">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${p.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {p.status === 'published' ? 'Nashr' : 'Qoralama'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Link to={`/dashboard/tourism/${p.id}`} className="rounded p-1.5 text-gray-400 hover:bg-primary/10 hover:text-primary"><Pencil size={15} /></Link>
                    <button onClick={() => { if (window.confirm('O\'chirishni tasdiqlaysizmi?')) deletePlace(p.id); }}
                      className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500"><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
