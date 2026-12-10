import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { catalogDestinations, type CatalogDestination, type PublicDeparture } from '@/lib/trips/catalog';

function DateRow({ departure }: { departure: PublicDeparture }) {
  return (
    <Link
      href={departure.path}
      className="flex items-center justify-between gap-3 rounded-xl border border-[#B08D55]/15 bg-[#FDF8F3] px-3 py-2.5 transition-colors hover:border-[#B08D55]"
    >
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-[#1D2D44]">{departure.shortDate}</span>
        <span className="block text-xs text-[#1D2D44]/50">{departure.route}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <span className="text-sm font-bold text-[#1D2D44]">{departure.priceLabel}</span>
        <ArrowRight className="h-3.5 w-3.5 text-[#B08D55]" />
      </span>
    </Link>
  );
}

function DestinationCard({ destination }: { destination: CatalogDestination }) {
  const cta =
    destination.status === 'coming-soon'
      ? 'Join the waitlist'
      : destination.status === 'private'
        ? 'Request a private group'
        : null;

  return (
    <article
      id={destination.id}
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-[#B08D55]/15 bg-white shadow-lg shadow-[#1D2D44]/5"
    >
      <div className="relative h-52 sm:h-56">
        <Image
          src={destination.imageSrc}
          alt={destination.imageAlt}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1D2D44]">
            {destination.region}
          </span>
          <span className="rounded-full bg-[#B08D55] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0F1A2A]">
            {destination.statusLabel}
          </span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <h3 className="font-serif text-2xl font-bold text-white sm:text-3xl">{destination.name}</h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold uppercase tracking-wide text-[#1D2D44]/50">
          <span>{destination.lengthLabel}</span>
          <span>{destination.groupLabel}</span>
        </div>
        <p className="text-sm leading-relaxed text-[#1D2D44]/70">{destination.summary}</p>

        {destination.priceLabel ? (
          <p className="mt-4 font-serif text-xl font-bold text-[#1D2D44]">{destination.priceLabel}</p>
        ) : (
          <p className="mt-4 text-sm font-semibold text-[#1D2D44]/50">Price announced when booking opens</p>
        )}

        {destination.departures.length > 0 ? (
          <div className="mt-4 space-y-2">
            {destination.departures.map((departure) => (
              <DateRow key={departure.slug} departure={departure} />
            ))}
          </div>
        ) : null}

        {cta ? (
          <Link
            href={destination.href}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-[#B08D55]/40 px-4 py-3 text-sm font-bold text-[#1D2D44] transition-colors hover:bg-[#F5E6D3]/60"
          >
            {cta}
            <ArrowRight className="h-4 w-4 text-[#B08D55]" />
          </Link>
        ) : null}
      </div>
    </article>
  );
}

export function DestinationCatalog() {
  return (
    <section className="border-t border-[#B08D55]/10 bg-[#FDF8F3] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#B08D55]">2027 destinations</p>
          <h2 className="font-serif text-3xl font-bold text-[#1D2D44] sm:text-4xl">Choose a place, then a date</h2>
          <p className="mt-3 text-base leading-relaxed text-[#1D2D44]/65">
            Six flagship departures are on the calendar. January is $5,500 per person, paid in full. The other dates
            are $7,000 per person, with a 25% deposit. Vietnam, Dubai, and the Philippines are private, by request.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {catalogDestinations
            .filter((destination) => destination.departures.length > 0 || destination.status !== 'open')
            .map((destination) => (
              <DestinationCard key={destination.id} destination={destination} />
            ))}
        </div>
        <div id="private-group-trips" className="mt-8 max-w-3xl rounded-2xl border border-[#B08D55]/15 bg-white p-5 sm:p-6">
          <h3 className="font-serif text-xl font-bold text-[#1D2D44]">Private group trips</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#1D2D44]/80">
            Vietnam, Dubai, and the Philippines are custom trips, built on request for groups of 12 or more. Tell us who is coming and when, and we will build it with you.
          </p>
          <Link
            href="/reserve?trip=private-group"
            className="mt-4 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#B08D55] to-[#CFB78D] px-5 py-3 text-sm font-bold text-[#0F1A2A] shadow-lg"
          >
            Request a private trip
          </Link>
        </div>
      </div>
    </section>
  );
}
