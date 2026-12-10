import { absoluteShareUrl, type ShareImageKey } from '@/lib/seo/share-image';
import type { PublicDeparture } from '@/lib/trips/catalog';
import type { ItineraryDay } from '@/lib/trips/january-itinerary';

const SITE = 'https://www.thepickleballpassport.org';

export type TripAvailability = 'InStock' | 'LimitedAvailability' | 'SoldOut';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * "January 14 to 22, 2027" -> { start: "2027-01-14", end: "2027-01-22" }.
 * Every public departure starts and ends in one month. Throws on any other shape,
 * so a new date format fails the unit test instead of shipping a wrong date.
 */
export function departureIsoDates(longDate: string): { start: string; end: string } {
  const match = /^([A-Za-z]+) (\d{1,2}) to (\d{1,2}), (\d{4})$/.exec(longDate);
  const month = match ? MONTHS.indexOf(match[1]) : -1;
  if (!match || month < 0) throw new Error(`Cannot read departure dates from "${longDate}"`);
  const pad = (n: number | string) => String(n).padStart(2, '0');
  const day = (d: string) => `${match[4]}-${pad(month + 1)}-${pad(d)}`;
  return { start: day(match[2]), end: day(match[3]) };
}

function imageKeyFor(departure: PublicDeparture): ShareImageKey {
  return departure.destinationId === 'chiang-mai' ? 'chiangMai' : 'trips';
}

function stopsFor(departure: PublicDeparture): { name: string; locality: string; country: 'TH' | 'VN' }[] {
  const country = departure.destinationId === 'vietnam' ? 'VN' : 'TH';
  const countryName = country === 'VN' ? 'Vietnam' : 'Thailand';
  return departure.route
    .replace(/^Vietnam, /, '')
    .split(' + ')
    .map((locality) => ({ name: `${locality}, ${countryName}`, locality, country }));
}

type Options = {
  availability?: TripAvailability;
  /** Overrides the catalog summary when a page already carries its own description. */
  description?: string;
  /** Day-by-day plan the page already shows. Without it the itinerary lists the route stops. */
  days?: readonly ItineraryDay[];
};

/**
 * TouristTrip JSON-LD for one public departure.
 * Name, price, route and dates come from the trip catalog. The type is also Event so the
 * departure dates are machine-readable (TouristTrip has no date property).
 */
export function buildTouristTripJsonLd(departure: PublicDeparture, options: Options = {}) {
  const url = `${SITE}${departure.path}`;
  const { start, end } = departureIsoDates(departure.longDate);
  const stops = stopsFor(departure);
  const availability = options.availability ?? 'InStock';

  const itineraryItems = options.days
    ? options.days.map((day) => ({
        '@type': 'ListItem',
        position: day.day,
        name: `Day ${day.day}: ${day.title}`,
        description: `${day.city}. ${day.slots.map((slot) => slot.description).join(' ')}`,
      }))
    : stops.map((stop, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: { '@type': 'Place', name: stop.name },
      }));

  const provider = {
    '@type': 'Organization',
    name: 'The Pickleball Passport',
    url: SITE,
  };

  return {
    '@context': 'https://schema.org',
    '@type': ['TouristTrip', 'Event'],
    name: `${departure.route} Pickleball Trip, ${departure.longDate}`,
    description: options.description ?? departure.summary,
    url,
    image: absoluteShareUrl(imageKeyFor(departure)),
    touristType: 'Recreational pickleball players',
    startDate: start,
    endDate: end,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: stops.map((stop) => ({
      '@type': 'Place',
      name: stop.name,
      address: {
        '@type': 'PostalAddress',
        addressLocality: stop.locality,
        addressCountry: stop.country,
      },
    })),
    itinerary: {
      '@type': 'ItemList',
      numberOfItems: itineraryItems.length,
      itemListElement: itineraryItems,
    },
    provider,
    organizer: provider,
    offers: {
      '@type': 'Offer',
      price: String(departure.priceUsd),
      priceCurrency: 'USD',
      availability: `https://schema.org/${availability}`,
      url,
    },
  };
}
