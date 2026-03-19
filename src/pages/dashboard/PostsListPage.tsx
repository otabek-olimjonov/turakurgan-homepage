import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, Pencil, Trash2, Eye } from 'lucide-react';
import { useAllPosts, useDeletePost } from '@/hooks/usePosts';
import { localize, formatDate } from '@/lib/utils';

export default function PostsListPage() {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const { data: posts, isLoading } = useAllPosts();
  const { mutate: deletePost } = useDeletePost();

  function handleDelete(id: string, title: string) {
    if (window.confirm(`"${title}" maqolasini o'chirishni tasdiqlaysizmi?`)) {
      deletePost(id);
    }
  }

  const STATUS_BADGE: Record<string, string> = {
    published: 'bg-green-100 text-green-700',
    draft:     'bg-yellow-100 text-yellow-700',
    archived:  'bg-gray-100 text-gray-600',
  };
  const STATUS_LABEL: Record<string, string> = {
    published: 'Nashr', draft: 'Qoralama', archived: 'Arxiv',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Maqolalar</h1>
        <Link to="/dashboard/posts/new" className="btn-primary flex items-center gap-1.5">
          <Plus size={16} /> Yangi maqola
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Sarlavha</th>
              <th className="hidden px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase sm:table-cell">Kategoriya</th>
              <th className="hidden px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase md:table-cell">Holat</th>
              <th className="hidden px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase lg:table-cell">Sana</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">Yuklanmoqda...</td></tr>
            )}
            {!isLoading && (posts ?? []).length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">Maqolalar yo'q</td></tr>
            )}
            {(posts ?? []).map(post => {
              const title = localize(post, 'title', lang);
              return (
                <tr key={post.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900 max-w-xs">
                    <span className="line-clamp-1">{title}</span>
                  </td>
                  <td className="hidden px-4 py-3 text-gray-500 sm:table-cell capitalize">
                    {post.category}
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[post.status]}`}>
                      {STATUS_LABEL[post.status]}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 text-gray-500 lg:table-cell">
                    {post.published_at ? formatDate(post.published_at, lang) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {post.status === 'published' && (
                        <a href={`/yangiliklar/${post.slug}`} target="_blank" rel="noopener noreferrer"
                          className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
                          <Eye size={15} />
                        </a>
                      )}
                      <Link to={`/dashboard/posts/${post.id}`}
                        className="rounded p-1.5 text-gray-400 hover:bg-primary/10 hover:text-primary">
                        <Pencil size={15} />
                      </Link>
                      <button onClick={() => handleDelete(post.id, title)}
                        className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
