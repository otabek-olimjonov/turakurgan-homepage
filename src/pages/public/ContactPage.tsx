import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { Phone, Mail, MapPin, Clock, CheckCircle } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SEOHead from '@/components/common/SEOHead';
import Breadcrumb from '@/components/common/Breadcrumb';
import JsonLd from '@/components/seo/JsonLd';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { supabase } from '@/lib/supabase';
import { SITE_URL } from '@/lib/seo';
import { cn } from '@/lib/utils';

const schema = z.object({
  full_name: z.string().min(2, 'Ism kiritilishi shart'),
  phone:     z.string().optional(),
  email:     z.string().email('Email noto\'g\'ri').optional().or(z.literal('')),
  subject:   z.string().min(3, 'Mavzu kiritilishi shart'),
  message:   z.string().min(10, 'Xabar juda qisqa'),
});

type FormData = z.infer<typeof schema>;

export default function ContactPage() {
  const { t } = useTranslation();
  const { data: settings } = useSiteSettings();
  const contact = settings?.contact_info as Record<string, string> | undefined;
  const mapsEmbed = (settings?.google_maps_embed as Record<string, string> | undefined)?.embedUrl;
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: FormData) {
    setSubmitting(true);
    await supabase.from('contact_messages').insert({
      full_name: data.full_name,
      phone:     data.phone || null,
      email:     data.email || null,
      subject:   data.subject,
      message:   data.message,
    });
    setSubmitting(false);
    setSent(true);
    reset();
  }

  const officeSchema = {
    '@context': 'https://schema.org',
    '@type': 'GovernmentOffice',
    name: "To'raqo'rg'on tumani hokimiyati",
    address: {
      '@type': 'PostalAddress',
      streetAddress: contact?.address || '',
      addressLocality: "To'raqo'rg'on",
      addressRegion: 'Namangan viloyati',
      postalCode: '160700',
      addressCountry: 'UZ',
    },
    telephone: contact?.phone || '',
    openingHours: 'Mo-Sa 09:00-18:00',
    geo: {
      '@type': 'GeoCoordinates',
      latitude: '41.0',
      longitude: '71.516',
    },
    url: SITE_URL,
  };

  return (
    <>
      <SEOHead
        title="Aloqa — To'raqo'rg'on hokimiyati"
        description="To'raqo'rg'on tumani hokimiyati manzili, telefon raqami va ish vaqti. Murojaat qilish uchun forma."
        path="/aloqa"
      />
      <JsonLd data={officeSchema} />
      <Header />
      <main className="container-custom py-8">
        <Breadcrumb items={[{ label: t('contact.title'), href: null }]} className="mb-6" />
        <h1 className="mb-10 text-3xl font-bold text-gray-900">{t('contact.title')}</h1>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Contact info */}
          <div>
            <h2 className="mb-6 text-xl font-semibold">{t('contact.info_title')}</h2>
            <ul className="space-y-4 text-sm">
              {contact?.address && (
                <li className="flex gap-3">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-primary" />
                  <span className="text-gray-700">{contact.address}</span>
                </li>
              )}
              {contact?.phone && (
                <li className="flex gap-3">
                  <Phone size={18} className="mt-0.5 shrink-0 text-primary" />
                  <a href={`tel:${contact.phone}`} className="text-gray-700 hover:text-primary">{contact.phone}</a>
                </li>
              )}
              {contact?.hotline && (
                <li className="flex gap-3">
                  <Phone size={18} className="mt-0.5 shrink-0 text-green-600" />
                  <span>
                    <span className="mr-1 text-xs font-medium text-green-700">{t('contact.hotline')}:</span>
                    <a href={`tel:${contact.hotline}`} className="text-gray-700 hover:text-green-700">{contact.hotline}</a>
                  </span>
                </li>
              )}
              {contact?.email && (
                <li className="flex gap-3">
                  <Mail size={18} className="mt-0.5 shrink-0 text-primary" />
                  <a href={`mailto:${contact.email}`} className="text-gray-700 hover:text-primary">{contact.email}</a>
                </li>
              )}
              {contact?.workingHours && (
                <li className="flex gap-3">
                  <Clock size={18} className="mt-0.5 shrink-0 text-primary" />
                  <span className="text-gray-700">{contact.workingHours}</span>
                </li>
              )}
            </ul>

            {/* Maps embed */}
            {mapsEmbed && (
              <div className="mt-8 overflow-hidden rounded-xl">
                <iframe
                  src={mapsEmbed}
                  width="100%"
                  height="300"
                  loading="lazy"
                  className="border-0"
                  allowFullScreen
                  title="Hokimiyat manzili"
                />
              </div>
            )}
          </div>

          {/* Contact form */}
          <div>
            <h2 className="mb-6 text-xl font-semibold">{t('contact.appeal_form')}</h2>
            {sent ? (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-secondary/30 bg-secondary/5 p-10 text-center">
                <CheckCircle size={40} className="text-secondary" />
                <p className="font-semibold text-gray-800">{t('contact.accept_success')}</p>
                <p className="text-sm text-gray-500">{t('contact.reply_soon')}</p>
                <button onClick={() => setSent(false)} className="btn-primary mt-2 text-sm">{t('contact.send_new')}</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {[
                  { name: 'full_name', label: `${t('contact.name_label')} *`, type: 'text', placeholder: t('contact.name_placeholder') },
                  { name: 'phone',     label: t('contact.phone'),              type: 'tel',   placeholder: t('contact.phone_placeholder') },
                  { name: 'email',     label: t('contact.email'),              type: 'email', placeholder: 'example@mail.com' },
                  { name: 'subject',   label: `${t('contact.subject')} *`,    type: 'text',  placeholder: t('contact.subject_placeholder') },
                ].map(({ name, label, type, placeholder }) => (
                  <div key={name}>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">{label}</label>
                    <input
                      type={type}
                      placeholder={placeholder}
                      {...register(name as keyof FormData)}
                      className={cn(
                        'w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary',
                        errors[name as keyof FormData] ? 'border-red-400' : 'border-gray-300'
                      )}
                    />
                    {errors[name as keyof FormData] && (
                      <p className="mt-1 text-xs text-red-500">{errors[name as keyof FormData]?.message}</p>
                    )}
                  </div>
                ))}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">{`${t('contact.message')} *`}</label>
                  <textarea
                    rows={5}
                    placeholder={t('contact.msg_placeholder')}
                    {...register('message')}
                    className={cn(
                      'w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none',
                      errors.message ? 'border-red-400' : 'border-gray-300'
                    )}
                  />
                  {errors.message && <p className="mt-1 text-xs text-red-500">{errors.message.message}</p>}
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full">
                  {submitting ? `${t('contact.send')}...` : t('contact.send')}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
