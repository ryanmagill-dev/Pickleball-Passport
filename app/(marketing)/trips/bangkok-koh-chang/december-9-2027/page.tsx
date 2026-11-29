import type { Metadata } from 'next';
import { FlagshipTripPage } from '@/components/trips/flagship-trip-page';
import { metadataFor } from '@/lib/seo/indexable-pages';
import { isTripHelperEnabled } from '@/lib/trip-helper/enabled';

export const metadata: Metadata = metadataFor('/trips/bangkok-koh-chang/december-9-2027');

export default function Page() {
  return <FlagshipTripPage path="/trips/bangkok-koh-chang/december-9-2027" showTripHelper={isTripHelperEnabled()} />;
}
