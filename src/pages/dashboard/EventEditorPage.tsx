import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { ChevronLeft, Save } from 'lucide-react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useWatch } from 'react-hook-form';
import TipTapEditor from '@/components/editor/TipTapEditor';
import ImageUploader from '@/components/common/ImageUploader';
import { useAllEvents, useCreateEvent, useUpdateEvent } from '@/hooks/useEvents';
import { useAuthStore } from '@/store/authStore';
import { generateSlug, cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import { useQuery } from '@tanstack/react-query';
import type { Event } from '@/types';

type LangCode = 'uz' | 'ru' | 'en';

function useEventById(id?: string) {
  return useQuery<Event | null>({
    queryKey: ['event', 'id', id],
    queryFn: async () => {
      const { data, error } = await supabase.from('events').select('*').eq('id', id!).single();
      if (error) return null;
      return data as Event;
    },
    enabled: !!id,
  });
}

const schema = z.object({
  title_uz:       z.string().min(1, 'Sarlavha kiritilishi shart'),
  title_ru:       z.string().optional(),
  title_en:       z.string().optional(),
  description_uz: z.string().optional(),
  description_ru: z.string().optional(),
  description_en: z.string().optional(),
  content_uz:     z.string().optional(),
  content_ru:     z.string().optional(),
  content_en:     z.string().optional(),
  cover_url:      z.string().optional(),
  slug:           z.string().min(1),
  event_date:     z.string().min(1, 'Sana kiritilishi shart'),
  location:       z.string().optional(),
  status:         z.enum(['upcoming', 'ongoing', 'past', 'draft']),
});
type FormData = z.infer<typeof schema>;

const LANG_TABS = [
  { code: 'uz' as LangCode, label: "O'zbek" },
  { code: 'ru' as LangCode, label: 'Русский' },
  { code: 'en' as LangCode, label: 'English' },
];

export default function EventEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuthStore();
  const isEdit = !!id;
  const { data: existing } = useEventById(id);
  const { mutateAsync: create } = useCreateEvent();
  const { mutateAsync: update } = useUpdateEvent();
  const [activeLang, setActiveLang] = useState<LangCode>('uz');
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, control, setValue, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'upcoming' },
  });

  useEffect(() => {
    if (existing) reset({
      ...existing,
      event_date: existing.event_date?.slice(0, 16) ?? '',
    });
  }, [existing, reset]);

  const titleUz = useWatch({ control, name: 'title_uz' });
  useEffect(() => {
    if (!isEdit && titleUz) setValue('slug', generateSlug(titleUz));
  }, [titleUz, isEdit, setValue]);

  async function onSubmit(data: FormData) {
    setSaving(true);
    try {
      if (isEdit) {
        await update({ id: id!, ...data, author_id: profile?.id });
      } else {
        await create({ ...data, author_id: profile?.id });
        navigate('/dashboard/events');
      }
    } finally { setSaving(false); }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/dashboard/events" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800">
          <ChevronLeft size={16} /> Tadbirlar
        </Link>
        <div className="ml-auto">
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-1.5 text-sm">
            <Save size={15} /> {saving ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          <div className="flex gap-1 rounded-xl bg-gray-100 p-1 w-fit">
            {LANG_TABS.map(({ code, label }) => (
              <button key={code} type="button" onClick={() => setActiveLang(code)}
                className={cn('rounded-lg px-4 py-1.5 text-sm font-medium transition-colors', activeLang === code ? 'bg-white text-primary shadow-sm' : 'text-gray-500')}>
                {label}
              </button>
            ))}
          </div>

          <input {...register(`title_${activeLang}` as keyof FormData)} placeholder="Tadbir sarlavhasi..."
            className="w-full border-0 border-b border-gray-200 pb-3 text-2xl font-bold text-gray-900 placeholder-gray-300 focus:outline-none focus:border-primary bg-transparent" />

          <textarea {...register(`description_${activeLang}` as keyof FormData)} rows={2} placeholder="Qisqacha tavsif..."
            className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />

          <Controller name={`content_${activeLang}` as keyof FormData} control={control}
            render={({ field }) => (
              <TipTapEditor content={field.value as string || ''} onChange={field.onChange} bucket="event-covers" />
            )} />
        </div>

        <aside className="space-y-5">
          <div className="card p-4">
            <h3 className="mb-3 text-sm font-semibold text-gray-700">Muqova rasmi</h3>
            <Controller name="cover_url" control={control}
              render={({ field }) => <ImageUploader bucket="event-covers" currentUrl={field.value} onUpload={field.onChange} />} />
          </div>

          <div className="card p-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-600">Sana va vaqt *</label>
              <input {...register('event_date')} type="datetime-local"
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-600">Joy</label>
              <input {...register('location')} placeholder="Manzil yoki joy nomi..."
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-600">Holat</label>
              <select {...register('status')} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="upcoming">Kelayotgan</option>
                <option value="ongoing">O'tkazilmoqda</option>
                <option value="past">O'tdi</option>
                <option value="draft">Qoralama</option>
              </select>
            </div>
          </div>

          <div className="card p-4">
            <label className="mb-1.5 block text-xs font-semibold text-gray-600">URL (slug)</label>
            <input {...register('slug')}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
        </aside>
      </div>
    </form>
  );
}
