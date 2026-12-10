import Link from 'next/link';
import { listedDepartures } from '@/lib/trips/catalog';

type Props = {
  /** Slug of the departure this page is showing, or "all" on the trips index. */
  active?: string;
};

export function TripPills({ active }: Props) {
  const items = [
    { id: 'all', label: 'All trips', href: '/trips', detail: 'All trips, every 2027 departure' },
    ...listedDepartures().map((departure) => ({
      id: departure.slug,
      label: departure.label,
      href: departure.path,
      detail: `${departure.label}, ${departure.route}, ${departure.shortDate}`,
    })),
  ];

  return (
    <nav aria-label="Choose a trip" className="flex flex-wrap gap-2">
      {items.map((item) => {
        const isActive = item.id === active;
        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            aria-label={item.detail}
            className={`inline-flex items-center rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
              isActive
                ? 'bg-[#1D2D44] text-white'
                : 'border border-[#B08D55]/40 bg-white text-[#1D2D44] hover:border-[#B08D55] hover:bg-[#F5E6D3]/60'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
