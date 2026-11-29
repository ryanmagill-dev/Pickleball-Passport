'use client';

import Link from 'next/link';
import { MapPin, Calendar, Trophy, ArrowRight, Leaf, ExternalLink } from 'lucide-react';
import { TripDetailLayout } from '@/components/trips/trip-detail-layout';
import { TripSectionContentChiangMai } from '@/components/trips/trip-section-content-chiang-mai';
import { RouteJanButton } from '@/components/marketing/january/route-jan-button';
import { JAN_SPOTS_LEFT } from '@/components/marketing/january/jan-trip';
import { JANUARY_FULL_LINK } from '@/lib/trips/payment-links';
import { BackgroundVideo } from '@/components/marketing/background-video';

/* ─────────────────────── DEPARTURE DATA ─────────────────────── */

type DepartureStatus = 'live' | 'open' | 'special';

interface Departure {
  month: string;
  price: number | null;
  season: string;
  status: DepartureStatus;
  note?: string;
  phuket?: boolean;
  specialHref?: string;
  dedicatedHref?: string;
}

const departures: Departure[] = [
  { month: 'January 2027', price: 5500, season: 'High Season', status: 'open', phuket: true, dedicatedHref: '/trips/bangkok-chiang-mai/january-14-2027', note: 'Jan 14 to 22 confirmed' },
  { month: 'May 2027', price: 7000, season: 'Open', status: 'open', dedicatedHref: '/trips/bangkok-chiang-mai/may-6-2027', note: 'May 6 to 14. No Phuket extension' },
  { month: 'September 2027', price: 7000, season: 'Open', status: 'open', dedicatedHref: '/trips/bangkok-chiang-mai/september-16-2027', note: 'Sep 16 to 24. No Phuket extension' },
];

export function BangkokChiangMaiPage() {
  return (
    <main className="min-h-screen bg-[#FDF8F3]">
      {/* Trip Header */}
      <section className="relative overflow-hidden text-white py-16 sm:py-20">
        <BackgroundVideo
          src="/chiang-mai-header.mp4"
          poster="/images/posters/chiang-mai-header-poster.jpg"
          playControlClassName="top-4 right-4"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-[#0F1A2A]/90" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-4xl">
            {/* Tag pill */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-white/90 text-sm font-medium mb-6">
              <Calendar className="w-4 h-4 text-[#B08D55]" />
              January 14 to 22, 2027
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold mb-4">
              Bangkok + Chiang Mai
            </h1>

            {/* Subline */}
            <p className="text-xl sm:text-2xl text-white/80 mb-2">
              9 Days / 8 Nights
            </p>
            <p className="text-lg text-white/60 mb-6">
              Our 5-Star Bangkok riverside hotel &middot; Our 5-Star Chiang Mai Riverside Resort &middot; Our 5-Star Bangkok riverside hotel
            </p>

            {/* Trip summary badges */}
            <div className="flex flex-wrap gap-3 sm:gap-4">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 text-sm">
                <Calendar className="h-4 w-4 text-[#B08D55]" />
                Next departure: January 14 to 22, 2027
              </div>
              <RouteJanButton />
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 text-sm">
                <MapPin className="h-4 w-4 text-[#B08D55]" />
                2 Cities, 2 Five-Star Hotels
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 text-sm">
                <Trophy className="h-4 w-4 text-[#B08D55]" />
                4 Pickleball Sessions
              </div>
            </div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            viewBox="0 0 1440 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full"
          >
            <path
              d="M0 80L60 73.3C120 66.7 240 53.3 360 46.7C480 40 600 40 720 43.3C840 46.7 960 53.3 1080 56.7C1200 60 1320 60 1380 60L1440 60V80H1380C1320 80 1200 80 1080 80C960 80 840 80 720 80C600 80 480 80 360 80C240 80 120 80 60 80H0Z"
              fill="#FDF8F3"
            />
          </svg>
        </div>
      </section>

      {/* Upcoming Departures */}
      <section className="py-10 sm:py-14 bg-white border-b border-[#B08D55]/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1D2D44] mb-1">2027 Departures</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {departures.map((dep) => (
              <div
                key={dep.month}
                className={`rounded-2xl border p-5 flex flex-col gap-3 ${
                  dep.status === 'special'
                    ? 'bg-[#FDF8F3] border-[#B08D55]/30'
                    : 'bg-[#FDF8F3] border-[#B08D55]/10'
                }`}
              >
                <div>
                  <div className={`text-xs font-semibold uppercase tracking-wide mb-1 ${
                    dep.season === 'High Season' ? 'text-[#B08D55]' :
                    dep.season === 'Loy Krathong Festival' ? 'text-[#8D7144]' :
                    'text-[#1D2D44]/40'
                  }`}>
                    {dep.season}
                  </div>
                  <div className="text-base font-serif font-bold text-[#1D2D44]">
                    {dep.month}
                  </div>
                  {dep.note && (
                    <div className="text-xs text-[#1D2D44]/40 mt-0.5">{dep.note}</div>
                  )}
                  {dep.phuket && (
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#2D5A3D]/10 text-[#2D5A3D] text-xs font-semibold mt-1.5">
                      + Phuket Extension available
                    </div>
                  )}
                </div>
                <div className="mt-auto">
                  {dep.price ? (
                    <div className="text-sm font-bold text-[#1D2D44]">
                      ${dep.price.toLocaleString()}<span className="font-normal text-xs text-[#1D2D44]/40 ml-1">/person</span>
                    </div>
                  ) : (
                    <div className="text-xs text-[#1D2D44]/50 italic">See dedicated event page</div>
                  )}
                </div>
                {dep.status === 'special' && dep.specialHref ? (
                  <Link
                    href={dep.specialHref}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#B08D55]/30 text-[#B08D55] text-xs font-semibold hover:bg-[#B08D55]/5 transition-colors"
                  >
                    View Loy Krathong departure
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                ) : dep.dedicatedHref ? (
                  <Link
                    href={dep.dedicatedHref}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D2D44] text-white text-xs font-semibold hover:bg-[#1D2D44]/80 transition-colors"
                  >
                    View this departure
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#B08D55]/30 text-[#B08D55] text-xs font-semibold hover:bg-[#B08D55]/5 transition-colors"
                  >
                    I&apos;m interested
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            ))}
          </div>

          {/* Smoke season note */}
          <div className="mt-6 flex items-start gap-3 p-4 bg-[#FDF8F3] rounded-xl border border-[#B08D55]/10">
            <Leaf className="w-4 h-4 text-[#2D5A3D] flex-shrink-0 mt-0.5" />
            <p className="text-sm text-[#1D2D44]/60 leading-relaxed">
              The next Chiang Mai trip is January 14 to 22, 2027, and it is the only date with a Phuket extension. May 6 to 14 and September 16 to 24 are also open, without that extension. We do not run Chiang Mai in February, March, or April because of regional air quality during the dry season. For February, see{' '}
              <Link href="/trips/bangkok-hua-hin/february-18-2027" className="text-[#B08D55] hover:underline font-medium">
                Bangkok and Hua Hin
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Main content with sidebar navigation */}
      <TripDetailLayout
        tripName="Bangkok + Chiang Mai"
        cities="Our 5-Star Bangkok riverside hotel · Our 5-Star Chiang Mai Riverside Resort"
        dates="January 14 to 22, 2027"
        price={5500}
        hidePaymentPlan={true}
        fullLink={JANUARY_FULL_LINK}
        spotsLeft={JAN_SPOTS_LEFT}
        totalSpots={16}
        ContentComponent={TripSectionContentChiangMai}
      />

      {/* Cross-link to Hua Hin route */}
      <section className="py-12 bg-[#0F1A2A]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-white/70 text-base mb-3">Prefer the coast? Bangkok and Hua Hin runs February 18 to 26, 2027, at $7,000 per person.</p>
          <Link
            href="/trips/bangkok-hua-hin/february-18-2027"
            className="inline-flex items-center gap-2 text-[#B08D55] hover:text-[#CFB78D] font-semibold transition-colors"
          >
            See the February Trip
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
