import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { TripPills } from '@/components/marketing/trip-pills';
import { JAN_SPOTS_LEFT, JAN_TOTAL_SPOTS } from '@/components/marketing/january/jan-trip';
import { publicDepartures, type PublicDeparture } from '@/lib/trips/catalog';

function cover(departure: PublicDeparture): { src: string; alt: string } {
  if (departure.media.kind === 'image') {
    return { src: departure.media.src, alt: departure.media.alt };
  }
  return { src: departure.media.poster, alt: departure.media.alt };
}

function FeaturedCard({ departure }: { departure: PublicDeparture }) {
  const image = cover(departure);
  const note = departure.paidInFull ? 'Paid in full' : '25% deposit';
  const spots =
    departure.slug === 'jan-14-2027' && JAN_SPOTS_LEFT > 0
      ? ` ${JAN_SPOTS_LEFT} of ${JAN_TOTAL_SPOTS} spots left.`
      : '';

  return (
    <Link
      href={departure.path}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#B08D55]/15 bg-white shadow-lg shadow-[#1D2D44]/5 transition-colors hover:border-[#B08D55]"
    >
      <div className="relative h-44 sm:h-52">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, 50vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#CFB78D]">{departure.route}</p>
          <h3 className="font-serif text-3xl font-bold text-white">{departure.label}</h3>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm text-[#1D2D44]/60">{departure.shortDate}</p>
        <p className="mt-2 text-sm leading-relaxed text-[#1D2D44]/75">{departure.highlights[0]}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="font-serif text-2xl font-bold text-[#1D2D44]">{departure.priceLabel}</p>
            <p className="text-xs text-[#1D2D44]/50">
              {note}.{spots}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-bold text-[#B08D55] transition-all group-hover:gap-2">
            Details
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function FeaturedTrips() {
  const featured = publicDepartures.filter((departure) => departure.featured);

  return (
    <section className="border-b border-[#B08D55]/15 bg-[#FDF8F3] py-14 sm:py-20" aria-labelledby="featured-trips">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#B08D55]">Featured trips</p>
          <h2 id="featured-trips" className="mt-2 font-serif text-3xl font-bold text-[#1D2D44] sm:text-4xl">
            Four departures to start with
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#1D2D44]/70">
            January in Bangkok and Chiang Mai, February in Hua Hin, March in Vietnam, and April on Koh Chang.
            Every other 2027 date is one tap away.
          </p>
          <div className="mt-6">
            <TripPills />
          </div>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {featured.map((departure) => (
              <FeaturedCard key={departure.slug} departure={departure} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
