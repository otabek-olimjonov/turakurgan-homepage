import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import SEOHead from '@/components/common/SEOHead';
import { cn } from '@/lib/utils';

const schema = z.object({
  full_name: z.string().min(2, 'Ism kiritilishi shart'),
  password:  z.string().min(8, 'Parol kamida 8 ta belgi'),
  confirm:   z.string(),
}).refine(d => d.password === d.confirm, {
  message: 'Parollar mos emas',
  path: ['confirm'],
});

type FormData = z.infer<typeof schema>;

export default function AcceptInvitePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'checking' | 'valid' | 'invalid' | 'done'>('checking');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteId, setInviteId] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (!token) { setStatus('invalid'); return; }
    supabase
      .from('invitations')
      .select('id, email, accepted, expires_at')
      .eq('token', token)
      .single()
      .then(({ data, error }) => {
        if (error || !data) { setStatus('invalid'); return; }
        if (data.accepted || new Date(data.expires_at) < new Date()) { setStatus('invalid'); return; }
        setInviteEmail(data.email);
        setInviteId(data.id);
        setStatus('valid');
      });
  }, [token]);

  async function onSubmit(data: FormData) {
    // Create Supabase auth user
    const { data: authData, error } = await supabase.auth.signUp({
      email: inviteEmail,
      password: data.password,
      options: { data: { full_name: data.full_name, role: 'moderator' } },
    });
    if (error || !authData.user) return;

    // Insert profile
    await supabase.from('profiles').insert({
      id: authData.user.id,
      full_name: data.full_name,
      role: 'moderator',
    });

    // Mark invitation as accepted
    await supabase.from('invitations').update({ accepted: true }).eq('id', inviteId);

    setStatus('done');
    setTimeout(() => navigate('/auth/login'), 3000);
  }

  return (
    <>
      <SEOHead title="Taklifni qabul qilish" description="" path="/auth/accept-invite" noindex />
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex flex-col items-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white text-lg font-bold mb-3">TH</div>
            <h1 className="text-xl font-bold text-gray-900">Akkaunt yaratish</h1>
          </div>

          {status === 'checking' && <p className="text-center text-gray-500">Tekshirilmoqda...</p>}

          {status === 'invalid' && (
            <div className="card p-8 text-center space-y-4">
              <AlertCircle size={40} className="mx-auto text-red-400" />
              <p className="font-semibold text-gray-800">Taklif yaroqsiz yoki muddati o'tgan</p>
              <Link to="/" className="btn-primary inline-block">Bosh sahifa</Link>
            </div>
          )}

          {status === 'done' && (
            <div className="card p-8 text-center space-y-4">
              <CheckCircle size={40} className="mx-auto text-secondary" />
              <p className="font-semibold text-gray-800">Muvaffaqiyatli ro'yxatdan o'tildi!</p>
              <p className="text-sm text-gray-500">Login sahifasiga yo'naltirilmoqda...</p>
            </div>
          )}

          {status === 'valid' && (
            <form onSubmit={handleSubmit(onSubmit)} className="card p-8 space-y-5">
              <p className="text-sm text-gray-600 border border-gray-200 rounded-lg px-3 py-2 bg-gray-50">
                Taklif: <strong>{inviteEmail}</strong>
              </p>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Ism Familiya</label>
                <input {...register('full_name')} className={cn('w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary', errors.full_name ? 'border-red-400' : 'border-gray-300')} />
                {errors.full_name && <p className="mt-1 text-xs text-red-500">{errors.full_name.message}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Parol</label>
                <input type="password" {...register('password')} className={cn('w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary', errors.password ? 'border-red-400' : 'border-gray-300')} />
                {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Parolni tasdiqlash</label>
                <input type="password" {...register('confirm')} className={cn('w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary', errors.confirm ? 'border-red-400' : 'border-gray-300')} />
                {errors.confirm && <p className="mt-1 text-xs text-red-500">{errors.confirm.message}</p>}
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                {isSubmitting ? 'Saqlanmoqda...' : 'Akkaunt yaratish'}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
