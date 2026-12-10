'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { JAN_SPOTS_LEFT } from '@/components/marketing/january/jan-trip';
import { SpringPrivateNote } from '@/components/trips/spring-private-note';
import { listedDepartures, type PublicDeparture } from '@/lib/trips/catalog';

function CalendarRow({ departure }: { departure: PublicDeparture }) {
  const isJanuary = departure.slug === 'jan-14-2027';
  return (
    <Link
      href={departure.path}
      className="flex flex-col gap-3 rounded-xl border border-[#B08D55]/40 bg-white p-4 transition-colors hover:border-[#B08D55] sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-serif text-base font-bold text-[#1D2D44]">
            {departure.shortDate}: {departure.route}
          </p>
          {isJanuary && JAN_SPOTS_LEFT > 0 ? (
            <span className="rounded-full bg-[#B08D55]/15 px-2 py-0.5 text-xs font-semibold text-[#8D7144]">
              {JAN_SPOTS_LEFT} spots left
            </span>
          ) : isJanuary ? (
            <span className="rounded-full bg-[#B08D55]/15 px-2 py-0.5 text-xs font-semibold text-[#8D7144]">
              Sold out
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-xs text-[#1D2D44]/50">
          {departure.lengthLabel}
          {departure.paidInFull ? '. Paid in full at booking.' : '. A 25% deposit holds your place.'}
        </p>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm font-bold text-[#1D2D44]">
          ${departure.priceUsd.toLocaleString()}
          <span className="ml-1 text-xs font-normal text-[#1D2D44]/40">/person</span>
        </span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#B08D55]">
          See this departure <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </Link>
  );
}

export default function CalendarPage() {
  return (
    <main className="min-h-screen bg-[#FDF8F3]">
      <section className="relative overflow-hidden py-14 text-white sm:py-20">
        <video
          autoPlay
          muted
          loop
          playsInline
          poster="/images/posters/songkran-sunset-poster.jpg"
          className="absolute inset-0 h-full w-full object-cover object-center"
        >
          <source src="/songkran-sunset.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-[#0F1A2A]/85" />
        <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#B08D55]">All Dates</p>
          <h1 className="mb-3 font-serif text-4xl font-bold text-white sm:text-5xl">2027 Departure Calendar</h1>
          <p className="max-w-2xl text-base text-white/70">
            Six public departures, January through December. January is $5,500 per person, paid in full. Every other
            date is $7,000 per person, with a 25% deposit.
          </p>
          <Link
            href="/trips"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#B08D55] transition-colors hover:text-[#CFB78D]"
          >
            See the destination catalog <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-4 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {listedDepartures().map((departure) => (
          <div key={departure.slug} className="space-y-4">
            <CalendarRow departure={departure} />
            {departure.slug === 'jan-14-2027' ? <SpringPrivateNote /> : null}
          </div>
        ))}

        <div className="mt-8 rounded-2xl border border-[#B08D55]/15 bg-white p-5 text-sm leading-relaxed text-[#1D2D44]/70">
          <p>
            Vietnam, Dubai, the Philippines, and Malaysia are private, by request.{' '}
            <Link href="/reserve?trip=vietnam" className="font-semibold text-[#B08D55] hover:text-[#8D7144]">
              Vietnam
            </Link>
            ,{' '}
            <Link href="/reserve?trip=dubai" className="font-semibold text-[#B08D55] hover:text-[#8D7144]">
              Dubai
            </Link>
            ,{' '}
            <Link href="/reserve?trip=philippines" className="font-semibold text-[#B08D55] hover:text-[#8D7144]">
              Philippines
            </Link>
            ,{' '}
            <Link href="/reserve?trip=malaysia" className="font-semibold text-[#B08D55] hover:text-[#8D7144]">
              Malaysia
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  );
}
