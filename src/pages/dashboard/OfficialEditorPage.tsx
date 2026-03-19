import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { ChevronLeft, Save } from 'lucide-react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import ImageUploader from '@/components/common/ImageUploader';
import { useCreateOfficial, useUpdateOfficial } from '@/hooks/useOfficials';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import type { Official } from '@/types';

type LangCode = 'uz' | 'ru' | 'en';

function useOfficialById(id?: string) {
  return useQuery<Official | null>({
    queryKey: ['official', 'id', id],
    queryFn: async () => {
      const { data, error } = await supabase.from('officials').select('*').eq('id', id!).single();
      if (error) return null;
      return data as Official;
    },
    enabled: !!id,
  });
}

const schema = z.object({
  full_name_uz: z.string().min(1),
  full_name_ru: z.string().optional(),
  full_name_en: z.string().optional(),
  position_uz:  z.string().min(1),
  position_ru:  z.string().optional(),
  position_en:  z.string().optional(),
  bio_uz:       z.string().optional().or(z.literal('')),
  bio_ru:       z.string().optional().or(z.literal('')),
  bio_en:       z.string().optional().or(z.literal('')),
  photo_url:    z.string().optional().or(z.literal('')),
  email:        z.string().email().optional().or(z.literal('')),
  phone:        z.string().optional(),
  sort_order:   z.coerce.number().default(0),
  is_visible:   z.boolean().default(true),
});
type FormData = z.infer<typeof schema>;

const LANG_TABS = [
  { code: 'uz' as LangCode, label: "O'zbek" },
  { code: 'ru' as LangCode, label: 'Русский' },
  { code: 'en' as LangCode, label: 'English' },
];

export default function OfficialEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { data: existing } = useOfficialById(id);
  const { mutateAsync: create } = useCreateOfficial();
  const { mutateAsync: update } = useUpdateOfficial();
  const [activeLang, setActiveLang] = useState<LangCode>('uz');
  const [saving, setSaving] = useState(false);
  // Track photo URL outside RHF to avoid stale-closure issues with async upload
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const photoUrlRef = useRef<string>('');

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { sort_order: 0, is_visible: true, bio_uz: '', bio_ru: '', bio_en: '', photo_url: '', full_name_ru: '', full_name_en: '', position_ru: '', position_en: '' },
  });

  useEffect(() => {
    if (existing) {
      reset({
        ...existing,
        full_name_ru: existing.full_name_ru ?? '',
        full_name_en: existing.full_name_en ?? '',
        position_ru:  existing.position_ru  ?? '',
        position_en:  existing.position_en  ?? '',
        bio_uz:       existing.bio_uz       ?? '',
        bio_ru:       existing.bio_ru       ?? '',
        bio_en:       existing.bio_en       ?? '',
        photo_url:    existing.photo_url    ?? '',
        email:        existing.email        ?? '',
        phone:        existing.phone        ?? '',
      });
      // Sync photo URL state with loaded data
      const url = existing.photo_url ?? '';
      setPhotoUrl(url);
      photoUrlRef.current = url;
    }
  }, [existing, reset]);

  async function onSubmit(data: FormData) {
    setSaving(true);
    // Use the ref for photo URL — guaranteed to be up-to-date regardless of render cycles
    const finalData = { ...data, photo_url: photoUrlRef.current || undefined };
    try {
      if (isEdit) {
        await update({ id: id!, ...finalData });
        toast.success('Muvaffaqiyatli saqlandi');
      } else {
        await create(finalData);
        toast.success('Rahbar qo\'shildi');
        navigate('/dashboard/officials');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Xatolik yuz berdi';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  function onInvalid() {
    // If UZ required fields fail, switch to UZ tab so user can see the errors
    if (errors.full_name_uz || errors.position_uz) {
      setActiveLang('uz');
    }
    toast.error('Majburiy maydonlarni to\'ldiring (O\'zbek tili)');
  }

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/dashboard/officials" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800">
          <ChevronLeft size={16} /> Rahbariyat
        </Link>
        <div className="ml-auto">
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-1.5 text-sm">
            <Save size={15} /> {saving ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-5">
          <div className="flex gap-1 rounded-xl bg-gray-100 p-1 w-fit">
            {LANG_TABS.map(({ code, label }) => (
              <button key={code} type="button" onClick={() => setActiveLang(code)}
                className={cn('rounded-lg px-4 py-1.5 text-sm font-medium transition-colors', activeLang === code ? 'bg-white text-primary shadow-sm' : 'text-gray-500')}>
                {label}
              </button>
            ))}
          </div>

          <div className="card p-5 space-y-4">
            <h2 className="text-sm font-semibold text-gray-700">Shaxsiy ma'lumotlar ({activeLang.toUpperCase()})</h2>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                Ism-familiya {activeLang === 'uz' && <span className="text-red-500">*</span>}
              </label>
              <input {...register(`full_name_${activeLang}` as keyof FormData)}
                className={cn('w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary',
                  activeLang === 'uz' && errors.full_name_uz ? 'border-red-400' : 'border-gray-200')} />
              {activeLang === 'uz' && errors.full_name_uz && (
                <p className="mt-1 text-xs text-red-500">Majburiy maydon</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">
                Lavozim {activeLang === 'uz' && <span className="text-red-500">*</span>}
              </label>
              <input {...register(`position_${activeLang}` as keyof FormData)}
                className={cn('w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary',
                  activeLang === 'uz' && errors.position_uz ? 'border-red-400' : 'border-gray-200')} />
              {activeLang === 'uz' && errors.position_uz && (
                <p className="mt-1 text-xs text-red-500">Majburiy maydon</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Biografiya</label>
              <textarea {...register(`bio_${activeLang}` as keyof FormData)} rows={4}
                className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
          </div>

          <div className="card p-5 space-y-4">
            <h2 className="text-sm font-semibold text-gray-700">Aloqa ma'lumotlari</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600">Email</label>
                <input {...register('email')} type="email"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600">Telefon</label>
                <input {...register('phone')}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-5">
          <div className="card p-4">
            <h3 className="mb-3 text-sm font-semibold text-gray-700">Rasm</h3>
            <ImageUploader
              bucket="official-photos"
              currentUrl={photoUrl || undefined}
              onUpload={(url) => {
                setPhotoUrl(url);
                photoUrlRef.current = url;
              }}
            />
          </div>

          <div className="card p-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-600">Tartib raqami</label>
              <input {...register('sort_order')} type="number"
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div className="flex items-center gap-3">
              <Controller name="is_visible" control={control}
                render={({ field }) => (
                  <input id="is_visible" type="checkbox" checked={field.value} onChange={field.onChange}
                    className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                )} />
              <label htmlFor="is_visible" className="text-sm text-gray-700">Saytda ko'rinadigan</label>
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}
