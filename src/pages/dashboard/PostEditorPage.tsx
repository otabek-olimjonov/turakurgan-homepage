import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ChevronLeft, Save, Send, Globe } from 'lucide-react';
import TipTapEditor from '@/components/editor/TipTapEditor';
import ImageUploader from '@/components/common/ImageUploader';
import { usePostById, useCreatePost, useUpdatePost } from '@/hooks/usePosts';
import { useAuthStore } from '@/store/authStore';
import { generateSlug } from '@/lib/utils';
import { cn } from '@/lib/utils';

const LANG_TABS = [
  { code: 'uz', label: "O'zbek" },
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
] as const;

type LangCode = 'uz' | 'ru' | 'en';

const schema = z.object({
  title_uz:       z.string().min(1, 'Sarlavha kiritilishi shart'),
  title_ru:       z.string().optional(),
  title_en:       z.string().optional(),
  excerpt_uz:     z.string().optional(),
  excerpt_ru:     z.string().optional(),
  excerpt_en:     z.string().optional(),
  content_uz:     z.string().optional(),
  content_ru:     z.string().optional(),
  content_en:     z.string().optional(),
  cover_url:      z.string().optional(),
  cover_alt_uz:   z.string().optional(),
  cover_alt_ru:   z.string().optional(),
  cover_alt_en:   z.string().optional(),
  slug:           z.string().min(1, 'Slug kiritilishi shart'),
  category:       z.enum(['news', 'announcement', 'press_release', 'article']),
  status:         z.enum(['draft', 'published', 'archived']),
  is_featured:    z.boolean(),
  seo_title_uz:   z.string().optional(),
  seo_desc_uz:    z.string().optional(),
  published_at:   z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function PostEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuthStore();
  const isEdit = !!id;

  const { data: existing } = usePostById(id);
  const { mutateAsync: createPost } = useCreatePost();
  const { mutateAsync: updatePost } = useUpdatePost();

  const [activeLang, setActiveLang] = useState<LangCode>('uz');
  const [saving, setSaving] = useState(false);

  const {
    register, handleSubmit, control, watch, setValue,
    reset, formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      category: 'news',
      status: 'draft',
      is_featured: false,
    },
  });

  // Populate form when editing existing post
  useEffect(() => {
    if (existing) {
      reset({
        title_uz: existing.title_uz || '',
        title_ru: existing.title_ru || '',
        title_en: existing.title_en || '',
        excerpt_uz: existing.excerpt_uz || '',
        excerpt_ru: existing.excerpt_ru || '',
        excerpt_en: existing.excerpt_en || '',
        content_uz: existing.content_uz || '',
        content_ru: existing.content_ru || '',
        content_en: existing.content_en || '',
        cover_url: existing.cover_url || '',
        cover_alt_uz: existing.cover_alt_uz || '',
        cover_alt_ru: existing.cover_alt_ru || '',
        cover_alt_en: existing.cover_alt_en || '',
        slug: existing.slug,
        category: existing.category,
        status: existing.status,
        is_featured: existing.is_featured,
        seo_title_uz: existing.seo_title_uz || '',
        seo_desc_uz: existing.seo_desc_uz || '',
        published_at: existing.published_at || '',
      });
    }
  }, [existing, reset]);

  // Auto-generate slug from Uzbek title
  const titleUz = watch('title_uz');
  useEffect(() => {
    if (!isEdit && titleUz) {
      setValue('slug', generateSlug(titleUz));
    }
  }, [titleUz, isEdit, setValue]);

  async function onSubmit(data: FormData, newStatus?: 'draft' | 'published') {
    setSaving(true);
    try {
      const payload = {
        ...data,
        status: newStatus ?? data.status,
        author_id: profile?.id,
        published_at: (newStatus === 'published' && !data.published_at)
          ? new Date().toISOString()
          : data.published_at || null,
      };
      if (isEdit) {
        await updatePost({ id: id!, post: payload });
      } else {
        await createPost(payload);
        navigate('/dashboard/posts');
      }
    } finally {
      setSaving(false);
    }
  }

  const CATEGORIES = [
    { value: 'news',          label: 'Yangilik' },
    { value: 'announcement',  label: "E'lon" },
    { value: 'press_release', label: 'Matbuot' },
    { value: 'article',       label: 'Maqola' },
  ];

  // Field names per language tab
  const titleField = `title_${activeLang}` as keyof FormData;
  const excerptField = `excerpt_${activeLang}` as keyof FormData;
  const contentField = `content_${activeLang}` as keyof FormData;
  const coverAltField = `cover_alt_${activeLang}` as keyof FormData;

  return (
    <form onSubmit={handleSubmit(d => onSubmit(d))} className="space-y-6">
      {/* Top bar */}
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/dashboard/posts" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800">
          <ChevronLeft size={16} /> Maqolalar
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={() => handleSubmit(d => onSubmit(d, 'draft'))()}
            disabled={saving} className="btn-secondary flex items-center gap-1.5 text-sm">
            <Save size={15} /> Qoralama
          </button>
          <button type="button" onClick={() => handleSubmit(d => onSubmit(d, 'published'))()}
            disabled={saving} className="btn-primary flex items-center gap-1.5 text-sm">
            <Send size={15} /> Nashr qilish
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        {/* Main content area */}
        <div className="space-y-4">
          {/* Language tabs */}
          <div className="flex gap-1 rounded-xl bg-gray-100 p-1 w-fit">
            {LANG_TABS.map(({ code, label }) => (
              <button
                key={code}
                type="button"
                onClick={() => setActiveLang(code)}
                className={cn(
                  'flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-medium transition-colors',
                  activeLang === code ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-800'
                )}
              >
                <Globe size={13} /> {label}
              </button>
            ))}
          </div>

          {/* Title */}
          <div>
            <input
              {...register(titleField)}
              placeholder="Sarlavha..."
              className="w-full border-0 border-b border-gray-200 pb-3 text-2xl font-bold text-gray-900 placeholder-gray-300 focus:outline-none focus:border-primary bg-transparent"
            />
            {errors.title_uz && <p className="mt-1 text-xs text-red-500">{errors.title_uz.message}</p>}
          </div>

          {/* Excerpt */}
          <textarea
            {...register(excerptField)}
            rows={2}
            placeholder="Qisqacha tavsif (kesilgan matn)..."
            className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary"
          />

          {/* TipTap editor */}
          <Controller
            name={contentField}
            control={control}
            render={({ field }) => (
              <TipTapEditor
                content={field.value as string || ''}
                onChange={field.onChange}
                placeholder="Maqola matnini shu yerga yozing..."
              />
            )}
          />
        </div>

        {/* Sidebar */}
        <aside className="space-y-5">
          {/* Cover image */}
          <div className="card p-4">
            <h3 className="mb-3 text-sm font-semibold text-gray-700">Muqova rasmi</h3>
            <Controller
              name="cover_url"
              control={control}
              render={({ field }) => (
                <ImageUploader bucket="post-covers" currentUrl={field.value} onUpload={field.onChange} />
              )}
            />
            <input
              {...register(coverAltField)}
              placeholder="Alt matn (SEO uchun)..."
              className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Category & Status */}
          <div className="card p-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-600">Kategoriya</label>
              <select {...register('category')}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                {CATEGORIES.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-600">Holat</label>
              <select {...register('status')}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="draft">Qoralama</option>
                <option value="published">Nashr qilingan</option>
                <option value="archived">Arxiv</option>
              </select>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" {...register('is_featured')} className="rounded accent-primary" />
              <span className="text-sm text-gray-700">Bosh sahifada ko'rsatish</span>
            </label>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-600">Nashr sanasi</label>
              <input type="datetime-local" {...register('published_at')}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
          </div>

          {/* Slug */}
          <div className="card p-4">
            <label className="mb-1.5 block text-xs font-semibold text-gray-600">URL (slug)</label>
            <input {...register('slug')}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary" />
            {errors.slug && <p className="mt-1 text-xs text-red-500">{errors.slug.message}</p>}
          </div>

          {/* SEO */}
          <div className="card p-4 space-y-3">
            <h3 className="text-xs font-semibold text-gray-600">SEO (ixtiyoriy)</h3>
            <input {...register('seo_title_uz')} placeholder="SEO sarlavha..."
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
            <textarea {...register('seo_desc_uz')} rows={3} placeholder="Meta tavsif (max 160 belgi)..."
              className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>
        </aside>
      </div>
    </form>
  );
}
