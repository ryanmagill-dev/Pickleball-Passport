import type { Metadata } from 'next';
import { FlagshipTripPage } from '@/components/trips/flagship-trip-page';
import { metadataFor } from '@/lib/seo/indexable-pages';
import { isTripHelperEnabled } from '@/lib/trip-helper/enabled';

export const metadata: Metadata = metadataFor('/trips/bangkok-chiang-mai/september-16-2027');

export default function Page() {
  return <FlagshipTripPage path="/trips/bangkok-chiang-mai/september-16-2027" showTripHelper={isTripHelperEnabled()} />;
}
