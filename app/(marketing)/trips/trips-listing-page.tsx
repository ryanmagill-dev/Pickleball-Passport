'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { DestinationCatalog } from '@/components/trips/destination-catalog';
import { JanTripCtas } from '@/components/marketing/january/jan-trip-ctas';
import { NextDeparturePill } from '@/components/marketing/january/next-departure-pill';
import { TripPills } from '@/components/marketing/trip-pills';
import { BackgroundVideo } from '@/components/marketing/background-video';
import { JAN_PRICE, JAN_SPOTS_LEFT, JAN_TOTAL_SPOTS, JAN_URL } from '@/components/marketing/january/jan-trip';
import { publicDepartures, type PublicDeparture } from '@/lib/trips/catalog';

const companionDepartures = publicDepartures.filter(
  (departure) => departure.featured && departure.slug !== 'jan-14-2027',
);

function DeparturePill({ departure }: { departure: PublicDeparture }) {
  const video = departure.media.kind === 'video' ? departure.media : null;
  const image = departure.media.kind === 'image' ? departure.media : null;

  return (
    <div className="group relative block min-h-[220px] overflow-hidden rounded-2xl shadow-lg shadow-[#1D2D44]/10 sm:min-h-[260px]">
      {video ? (
        <BackgroundVideo src={video.src} poster={video.poster} playControlClassName="top-3 left-3" />
      ) : image ? (
        <Image src={image.src} alt={image.alt} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 33vw" />
      ) : (
        <div className="absolute inset-0 bg-[#0F1A2A]" />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10 transition-all group-hover:from-black/90" />
      <Link href={departure.path} className="relative z-10 flex h-full min-h-[220px] flex-col justify-end p-5 sm:min-h-[260px] sm:p-6">
        <p className="text-xs font-bold tracking-widest uppercase text-[#B08D55] mb-1">{departure.route}</p>
        <h3 className="font-serif text-2xl font-bold text-white mb-1">{departure.label}</h3>
        <p className="text-white/60 text-xs mb-3">{departure.shortDate}</p>
        <div className="flex items-center justify-between gap-3">
          <span className="font-bold text-lg text-white">{departure.priceLabel.replace(' pp', '')}</span>
          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-[#1D2D44] font-bold text-xs group-hover:gap-2 transition-all">
            Details <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </Link>
    </div>
  );
}

/* ─────────────────────── PAGE ─────────────────────── */

export function TripsListingPage() {
  return (
    <main className="min-h-screen bg-[#FDF8F3]">

      {/* ── Featured Trip Hero ── */}
      <section className="relative min-h-[60svh] sm:min-h-[88vh] flex items-end overflow-hidden">
        {/* Background drone footage */}
        <BackgroundVideo
          src="/tpp-aerial-0453.mp4"
          poster="/images/posters/tpp-aerial-0453-poster.jpg"
          playControlClassName="top-6 left-4"
          priority
        />
        {/* Overlay gradient  ·  dark at bottom for text legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />
        <a
          href="https://www.instagram.com/micahphotography1"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-4 right-4 z-10 text-white/40 hover:text-white/70 transition-colors text-xs tracking-wide"
        >
          Aerial footage: @micahphotography1
        </a>

        {/* Content */}
        <div className="relative z-10 w-full pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-serif font-bold text-white mb-3 leading-tight">
              Play the World
            </h1>

            <p className="text-xl sm:text-2xl text-white/75 max-w-2xl">
              Pickleball trips to Thailand, from a single drop-in clinic to a full nine-day experience.
            </p>
            <NextDeparturePill className="mt-5" />
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0 z-10">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 60L60 55C120 50 240 40 360 35C480 30 600 30 720 32C840 34 960 40 1080 43C1200 46 1320 46 1380 46L1440 46V60H0Z" fill="#FDF8F3" />
          </svg>
        </div>
      </section>

      {/* ── January Trip ── */}
      <section className="py-14 sm:py-20 bg-[#FDF8F3]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#B08D55]">2027 departures</p>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1D2D44] mb-1">
              Pick a date
            </h2>
            <p className="text-[#1D2D44]/50 text-sm">
              Nine public departures. January is next. March is Vietnam. April is Koh Chang.
            </p>
            <div className="mt-5">
              <TripPills active="all" />
            </div>
          </div>

          <div className="group relative block min-h-[420px] overflow-hidden rounded-3xl shadow-xl shadow-[#1D2D44]/10 sm:min-h-[500px]">
            <BackgroundVideo
              src="/chiang-mai-pill.mp4"
              poster="/images/posters/chiang-mai-pill-poster.jpg"
              playControlClassName="top-4 left-4"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10 transition-all group-hover:from-black/90" />

            <Link href={JAN_URL} className="relative z-10 flex h-full min-h-[420px] flex-col justify-end p-8 sm:min-h-[500px] sm:p-12">
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#B08D55] text-[#0F1A2A] text-xs font-bold mb-4 self-start">
                {JAN_SPOTS_LEFT} of {JAN_TOTAL_SPOTS} seats open
              </span>
              <p className="text-xs sm:text-sm font-bold tracking-widest uppercase text-[#B08D55] mb-2">
                Jan 14 to 22, 2027 · Bangkok + Chiang Mai
              </p>
              <h3 className="font-serif text-4xl sm:text-6xl font-bold text-white mb-6">
                January
              </h3>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <span className="font-bold text-2xl sm:text-3xl text-white">{JAN_PRICE}</span>
                <span className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#1D2D44] font-bold text-sm group-hover:gap-3 transition-all">
                  See the January Trip <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          </div>
          <JanTripCtas />

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {companionDepartures.map((departure) => (
              <DeparturePill key={departure.slug} departure={departure} />
            ))}
          </div>

          {/* What's next */}
          <div className="mt-8 bg-white rounded-2xl border border-[#B08D55]/10 p-6 max-w-3xl">
            <p className="text-[#1D2D44]/60 text-sm leading-relaxed">
              Nine public 2027 departures are open. January 14 to 22 is $5,500 per person, paid in full. The other dates are $7,000 per person, with a 25% deposit.
            </p>
            <Link
              href="/trips/calendar"
              className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-[#B08D55] hover:text-[#8D7144] transition-colors"
            >
              See the full departure calendar <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <DestinationCatalog />

      {/* ── Bottom CTA ── */}
      <section className="py-12 sm:py-16 bg-white border-t border-[#B08D55]/10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-[#1D2D44]/60 text-sm leading-relaxed">
            New destinations are added based on demand. Want to see a specific destination? Email us at{' '}
            <a href="mailto:hello@thepickleballpassport.org" className="text-[#B08D55] hover:underline font-medium">
              hello@thepickleballpassport.org
            </a>{' '}
            and let us know where you want to play next.
          </p>
        </div>
      </section>

    </main>
  );
}
