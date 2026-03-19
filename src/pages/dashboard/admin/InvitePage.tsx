import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { Send, Trash2, Copy, CheckCheck } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import type { Invitation } from '@/types';

const SITE_URL = import.meta.env.VITE_SITE_URL ?? window.location.origin;

function useInvitations() {
  return useQuery<Invitation[]>({
    queryKey: ['invitations'],
    queryFn: async () => {
      const { data, error } = await supabase.from('invitations').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return (data as Invitation[]) ?? [];
    },
  });
}

function useCreateInvitation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ email, invited_by }: { email: string; invited_by: string }) => {
      const { data, error } = await supabase.from('invitations').insert({ email, invited_by }).select().single();
      if (error) throw error;
      return data as Invitation;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['invitations'] }),
  });
}

function useRevokeInvitation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('invitations').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['invitations'] }),
  });
}

const schema = z.object({ email: z.string().email('Noto\'g\'ri email') });
type FormData = z.infer<typeof schema>;

export default function InvitePage() {
  const { profile } = useAuthStore();
  const { data: invitations = [], isLoading } = useInvitations();
  const { mutateAsync: create } = useCreateInvitation();
  const { mutateAsync: revoke } = useRevokeInvitation();
  const [copied, setCopied] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: FormData) {
    await create({ email: data.email, invited_by: profile!.id });
    reset();
  }

  async function handleRevoke(id: string) {
    if (!confirm('Taklif bekor qilinsinmi?')) return;
    setRevoking(id);
    try { await revoke(id); } finally { setRevoking(null); }
  }

  function copyLink(token: string) {
    navigator.clipboard.writeText(`${SITE_URL}/auth/accept-invite?token=${token}`);
    setCopied(token);
    setTimeout(() => setCopied(null), 2000);
  }

  const pending  = invitations.filter(i => !i.accepted && new Date(i.expires_at) > new Date());
  const accepted = invitations.filter(i => i.accepted);
  const expired  = invitations.filter(i => !i.accepted && new Date(i.expires_at) <= new Date());

  return (
    <div className="space-y-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900">Moderator taklif qilish</h1>

      {/* Invite form */}
      <div className="card p-6 space-y-4">
        <h2 className="font-semibold text-gray-800">Yangi taklif</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="flex gap-3">
          <div className="flex-1">
            <input {...register('email')} type="email" placeholder="moderator@example.com"
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
          </div>
          <button type="submit" disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-60">
            <Send size={15} /> {isSubmitting ? 'Yuborilmoqda...' : 'Taklif yuborish'}
          </button>
        </form>
        <p className="text-xs text-gray-400">
          Taklif 3 kun davomida amal qiladi. Havola orqali yangi moderator ro'yxatdan o'tishi mumkin.
        </p>
      </div>

      {/* Pending */}
      {(isLoading || pending.length > 0) && (
        <Section title={`Kutilmoqda (${pending.length})`}>
          {isLoading
            ? <LoadingRows />
            : pending.map(inv => (
                <InviteRow key={inv.id} inv={inv}
                  onCopy={() => copyLink(inv.token)} copied={copied === inv.token}
                  onRevoke={() => handleRevoke(inv.id)} revoking={revoking === inv.id} />
              ))
          }
        </Section>
      )}

      {/* Accepted */}
      {accepted.length > 0 && (
        <Section title={`Qabul qilingan (${accepted.length})`}>
          {accepted.map(inv => <InviteRow key={inv.id} inv={inv} accepted />)}
        </Section>
      )}

      {/* Expired */}
      {expired.length > 0 && (
        <Section title={`Muddati o'tgan (${expired.length})`}>
          {expired.map(inv => (
            <InviteRow key={inv.id} inv={inv} expired
              onRevoke={() => handleRevoke(inv.id)} revoking={revoking === inv.id} />
          ))}
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-gray-700">{title}</h2>
      <div className="card overflow-hidden divide-y divide-gray-100">{children}</div>
    </div>
  );
}

function LoadingRows() {
  return <>{Array.from({ length: 2 }).map((_, i) => (
    <div key={i} className="px-4 py-3 flex items-center gap-4">
      <Skeleton className="h-4 w-48" />
      <Skeleton className="h-4 w-24 ml-auto" />
    </div>
  ))}</>;
}

function InviteRow({ inv, onCopy, copied, onRevoke, revoking, accepted, expired }: {
  inv: Invitation;
  onCopy?: () => void;
  copied?: boolean;
  onRevoke?: () => void;
  revoking?: boolean;
  accepted?: boolean;
  expired?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
      <span className="font-medium text-gray-900">{inv.email}</span>
      <span className="ml-auto text-gray-400 text-xs">
        {accepted ? `Qabul qilingan` : `Muddati: ${format(new Date(inv.expires_at), 'dd.MM.yyyy')}`}
      </span>
      {!accepted && onCopy && (
        <button onClick={onCopy} title="Havolani nusxalash"
          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
          {copied ? <CheckCheck size={15} className="text-green-500" /> : <Copy size={15} />}
        </button>
      )}
      {!accepted && onRevoke && (
        <button onClick={onRevoke} disabled={revoking} title="Bekor qilish"
          className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40">
          <Trash2 size={15} />
        </button>
      )}
    </div>
  );
}
