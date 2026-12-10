'use client';

import Link from 'next/link';
import { CheckCircle, ArrowRight, Calendar, MapPin, Users, TreePalm, ExternalLink } from 'lucide-react';
import { TripDetailLayout } from '@/components/trips/trip-detail-layout';
import { TripSectionContentChiangMai } from '@/components/trips/trip-section-content-chiang-mai';
import { useReserveHref } from '@/lib/hooks/use-reserve-href';
import { JAN_SPOTS_LEFT, JAN_TOTAL_SPOTS } from '@/components/marketing/january/jan-trip';
import { BackgroundVideo } from '@/components/marketing/background-video';
import { TripCostHelper } from '@/components/marketing/trip-cost-helper';
import { JANUARY_FULL_LINK, JANUARY_PHUKET_EXTENSION_LINK } from '@/lib/trips/payment-links';

/* ─────────────────────── PHUKET DATA ─────────────────────── */

const phuketIncludes = [
  '3 nights beachfront with daily breakfast',
  'Domestic flight, Chiang Mai to Phuket',
  'Private transfers',
  'Full-day private speedboat charter through Phang Nga Bay, James Bond Island, kayaking and snorkelling',
  'Welcome and farewell dinners',
  'Optional pickleball nearby',
];

/* ─────────────────────── COMPONENT ─────────────────────── */

export function January14Page({ showTripHelper = false }: { showTripHelper?: boolean }) {
  const reserveHref = useReserveHref();

  return (
    <main className="min-h-screen bg-[#FDF8F3]">

      {/* ── Hero ── */}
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
            {/* Eyebrow */}
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#B08D55] mb-4">
              January 14 to 22, 2027 · Bangkok + Chiang Mai · High Season
            </p>

            {/* Headline */}
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-4">
              Bangkok + Chiang Mai
            </h1>

            <p className="text-xl text-[#B08D55] italic mb-4">
              The only departure with a Phuket Extension option.
            </p>
            <p className="mb-3 max-w-2xl text-sm leading-snug text-white/90 sm:text-base">
              Includes 8 nights in five-star hotels with daily breakfast, 4 coached sessions, and Elephant Nature Park.
            </p>

            <p className="text-white/70 text-base leading-relaxed mb-4 max-w-2xl">
              The January 14 departure follows the standard Route B format: 9 days across Bangkok and Chiang Mai, with one distinction. This is the only Chiang Mai departure where you can add a Phuket extension and fly home from the beach. Three nights at a beachfront resort on Bang Tao Beach.
            </p>

            {/* Badges: two rows so the elephant in the hero footage stays visible */}
            <div className="flex flex-col gap-3 mb-10">
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 text-sm">
                  <Calendar className="h-4 w-4 text-[#B08D55]" />
                  Jan 14 to Jan 22, 2027
                </div>
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 text-sm">
                  <MapPin className="h-4 w-4 text-[#B08D55]" />
                  2 Cities + Optional Phuket
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 text-sm">
                  <Users className="h-4 w-4 text-[#B08D55]" />
                  {JAN_SPOTS_LEFT <= 0 ? 'Sold out' : `${JAN_SPOTS_LEFT} of ${JAN_TOTAL_SPOTS} spaces remaining`}
                </div>
                <div className="flex items-center gap-2 bg-[#B08D55]/20 backdrop-blur-sm rounded-full px-4 py-2 text-sm font-semibold">
                  <TreePalm className="h-4 w-4 text-[#B08D55]" />
                  Phuket Extension Available
                </div>
              </div>
            </div>

            {/* Price */}
            <div className="mb-8">
              <span className="text-4xl font-bold text-white">$5,500</span>
              <span className="text-white/50 text-lg ml-2">USD / person</span>
              <p className="text-white/40 text-xs mt-1">Double occupancy · Private room $1,750</p>
              <p className="text-white/40 text-xs mt-1">Travelling solo? We&apos;ll pair you with another solo traveller in the group at no extra cost. Plenty of people do.</p>
            </div>

            {/* CTAs */}
            <div className="flex flex-col gap-3 sm:flex-row">
              {JAN_SPOTS_LEFT > 0 ? (
                <a
                  href={JANUARY_FULL_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 px-7 py-4 rounded-xl bg-gradient-to-r from-[#B08D55] to-[#CFB78D] text-[#0F1A2A] font-bold text-sm shadow-lg shadow-[#B08D55]/30 hover:shadow-xl transition-all sm:w-auto"
                >
                  Reserve Your Spot · $5,500
                  <ArrowRight className="w-4 h-4" />
                </a>
              ) : null}
              <Link
                href={reserveHref}
                className="inline-flex w-full items-center justify-center rounded-xl border border-white/40 bg-white/10 px-7 py-4 text-sm font-bold text-white backdrop-blur-sm transition-all hover:bg-white/20 sm:w-auto"
              >
                Talk to our team first
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 60L60 55C120 50 240 40 360 35C480 30 600 30 720 32C840 34 960 40 1080 43C1200 46 1320 46 1380 46L1440 46V60H0Z" fill="#FDF8F3" />
          </svg>
        </div>
      </section>

      {/* ── Phuket Extension ── */}
      <section className="py-14 sm:py-20 bg-[#FDF8F3]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs font-bold tracking-[0.18em] uppercase text-[#B08D55] mb-2">Add-On · January 14 Departure Only</p>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D2D44] mb-2">
              Phuket Extension
            </h2>
            <p className="text-[#1D2D44]/60 text-sm max-w-2xl leading-relaxed">
              After your 9 days in Bangkok and Chiang Mai, extend into Phuket instead of flying home. Available only on this departure. Trip ends in Phuket  ·  fly home from HKT, departing January 25.
            </p>
          </div>

          {/* Price */}
          <div className="bg-white rounded-2xl border border-[#B08D55]/10 shadow-sm p-6 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-serif font-bold text-[#1D2D44] text-lg mb-1">3 nights, Bang Tao Beach</p>
              <p className="text-[#1D2D44]/50 text-sm">Beachfront resort. Private room $450.</p>
            </div>
            <div className="text-2xl font-bold text-[#1D2D44] shrink-0">
              $2,088<span className="text-sm font-normal text-[#1D2D44]/40 ml-1">/person</span>
            </div>
          </div>

          {/* What's included */}
          <div className="bg-white rounded-2xl border border-[#B08D55]/10 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-[#1D2D44] mb-4 uppercase tracking-wide">Extension Includes</h3>
            <div className="grid sm:grid-cols-2 gap-y-2.5 gap-x-8">
              {phuketIncludes.map((item) => (
                <div key={item} className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-[#1D2D44]/70 leading-snug">{item}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 pt-4 border-t border-[#B08D55]/10">
              <p className="text-xs text-[#1D2D44]/40 leading-relaxed">
                Extension guests fly home from Phuket, not Chiang Mai. Book your return flight from HKT, departing January 25. Return flight home not included.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {JAN_SPOTS_LEFT > 0 ? (
              <a
                href={JANUARY_PHUKET_EXTENSION_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#B08D55] to-[#CFB78D] text-[#0F1A2A] font-bold text-sm shadow-lg shadow-[#B08D55]/30 hover:shadow-xl transition-all"
              >
                Reserve the Phuket Extension · $2,088
                <ArrowRight className="w-4 h-4" />
              </a>
            ) : null}
            <Link
              href={reserveHref}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#B08D55] hover:text-[#8D7144] transition-colors"
            >
              Talk to our team first
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <div className="border-t border-[#B08D55]/10" />

      <section className="py-14 sm:py-16 bg-white border-b border-[#B08D55]/10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-bold text-[#1D2D44] mb-4">Why January Is the Month to Go</h2>
          <div className="space-y-4 text-[#1D2D44]/75 text-base leading-relaxed">
            <p>
              January sits in the middle of Thailand&apos;s cool season, the window our{' '}
              <Link href="/thailand-pickleball-playbook" className="font-semibold text-[#B08D55] underline underline-offset-4">
                Thailand Pickleball Playbook
              </Link>{' '}
              rates best for play in both Bangkok and Chiang Mai. Chiang Mai mornings are fresh, courts stay dry, and you can play a full session without hunting for shade. It is also the last Chiang Mai departure before the dry season burning period, when we pause trips to the north.
            </p>
            <p>
              You get four coached sessions, 8 to 10 hours of pickleball in total, grouped by level so every drill fits your game. The group tops out at 16 players. The price is $5,500 per person, paid in full, with a private room for $1,750. This is also the only departure with the Phuket extension: three nights on Bang Tao Beach for $2,088.
            </p>
          </div>
        </div>
      </section>

      {showTripHelper ? (
        <section className="bg-white border-b border-[#B08D55]/10">
          <div className="max-w-3xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
            <TripCostHelper
              variant="compact"
              pagePath="/trips/bangkok-chiang-mai/january-14-2027"
            />
          </div>
        </section>
      ) : null}

      {/* ── Standard Route B Details ── */}
      <TripDetailLayout
        tripName="Bangkok + Chiang Mai (Jan 14 to 22)"
        cities="Our 5-Star Bangkok riverside hotel · Our 5-Star Chiang Mai Riverside Resort"
        dates="Jan 14 to Jan 22, 2027"
        price={5500}
        hidePaymentPlan={true}
        fullLink={JAN_SPOTS_LEFT > 0 ? JANUARY_FULL_LINK : undefined}
        spotsLeft={JAN_SPOTS_LEFT}
        totalSpots={JAN_TOTAL_SPOTS}
        showTalkFirst
        ContentComponent={TripSectionContentChiangMai}
      />
    </main>
  );
}
