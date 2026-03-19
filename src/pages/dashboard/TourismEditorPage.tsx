import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { ChevronLeft, Save } from 'lucide-react';
import TipTapEditor from '@/components/editor/TipTapEditor';
import ImageUploader from '@/components/common/ImageUploader';
import { useTourismById, useCreateTourismPlace, useUpdateTourismPlace } from '@/hooks/useTourism';
import { useAuthStore } from '@/store/authStore';
import { generateSlug, cn } from '@/lib/utils';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

type LangCode = 'uz' | 'ru' | 'en';

const schema = z.object({
  name_uz:        z.string().min(1, 'Nom kiritilishi shart'),
  name_ru:        z.string().optional(),
  name_en:        z.string().optional(),
  description_uz: z.string().optional(),
  description_ru: z.string().optional(),
  description_en: z.string().optional(),
  content_uz:     z.string().optional(),
  content_ru:     z.string().optional(),
  content_en:     z.string().optional(),
  cover_url:      z.string().optional(),
  slug:           z.string().min(1),
  category:       z.enum(['nature', 'historical', 'cultural', 'religious', 'recreational']),
  status:         z.enum(['draft', 'published']),
  address:        z.string().optional(),
  location_lat:   z.coerce.number().optional(),
  location_lng:   z.coerce.number().optional(),
});

type FormData = z.infer<typeof schema>;

const LANG_TABS = [
  { code: 'uz' as LangCode, label: "O'zbek" },
  { code: 'ru' as LangCode, label: 'Русский' },
  { code: 'en' as LangCode, label: 'English' },
];

export default function TourismEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuthStore();
  const isEdit = !!id;
  const { data: existing } = useTourismById(id);
  const { mutateAsync: create } = useCreateTourismPlace();
  const { mutateAsync: update } = useUpdateTourismPlace();
  const [activeLang, setActiveLang] = useState<LangCode>('uz');
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, control, setValue, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { category: 'nature', status: 'published' },
  });

  useEffect(() => {
    if (existing) reset({ ...existing, location_lat: existing.location_lat ?? undefined, location_lng: existing.location_lng ?? undefined });
  }, [existing, reset]);

  const nameUz = useWatch({ control, name: 'name_uz' });
  useEffect(() => {
    if (!isEdit && nameUz) setValue('slug', generateSlug(nameUz));
  }, [nameUz, isEdit, setValue]);

  async function onSubmit(data: FormData) {
    setSaving(true);
    try {
      if (isEdit) {
        await update({ id: id!, ...data, author_id: profile?.id });
      } else {
        await create({ ...data, author_id: profile?.id });
        navigate('/dashboard/tourism');
      }
    } finally { setSaving(false); }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/dashboard/tourism" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800"><ChevronLeft size={16} /> Turizm joylari</Link>
        <div className="ml-auto flex gap-2">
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

          <input {...register(`name_${activeLang}` as keyof FormData)} placeholder="Joy nomi..."
            className="w-full border-0 border-b border-gray-200 pb-3 text-2xl font-bold text-gray-900 placeholder-gray-300 focus:outline-none focus:border-primary bg-transparent" />

          <textarea {...register(`description_${activeLang}` as keyof FormData)} rows={2} placeholder="Qisqacha tavsif..."
            className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />

          <Controller name={`content_${activeLang}` as keyof FormData} control={control}
            render={({ field }) => (
              <TipTapEditor content={field.value as string || ''} onChange={field.onChange} bucket="tourism-images" />
            )}
          />
        </div>

        <aside className="space-y-5">
          <div className="card p-4">
            <h3 className="mb-3 text-sm font-semibold text-gray-700">Muqova rasmi</h3>
            <Controller name="cover_url" control={control}
              render={({ field }) => <ImageUploader bucket="tourism-images" currentUrl={field.value} onUpload={field.onChange} />} />
          </div>

          <div className="card p-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-600">Kategoriya</label>
              <select {...register('category')} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                {[['nature','Tabiat'],['historical','Tarixiy'],['cultural','Madaniy'],['religious','Diniy'],['recreational','Dam olish']].map(([v,l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-600">Holat</label>
              <select {...register('status')} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="published">Nashr qilingan</option>
                <option value="draft">Qoralama</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-600">Manzil</label>
              <input {...register('address')} placeholder="To'liq manzil..." className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">Lat</label>
                <input {...register('location_lat')} type="number" step="any" className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">Lng</label>
                <input {...register('location_lng')} type="number" step="any" className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
              </div>
            </div>
          </div>

          <div className="card p-4">
            <label className="mb-1.5 block text-xs font-semibold text-gray-600">URL (slug)</label>
            <input {...register('slug')} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
        </aside>
      </div>
    </form>
  );
}
