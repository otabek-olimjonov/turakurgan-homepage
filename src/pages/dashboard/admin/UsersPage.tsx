import { useState } from 'react';
import { format } from 'date-fns';
import { UserX, UserCheck, Trash2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/types';
import { useAuthStore } from '@/store/authStore';

function useAllProfiles() {
  return useQuery<Profile[]>({
    queryKey: ['profiles', 'all'],
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('*').order('created_at');
      if (error) throw error;
      return (data as Profile[]) ?? [];
    },
  });
}

function useToggleUserActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase.from('profiles').update({ is_active }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profiles'] }),
  });
}

function useDeleteProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      // Delete from auth via admin API — requires service-role; here we just deactivate
      const { error } = await supabase.from('profiles').update({ is_active: false }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profiles'] }),
  });
}

const ROLE_LABELS: Record<string, string> = { superadmin: 'Superadmin', moderator: 'Moderator' };

export default function UsersPage() {
  const { profile: myProfile } = useAuthStore();
  const { data: profiles = [], isLoading } = useAllProfiles();
  const { mutateAsync: toggle } = useToggleUserActive();
  const { mutateAsync: del } = useDeleteProfile();
  const [processing, setProcessing] = useState<string | null>(null);

  async function handleToggle(id: string, current: boolean) {
    setProcessing(id);
    try { await toggle({ id, is_active: !current }); } finally { setProcessing(null); }
  }

  async function handleDelete(id: string) {
    if (!confirm('Foydalanuvchi hisobini o\'chirishni tasdiqlaysizmi?')) return;
    setProcessing(id);
    try { await del(id); } finally { setProcessing(null); }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Foydalanuvchilar</h1>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-left text-xs font-semibold uppercase text-gray-500">
              <th className="px-4 py-3">Foydalanuvchi</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Holat</th>
              <th className="px-4 py-3">Qo'shilgan</th>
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
              : profiles.map(p => {
                  const isMe = p.id === myProfile?.id;
                  return (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {p.avatar_url
                            ? <img src={p.avatar_url} alt="" className="h-8 w-8 rounded-full object-cover" />
                            : <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                {(p.full_name ?? '?').charAt(0).toUpperCase()}
                              </div>
                          }
                          <span className="font-medium text-gray-900">{p.full_name ?? '—'} {isMe && <span className="text-xs text-gray-400">(men)</span>}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${p.role === 'superadmin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                          {ROLE_LABELS[p.role]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                          {p.is_active ? 'Faol' : 'Bloklangan'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {format(new Date(p.created_at), 'dd.MM.yyyy')}
                      </td>
                      <td className="px-4 py-3">
                        {!isMe && (
                          <div className="flex justify-end gap-2">
                            <button onClick={() => handleToggle(p.id, p.is_active)} disabled={processing === p.id || isMe}
                              title={p.is_active ? 'Bloklash' : 'Faollashtirish'}
                              className="rounded-lg p-1.5 text-gray-400 hover:bg-yellow-50 hover:text-yellow-600 disabled:opacity-40">
                              {p.is_active ? <UserX size={15} /> : <UserCheck size={15} />}
                            </button>
                            <button onClick={() => handleDelete(p.id)} disabled={processing === p.id || p.role === 'superadmin'}
                              title="O'chirish"
                              className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40">
                              <Trash2 size={15} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
            }
          </tbody>
        </table>
      </div>
    </div>
  );
}
