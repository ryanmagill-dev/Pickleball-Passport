'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Calendar, MapPin, Users } from 'lucide-react';
import { TripDetailLayout } from '@/components/trips/trip-detail-layout';
import { DepartureProvider, FlagshipSections } from '@/components/trips/flagship-trip-sections';
import { BackgroundVideo } from '@/components/marketing/background-video';
import { TripCostHelper } from '@/components/marketing/trip-cost-helper';
import { departureByPath } from '@/lib/trips/catalog';
import {
  checkoutTarget,
  DEPARTURE_PAYMENT_LINKS,
  reservePathForTrip,
  type CheckoutTarget,
} from '@/lib/trips/payment-links';

function CheckoutControl({
  target,
  className,
  children,
}: {
  target: CheckoutTarget;
  className: string;
  children: React.ReactNode;
}) {
  if (target.external) {
    return (
      <a href={target.href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={target.href} className={className}>
      {children}
    </Link>
  );
}

export function FlagshipTripPage({ path, showTripHelper = false }: { path: string; showTripHelper?: boolean }) {
  const departure = departureByPath(path);
  const links = DEPARTURE_PAYMENT_LINKS[departure.slug];
  const deposit = checkoutTarget(links.deposit, departure.slug);
  const full = checkoutTarget(links.full, departure.slug);
  const reserve = { href: reservePathForTrip(departure.slug), external: false } as const;
  const reserveHref = reserve.href;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: `${departure.route}, ${departure.longDate}`,
    description: departure.summary,
    url: `https://www.thepickleballpassport.org${departure.path}`,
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
      url: `https://www.thepickleballpassport.org${departure.path}`,
    },
  };

  return (
    <DepartureProvider departure={departure}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="min-h-screen bg-[#FDF8F3]">
        <section className="relative overflow-hidden py-16 text-white sm:py-20">
          {departure.media.kind === 'video' ? (
            <BackgroundVideo
              src={departure.media.src}
              poster={departure.media.poster}
              playControlClassName="top-4 right-4"
              priority
            />
          ) : (
            <Image
              src={departure.media.src}
              alt={departure.media.alt}
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-[#0F1A2A]/90" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl">
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#B08D55]">
                {departure.shortDate} · {departure.route}
              </p>
              <h1 className="mb-4 font-serif text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
                {departure.route}
              </h1>
              <p className="mb-8 max-w-2xl text-base leading-relaxed text-white/75">{departure.summary}</p>
              <div className="mb-10 flex flex-wrap gap-3">
                <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm backdrop-blur-sm">
                  <Calendar className="h-4 w-4 text-[#B08D55]" />
                  {departure.longDate}
                </div>
                <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm backdrop-blur-sm">
                  <MapPin className="h-4 w-4 text-[#B08D55]" />
                  {departure.lengthLabel}
                </div>
                <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm backdrop-blur-sm">
                  <Users className="h-4 w-4 text-[#B08D55]" />
                  Small group, 16 to 24
                </div>
              </div>
              <div className="mb-8">
                <span className="text-4xl font-bold text-white">${departure.priceUsd.toLocaleString()}</span>
                <span className="ml-2 text-lg text-white/50">USD / person</span>
                <p className="mt-1 text-xs text-white/50">
                  Double occupancy. 25% deposit ${departure.depositUsd?.toLocaleString()}. Private room $
                  {departure.privateRoomUsd.toLocaleString()}.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                {links.deposit ? (
                  <CheckoutControl
                    target={deposit}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B08D55] to-[#CFB78D] px-7 py-4 text-sm font-bold text-[#0F1A2A] shadow-lg shadow-[#B08D55]/30"
                  >
                    Pay 25% Deposit · ${departure.depositUsd?.toLocaleString()}
                    <ArrowRight className="h-4 w-4" />
                  </CheckoutControl>
                ) : null}
                {links.full ? (
                  <CheckoutControl
                    target={full}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 px-7 py-4 text-sm font-bold text-white hover:bg-white/10"
                  >
                    Pay in Full · ${departure.priceUsd.toLocaleString()}
                  </CheckoutControl>
                ) : null}
                {!links.deposit && !links.full ? (
                  <CheckoutControl
                    target={reserve}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B08D55] to-[#CFB78D] px-7 py-4 text-sm font-bold text-[#0F1A2A] shadow-lg shadow-[#B08D55]/30"
                  >
                    Reserve this departure
                    <ArrowRight className="h-4 w-4" />
                  </CheckoutControl>
                ) : null}
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0">
            <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
              <path
                d="M0 60L60 55C120 50 240 40 360 35C480 30 600 30 720 32C840 34 960 40 1080 43C1200 46 1320 46 1380 46L1440 46V60H0Z"
                fill="#FDF8F3"
              />
            </svg>
          </div>
        </section>

        {showTripHelper ? (
          <section className="bg-[#FDF8F3]">
            <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
              <TripCostHelper variant="compact" pagePath={departure.path} />
            </div>
          </section>
        ) : null}

        <TripDetailLayout
          tripName={`${departure.route} (${departure.shortDate.replace(', 2027', '')})`}
          headline={departure.region}
          cities={departure.stay}
          dates={departure.longDate}
          price={departure.priceUsd}
          depositAmount={departure.depositUsd ?? undefined}
          depositLink={links.deposit ?? undefined}
          fullLink={links.full ?? undefined}
          balanceLink={links.balance ?? undefined}
          balanceAmount={departure.balanceUsd ?? undefined}
          privateRoomPrice={departure.privateRoomUsd}
          privateRoomLink={links.privateRoom ?? undefined}
          reservePath={reserveHref}
          ContentComponent={FlagshipSections}
        />

        <section className="bg-[#0F1A2A] py-12">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <p className="mb-3 text-base text-white/70">Looking at another date? The full 2027 calendar is open.</p>
            <Link
              href="/trips/calendar"
              className="inline-flex items-center gap-2 font-semibold text-[#B08D55] transition-colors hover:text-[#CFB78D]"
            >
              All departures
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
    </DepartureProvider>
  );
}
