import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import SlugifyLib from 'slugify';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Picks the localized field from a content row, falling back to Uzbek */
export function localize<T extends object>(
  item: T,
  field: string,
  lang: string
): string {
  const obj = item as Record<string, unknown>;
  return (
    (obj[`${field}_${lang}`] as string) ||
    (obj[`${field}_uz`] as string) ||
    ''
  );
}

/** Generates a URL-safe slug from Uzbek text */
export function generateSlug(text: string): string {
  const uz: Record<string, string> = {
    'ʻ': 'u', 'ʼ': '', 'oʻ': 'o', 'gʻ': 'g', 'Oʻ': 'O', 'Gʻ': 'G',
    "o'": 'o', "g'": 'g', "O'": 'O', "G'": 'G',
    'ш': 'sh', 'ч': 'ch', 'ж': 'j', 'х': 'x', 'қ': 'q',
    'ғ': 'g', 'ҳ': 'h', 'ў': 'o', 'ъ': '', 'ё': 'yo',
    'ю': 'yu', 'я': 'ya',
  };

  let result = text;
  for (const [from, to] of Object.entries(uz)) {
    result = result.replace(new RegExp(from, 'g'), to);
  }

  return SlugifyLib(result, { lower: true, strict: true, trim: true });
}

/** Strips HTML tags from a string */
export function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, '');
}

/** Estimates reading time in minutes from HTML content */
export function readingTime(html: string): number {
  const words = stripHtml(html).trim().split(/\s+/).length;
  return Math.ceil(words / 200);
}

/** Formats a date for display */
export function formatDate(date: string | Date, locale: string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(locale === 'ru' ? 'ru-RU' : locale === 'en' ? 'en-US' : 'uz-UZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/** Truncates text to a max length */
export function truncate(text: string, max: number): string {
  const plain = stripHtml(text);
  return plain.length > max ? plain.slice(0, max).trimEnd() + '…' : plain;
}
