import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Save, Phone, Link2, BarChart2, MapPin, Globe, Megaphone, Image, Plus, Trash2 } from 'lucide-react';
import { Controller } from 'react-hook-form';
import TipTapEditor from '@/components/editor/TipTapEditor';
import ImageUploader from '@/components/common/ImageUploader';
import { useSiteSettings, useUpdateSiteSetting } from '@/hooks/useSiteSettings';
import { cn } from '@/lib/utils';

type Tab = 'hero' | 'contact' | 'social' | 'about' | 'stats' | 'seo' | 'maps';

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'hero',    label: 'Hero',      icon: <Image size={15} /> },
  { id: 'contact', label: 'Aloqa',     icon: <Phone size={15} /> },
  { id: 'social',  label: 'Ijtimoiy',  icon: <Link2 size={15} /> },
  { id: 'about',   label: 'Haqimizda', icon: <Globe size={15} /> },
  { id: 'stats',   label: 'Statistika',icon: <BarChart2 size={15} /> },
  { id: 'seo',     label: 'SEO',       icon: <Megaphone size={15} /> },
  { id: 'maps',    label: 'Xarita',    icon: <MapPin size={15} /> },
];

export default function SiteSettingsPage() {
  const { data: settings, isLoading } = useSiteSettings();
  const { mutateAsync: updateSetting } = useUpdateSiteSetting();
  const [activeTab, setActiveTab] = useState<Tab>('hero');
  const [saved, setSaved] = useState<string | null>(null);

  async function save(key: string, value: unknown) {
    await updateSetting({ key, value });
    setSaved(key);
    setTimeout(() => setSaved(null), 2500);
  }

  if (isLoading) return <div className="animate-pulse space-y-4">{Array.from({length:4}).map((_, i) => <div key={i} className="h-10 rounded-xl bg-gray-200" />)}</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Sayt sozlamalari</h1>

      <div className="flex flex-wrap gap-1 rounded-xl bg-gray-100 p-1">
        {TABS.map(({ id, label, icon }) => (
          <button key={id} type="button" onClick={() => setActiveTab(id)}
            className={cn('flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors', activeTab === id ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-800')}>
            {icon} {label}
          </button>
        ))}
      </div>

      {activeTab === 'hero' && (
        <HeroTab initial={settings?.hero_banner} onSave={v => save('hero_banner', v)} saved={saved === 'hero_banner'} />
      )}
      {activeTab === 'contact' && (
        <ContactTab initial={settings?.contact_info} onSave={v => save('contact_info', v)} saved={saved === 'contact_info'} />
      )}
      {activeTab === 'social' && (
        <SocialTab initial={settings?.social_links} onSave={v => save('social_links', v)} saved={saved === 'social_links'} />
      )}
      {activeTab === 'about' && (
        <AboutTab initial={settings?.about_content} onSave={v => save('about_content', v)} saved={saved === 'about_content'} />
      )}
      {activeTab === 'stats' && (
        <StatsTab initial={settings?.district_stats} onSave={v => save('district_stats', v)} saved={saved === 'district_stats'} />
      )}
      {activeTab === 'seo' && (
        <SeoTab initial={settings?.seo_defaults} onSave={v => save('seo_defaults', v)} saved={saved === 'seo_defaults'} />
      )}
      {activeTab === 'maps' && (
        <MapsTab initial={settings?.google_maps_embed} onSave={v => save('google_maps_embed', v)} saved={saved === 'google_maps_embed'} />
      )}
    </div>
  );
}

/* ─── Sub-panels ─── */

type SavedProps = { saved: boolean };

/* Hero Banner */
type HeroSlide = {
  imageUrl: string;
  titleUz: string;
  titleRu: string;
  titleEn: string;
  subtitleUz: string;
  subtitleRu: string;
  subtitleEn: string;
  linkUrl: string;
};

const emptySlide = (): HeroSlide => ({
  imageUrl: '', titleUz: '', titleRu: '', titleEn: '',
  subtitleUz: '', subtitleRu: '', subtitleEn: '', linkUrl: '',
});

function HeroTab({ initial, onSave, saved }: { initial?: any[]; onSave: (v: any) => void; saved: boolean }) {
  const [slides, setSlides] = useState<HeroSlide[]>(
    initial?.length ? initial.map(s => ({ ...emptySlide(), ...s })) : [emptySlide()]
  );

  function update(i: number, field: keyof HeroSlide, val: string) {
    setSlides(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: val } : s));
  }

  function addSlide() {
    setSlides(prev => [...prev, emptySlide()]);
  }

  function removeSlide(i: number) {
    setSlides(prev => prev.filter((_, idx) => idx !== i));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-800">Hero banner slaydlari</h2>
        <button type="button" onClick={addSlide}
          className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-primary px-3 py-1.5 text-sm text-primary hover:bg-primary/5">
          <Plus size={15} /> Slayd qo'shish
        </button>
      </div>

      {slides.map((slide, i) => (
        <div key={i} className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700">Slayd {i + 1}</span>
            {slides.length > 1 && (
              <button type="button" onClick={() => removeSlide(i)}
                className="text-red-400 hover:text-red-600">
                <Trash2 size={16} />
              </button>
            )}
          </div>

          {/* Image upload */}
          <div>
            <label className="mb-2 block text-xs font-medium text-gray-600">Rasm</label>
            <ImageUploader
              bucket="post-covers"
              currentUrl={slide.imageUrl}
              onUpload={url => update(i, 'imageUrl', url)}
              label="Hero rasm yuklash (1920×1080 tavsiya etiladi)"
            />
          </div>

          {/* Titles */}
          <div className="grid gap-3 sm:grid-cols-3">
            {([['titleUz', 'Sarlavha (UZ)'], ['titleRu', 'Sarlavha (RU)'], ['titleEn', 'Sarlavha (EN)']] as const).map(([f, l]) => (
              <div key={f}>
                <label className="mb-1 block text-xs font-medium text-gray-600">{l}</label>
                <input value={slide[f]} onChange={e => update(i, f, e.target.value)}
                  className={inputClass()} placeholder={l} />
              </div>
            ))}
          </div>

          {/* Subtitles */}
          <div className="grid gap-3 sm:grid-cols-3">
            {([['subtitleUz', 'Tavsif (UZ)'], ['subtitleRu', 'Tavsif (RU)'], ['subtitleEn', 'Tavsif (EN)']] as const).map(([f, l]) => (
              <div key={f}>
                <label className="mb-1 block text-xs font-medium text-gray-600">{l}</label>
                <input value={slide[f]} onChange={e => update(i, f, e.target.value)}
                  className={inputClass()} placeholder={l} />
              </div>
            ))}
          </div>

          {/* Link */}
          <div className="max-w-sm">
            <label className="mb-1 block text-xs font-medium text-gray-600">Havola URL (masalan: /haqida)</label>
            <input value={slide.linkUrl} onChange={e => update(i, 'linkUrl', e.target.value)}
              className={inputClass()} placeholder="/haqida" />
          </div>
        </div>
      ))}

      <button type="button" onClick={() => onSave(slides)}
        className={cn('inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-white transition-colors',
          saved ? 'bg-green-500' : 'bg-primary hover:bg-primary/90')}>
        <Save size={15} /> {saved ? 'Saqlandi ✓' : 'Saqlash'}
      </button>
    </div>
  );
}

function SaveBtn({ saved, children = 'Saqlash' }: SavedProps & { children?: string }) {
  return (
    <button type="submit" className={cn('inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-white transition-colors', saved ? 'bg-green-500' : 'bg-primary hover:bg-primary/90')}>
      <Save size={15} /> {saved ? 'Saqlandi ✓' : children}
    </button>
  );
}

function inputClass(extra = '') {
  return cn('w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary', extra);
}

/* Contact */
function ContactTab({ initial, onSave, saved }: { initial?: any; onSave: (v: any) => void; saved: boolean }) {
  const { register, handleSubmit } = useForm({ defaultValues: initial ?? {} });
  return (
    <form onSubmit={handleSubmit(onSave)} className="card p-6 space-y-4 max-w-lg">
      <h2 className="font-semibold text-gray-800">Aloqa ma'lumotlari</h2>
      {[['address','Manzil'],['phone','Telefon'],['email','Email'],['workingHours','Ish vaqti']].map(([f,l]) => (
        <div key={f}>
          <label className="mb-1 block text-xs font-medium text-gray-600">{l}</label>
          <input {...register(f)} className={inputClass()} />
        </div>
      ))}
      <SaveBtn saved={saved} />
    </form>
  );
}

/* Social */
function SocialTab({ initial, onSave, saved }: { initial?: any; onSave: (v: any) => void; saved: boolean }) {
  const { register, handleSubmit } = useForm({ defaultValues: initial ?? {} });
  return (
    <form onSubmit={handleSubmit(onSave)} className="card p-6 space-y-4 max-w-lg">
      <h2 className="font-semibold text-gray-800">Ijtimoiy tarmoq havolalari</h2>
      {[['telegram','Telegram (@handle yoki t.me/...)'],['facebook','Facebook'],['instagram','Instagram'],['youtube','YouTube']].map(([f,l]) => (
        <div key={f}>
          <label className="mb-1 block text-xs font-medium text-gray-600">{l}</label>
          <input {...register(f)} className={inputClass()} />
        </div>
      ))}
      <SaveBtn saved={saved} />
    </form>
  );
}

/* About */
function AboutTab({ initial, onSave, saved }: { initial?: any; onSave: (v: any) => void; saved: boolean }) {
  const [content, setContent] = useState<Record<string, string>>(initial ?? {});
  const [lang, setLang] = useState<'uz' | 'ru' | 'en'>('uz');
  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-xl bg-gray-100 p-1 w-fit">
        {(['uz','ru','en'] as const).map(l => (
          <button key={l} type="button" onClick={() => setLang(l)}
            className={cn('rounded-lg px-4 py-1.5 text-sm font-medium transition-colors uppercase', lang === l ? 'bg-white text-primary shadow-sm' : 'text-gray-500')}>
            {l}
          </button>
        ))}
      </div>
      <TipTapEditor content={content[lang] || ''} onChange={v => setContent(prev => ({ ...prev, [lang]: v }))} />
      <button type="button" onClick={() => onSave(content)}
        className={cn('inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-white', saved ? 'bg-green-500' : 'bg-primary hover:bg-primary/90')}>
        <Save size={15} /> {saved ? 'Saqlandi ✓' : 'Saqlash'}
      </button>
    </div>
  );
}

/* Stats */
function StatsTab({ initial, onSave, saved }: { initial?: any; onSave: (v: any) => void; saved: boolean }) {
  const { register, handleSubmit } = useForm({ defaultValues: initial ?? {} });
  return (
    <form onSubmit={handleSubmit(onSave)} className="card p-6 space-y-4 max-w-lg">
      <h2 className="font-semibold text-gray-800">Tuman statistikasi</h2>
      {[['population','Aholisi'],['area','Maydoni (km²)'],['founded','Tashkil etilgan yil'],['villages','Qishloqlar soni']].map(([f,l]) => (
        <div key={f}>
          <label className="mb-1 block text-xs font-medium text-gray-600">{l}</label>
          <input {...register(f)} className={inputClass()} />
        </div>
      ))}
      <SaveBtn saved={saved} />
    </form>
  );
}

/* SEO */
function SeoTab({ initial, onSave, saved }: { initial?: any; onSave: (v: any) => void; saved: boolean }) {
  const { register, handleSubmit, control } = useForm({ defaultValues: initial ?? {} });
  return (
    <form onSubmit={handleSubmit(onSave)} className="card p-6 space-y-4 max-w-lg">
      <h2 className="font-semibold text-gray-800">Global SEO standartlari</h2>
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Sayt sarlavhasi (UZ)</label>
        <input {...register('titleUz')} className={inputClass()} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Tavsif (UZ)</label>
        <textarea {...register('descriptionUz')} rows={3} className={inputClass('resize-none')} />
      </div>
      <div>
        <label className="mb-2 block text-xs font-medium text-gray-600">OG Rasm</label>
        <Controller name="ogImage" control={control}
          render={({ field }) => <ImageUploader bucket="post-covers" currentUrl={field.value} onUpload={field.onChange} />} />
      </div>
      <SaveBtn saved={saved} />
    </form>
  );
}

/* Maps */
function MapsTab({ initial, onSave, saved }: { initial?: any; onSave: (v: any) => void; saved: boolean }) {
  const { register, handleSubmit } = useForm({ defaultValues: initial ?? {} });
  return (
    <form onSubmit={handleSubmit(onSave)} className="card p-6 space-y-4 max-w-lg">
      <h2 className="font-semibold text-gray-800">Google Maps</h2>
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Embed URL</label>
        <input {...register('embedUrl')} placeholder="https://www.google.com/maps/embed?pb=..." className={inputClass()} />
      </div>
      <SaveBtn saved={saved} />
    </form>
  );
}
