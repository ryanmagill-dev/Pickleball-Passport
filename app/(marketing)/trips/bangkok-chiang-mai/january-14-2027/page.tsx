import { Metadata } from 'next';
import { January14Page } from './january-14-page';
import { metadataFor } from '@/lib/seo/indexable-pages';
import { JsonLd } from '@/components/seo/json-ld';
import { departureByPath } from '@/lib/trips/catalog';
import { JANUARY_ITINERARY } from '@/lib/trips/january-itinerary';
import { buildTouristTripJsonLd } from '@/lib/seo/trip-json-ld';
import { isTripHelperEnabled } from '@/lib/trip-helper/enabled';
import { JAN_SPOTS_LEFT, JAN_URL } from '@/components/marketing/january/jan-trip';

const janTripJsonLd = buildTouristTripJsonLd(departureByPath(JAN_URL), {
  availability: JAN_SPOTS_LEFT <= 0 ? 'SoldOut' : 'LimitedAvailability',
  description:
    '9 days in Bangkok and Chiang Mai with four coached pickleball sessions, five-star hotels and Elephant Nature Park.',
  days: JANUARY_ITINERARY,
});

export const metadata: Metadata = {
  ...metadataFor('/trips/bangkok-chiang-mai/january-14-2027'),
  keywords: [
    'pickleball trip Thailand January 2027',
    'Bangkok Chiang Mai pickleball',
    'Phuket extension pickleball trip',
    'The Pickleball Passport January',
    'Thailand pickleball travel',
  ],
};

export default function Page() {
  return (
    <>
      <JsonLd data={janTripJsonLd} />
      <January14Page showTripHelper={isTripHelperEnabled()} />
    </>
  );
}
