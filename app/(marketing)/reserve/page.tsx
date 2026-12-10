import Link from 'next/link';
import { forwardSearchParams } from '@/lib/attribution';
import { DISCOVERY_CALL_CALENDAR_URL } from '@/lib/booking-calendar';

type SearchParams = Record<string, string | string[] | undefined>;

function toQueryString(params: SearchParams): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === 'string') query.set(key, value);
    else if (Array.isArray(value) && value[0] !== undefined) query.set(key, value[0]);
  }
  return query.toString();
}

// Server component: the H1 and the calendar iframe are in the server HTML, so the
// page no longer renders empty and then pushes the footer down after hydration.
// Search params are read on the server. Cookie-only credit is added by
// AffiliateTracker after hydration, as before.
export default async function ReservePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const iframeSrc = forwardSearchParams(DISCOVERY_CALL_CALENDAR_URL, toQueryString(await searchParams));

  return (
    <main className="min-h-screen bg-[#FDF8F3]">
      {/* Header */}
      <section className="bg-[#0F1A2A] text-white py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-serif font-bold mb-3">
            Let&apos;s Talk About Your Trip
          </h1>
          <p className="text-white/60 text-base max-w-xl mx-auto leading-relaxed">
            Pick a time that works for you. We&apos;ll walk you through the experience, answer every question, and find the right departure.
          </p>
        </div>
      </section>

      {/* GHL Calendar */}
      <section className="py-8 sm:py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <iframe
            src={iframeSrc}
            style={{ width: '100%', height: '700px', border: 'none', borderRadius: '8px' }}
            title="Book a Discovery Call"
          />
        </div>
      </section>

      {/* Back link */}
      <section className="pb-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/trips" className="text-[#1D2D44]/60 hover:text-[#1D2D44] text-sm">
            &larr; Back to Trips
          </Link>
        </div>
      </section>
    </main>
  );
}
