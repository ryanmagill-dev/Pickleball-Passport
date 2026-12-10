import { Metadata } from 'next';
import { February18Page } from './february-18-page';
import { metadataFor } from '@/lib/seo/indexable-pages';
import { isTripHelperEnabled } from '@/lib/trip-helper/enabled';
import { departureByPath } from '@/lib/trips/catalog';
import { absoluteShareUrl } from '@/lib/seo/share-image';

const PATH = '/trips/bangkok-hua-hin/february-18-2027';
const departure = departureByPath(PATH);

// Same TouristTrip shape as components/trips/flagship-trip-page.tsx, from the trip catalog.
const febTripJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'TouristTrip',
  name: `${departure.route}, ${departure.longDate}`,
  description: departure.summary,
  url: `https://www.thepickleballpassport.org${PATH}`,
  image: absoluteShareUrl('trips'),
  touristType: 'Recreational pickleball players',
  provider: {
    '@type': 'Organization',
    name: 'The Pickleball Passport',
    url: 'https://www.thepickleballpassport.org',
  },
  offers: {
    '@type': 'Offer',
    price: String(departure.priceUsd),
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
    url: `https://www.thepickleballpassport.org${PATH}`,
  },
};

export const metadata: Metadata = {
  ...metadataFor('/trips/bangkok-hua-hin/february-18-2027'),
  keywords: [
    'pickleball trip Thailand',
    'pickleball travel',
    'Bangkok pickleball',
    'Hua Hin pickleball',
    'February 2027 Thailand trip',
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(febTripJsonLd) }} />
      <February18Page showTripHelper={isTripHelperEnabled()} />
    </>
  );
}
