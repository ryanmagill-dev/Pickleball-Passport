import { Metadata } from 'next';
import { February18Page } from './february-18-page';
import { metadataFor } from '@/lib/seo/indexable-pages';
import { isTripHelperEnabled } from '@/lib/trip-helper/enabled';
import { departureByPath } from '@/lib/trips/catalog';
import { JsonLd } from '@/components/seo/json-ld';
import { buildTouristTripJsonLd } from '@/lib/seo/trip-json-ld';

const PATH = '/trips/bangkok-hua-hin/february-18-2027';
const departure = departureByPath(PATH);

const febTripJsonLd = buildTouristTripJsonLd(departure);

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
      {departure.paused ? null : <JsonLd data={febTripJsonLd} />}
      <February18Page showTripHelper={isTripHelperEnabled()} />
    </>
  );
}
