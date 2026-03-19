import JsonLd from './JsonLd';
import { SITE_URL, ORGANIZATION } from '@/lib/seo';

export default function OrganizationSchema() {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'GovernmentOrganization',
        '@id': `${SITE_URL}/#organization`,
        name: ORGANIZATION.name,
        alternateName: ORGANIZATION.alternateName,
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        address: {
          '@type': 'PostalAddress',
          streetAddress: ORGANIZATION.address.streetAddress,
          addressLocality: ORGANIZATION.address.addressLocality,
          addressRegion: ORGANIZATION.address.addressRegion,
          postalCode: ORGANIZATION.address.postalCode,
          addressCountry: 'UZ',
        },
        telephone: ORGANIZATION.telephone,
        sameAs: ORGANIZATION.sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "To'raqo'rg'on Hokimiyati",
        publisher: { '@id': `${SITE_URL}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_URL}/qidiruv?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return <JsonLd data={data} />;
}
