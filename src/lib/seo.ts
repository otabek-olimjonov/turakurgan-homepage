export const SITE_URL = 'https://toraqorgon.uz';

export function buildTitle(pageTitle: string, lang: string): string {
  const suffix =
    lang === 'ru'
      ? 'Туракурган — Наманганская область'
      : lang === 'en'
        ? "To'raqo'rg'on — Namangan Region"
        : "To'raqo'rg'on hokimiyati";
  return `${pageTitle} | ${suffix}`;
}

export function buildDescription(text: string, max = 160): string {
  return text
    .replace(/<[^>]+>/g, '')
    .slice(0, max)
    .trim();
}

export function buildCanonical(path: string): string {
  return `${SITE_URL}${path}`;
}

export function buildOgImageUrl(imageUrl?: string): string {
  return imageUrl || `${SITE_URL}/og-default.jpg`;
}

export const GEO = {
  region: 'UZ-NA',
  placename: "To'raqo'rg'on, Namangan",
  position: '41.0;71.5',
  icbm: '41.0, 71.5',
};

export const ORGANIZATION = {
  name: "To'raqo'rg'on tumani hokimiyati",
  alternateName: ["Туракурганский район хокимият", "Toraqo'rg'on District Hokimiyat"],
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: "Mustaqillik ko'chasi",
    addressLocality: "To'raqo'rg'on",
    addressRegion: 'Namangan viloyati',
    postalCode: '160600',
    addressCountry: 'UZ',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: '41.0',
    longitude: '71.5',
  },
};
