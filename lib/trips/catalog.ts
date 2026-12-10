/**
 * Public 2027 trip catalog.
 * January stays featured. February, March (Vietnam), and April (Koh Chang)
 * stay in this list with paused: true so listings can hide them.
 * May and later departures stay listed. Four-day shorts stay off this list.
 * Dubai is waitlist only. Philippines is private, with no partner names.
 */

import type { DepartureSlug } from '@/lib/trips/payment-links';

export type TripMedia =
  | { kind: 'video'; src: string; poster: string; alt: string }
  | { kind: 'image'; src: string; alt: string };

export type PublicDeparture = {
  slug: DepartureSlug;
  path: string;
  destinationId: 'chiang-mai' | 'hua-hin' | 'vietnam' | 'koh-chang';
  label: string;
  shortDate: string;
  longDate: string;
  route: string;
  region: string;
  lengthLabel: string;
  priceUsd: number;
  priceLabel: string;
  depositUsd: number | null;
  balanceUsd: number | null;
  privateRoomUsd: number;
  paidInFull: boolean;
  featured: boolean;
  /** Hidden from public listings. The dated URL redirects to /trips. */
  paused?: boolean;
  summary: string;
  rhythm: string;
  stay: string;
  pickleball: string;
  adventures: string;
  highlights: string[];
  included: string[];
  notIncluded: string[];
  media: TripMedia;
};

const NOT_INCLUDED = [
  'International airfare',
  'Travel insurance, which we strongly recommend',
  'The private room add-on, unless you choose it',
  'Meals on free evenings',
  'A visa, if your passport needs one',
  'Gratuities for guides, drivers, and hotel staff',
];

export const PICKLEBALL_HOURS =
  '10 to 12 hours of coached pickleball instruction, open gameplay, and mixers with local players';

export const THAI_GROUND_TEAM =
  'A dedicated on-the-ground team in Bangkok, local Thai DMC partners, and bilingual Thai staff';

export const VIETNAM_GROUND_TEAM =
  'A dedicated on-the-ground team based out of Hanoi, local Vietnamese DMC partners, and bilingual Vietnamese staff';

function hostedBasics(
  stay: string,
  extras: string[] = [],
  groundTeam: string = THAI_GROUND_TEAM,
): string[] {
  return [
    '9 days and 8 nights, double occupancy',
    stay,
    'Daily breakfast',
    'Welcome and farewell group dinners',
    'Ground transfers with the group, including the airport',
    PICKLEBALL_HOURS,
    'Court time, fees, and equipment for the scheduled sessions',
    'Culture and wellness time between court days',
    groundTeam,
    ...extras,
  ];
}

export function flagshipDepositNote(depositUsd: number): string {
  const deposit = depositUsd.toLocaleString('en-US');
  return `A 25% deposit of $${deposit} holds your place. Deposits are non-refundable, but transferable to another trip or person. The remaining balance is due within 90 days of departure.`;
}

const CHIANG_MAI_MEDIA: TripMedia = {
  kind: 'video',
  src: '/chiang-mai-pill.mp4',
  poster: '/images/posters/chiang-mai-pill-poster.jpg',
  alt: 'Forested hills in Chiang Mai',
};

const HUA_HIN_MEDIA: TripMedia = {
  kind: 'video',
  src: '/hua-hin-cave.mp4',
  poster: '/images/posters/hua-hin-cave-poster.jpg',
  alt: 'The Gulf coast near Hua Hin',
};

const VIETNAM_MEDIA: TripMedia = {
  kind: 'image',
  src: 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1600&q=80',
  alt: 'A lantern-lit street in Hoi An, Vietnam',
};

const KOH_CHANG_MEDIA: TripMedia = {
  kind: 'image',
  src: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1600&q=80',
  alt: 'A quiet beach in Thailand',
};

function chiangMaiFlagship(input: {
  slug: DepartureSlug;
  path: string;
  label: string;
  shortDate: string;
  longDate: string;
  season: string;
}): PublicDeparture {
  return {
    slug: input.slug,
    path: input.path,
    destinationId: 'chiang-mai',
    label: input.label,
    shortDate: input.shortDate,
    longDate: input.longDate,
    route: 'Bangkok + Chiang Mai',
    region: 'Thailand',
    lengthLabel: '9 days, 8 nights',
    priceUsd: 7000,
    priceLabel: '$7,000 pp',
    depositUsd: 1750,
    balanceUsd: 5250,
    privateRoomUsd: 1200,
    paidInFull: false,
    featured: false,
    summary: `${input.longDate} is the classic Bangkok and northern mountains flagship. ${input.season} Co-founders Jaron Shoptaugh and Ryan Magill plan the week. No Phuket extension is on sale for this departure.`,
    rhythm:
      'Court days and culture days alternate. Mornings are for coached play. Afternoons open into temples, the old city, or a slow river hour. All levels welcome.',
    stay: 'Five-star riverside stays in Bangkok and Chiang Mai. The specific hotels are confirmed closer to departure.',
    pickleball:
      '10 to 12 hours of coached pickleball instruction, open gameplay, and mixers with local players across both cities, grouped so each drill fits your game. All levels welcome.',
    adventures:
      'The main adventures are coached play in Bangkok and Chiang Mai, a visit to Elephant Nature Park, and time in the northern mountains. No Phuket extension is on sale for this departure.',
    highlights: [
      'Bangkok culture first, then the northern mountains in Chiang Mai',
      'A visit to Elephant Nature Park',
      '10 to 12 hours of coached pickleball instruction, open gameplay, and mixers with local players',
      'No Phuket extension on this departure',
    ],
    included: hostedBasics('Five-star riverside stays in Bangkok and Chiang Mai', [
      'Domestic flight between Bangkok and Chiang Mai',
      'A visit to Elephant Nature Park',
    ]),
    notIncluded: NOT_INCLUDED,
    media: CHIANG_MAI_MEDIA,
  };
}

function kohChangFlagship(input: {
  slug: DepartureSlug;
  path: string;
  label: string;
  shortDate: string;
  longDate: string;
  season: string;
  featured?: boolean;
  paused?: boolean;
}): PublicDeparture {
  return {
    slug: input.slug,
    path: input.path,
    destinationId: 'koh-chang',
    label: input.label,
    shortDate: input.shortDate,
    longDate: input.longDate,
    route: 'Bangkok + Koh Chang',
    region: 'Thailand',
    lengthLabel: '9 days, 8 nights',
    priceUsd: 7000,
    priceLabel: '$7,000 pp',
    depositUsd: 1750,
    balanceUsd: 5250,
    privateRoomUsd: 1200,
    paidInFull: false,
    featured: input.featured ?? false,
    paused: input.paused,
    summary: `${input.longDate} starts with two nights in Bangkok, then six nights on Koh Chang. ${input.season} Koh Chang is a quieter Thai island, ranked #1 for beaches in National Geographic Travel's Southeast Asia island guide.`,
    rhythm:
      'Two nights of Bangkok, then a longer island stretch. Play and beach days alternate so the group is not on court every morning. All levels welcome.',
    stay: 'A beachfront five-star resort steps from the courts. The hotel name is confirmed closer to departure.',
    pickleball:
      '10 to 12 hours of coached pickleball instruction, open gameplay, and mixers with local players. On Koh Chang you play on 6 covered courts at Koh Chang Sports Arena, steps from the beach. All levels welcome.',
    adventures:
      'The main adventures are two nights of Bangkok, then six nights on Koh Chang, with 6 covered courts at Koh Chang Sports Arena steps from the beach and a beachfront five-star resort.',
    highlights: [
      '2 nights in Bangkok, then 6 nights on Koh Chang',
      '6 covered courts at Koh Chang Sports Arena, steps from the beach',
      'A quieter island, ranked #1 for beaches in National Geographic Travel\'s Southeast Asia island guide',
      '10 to 12 hours of coached pickleball instruction, open gameplay, and mixers with local players',
    ],
    included: hostedBasics('A beachfront five-star resort steps from the courts on Koh Chang', [
      'Group transfer between Bangkok and Koh Chang',
      '6 covered courts at Koh Chang Sports Arena, steps from the beach',
    ]),
    notIncluded: NOT_INCLUDED,
    media: KOH_CHANG_MEDIA,
  };
}

export const publicDepartures: readonly PublicDeparture[] = [
  {
    slug: 'jan-14-2027',
    path: '/trips/bangkok-chiang-mai/january-14-2027',
    destinationId: 'chiang-mai',
    label: 'January',
    shortDate: 'Jan 14 to 22, 2027',
    longDate: 'January 14 to 22, 2027',
    route: 'Bangkok + Chiang Mai',
    region: 'Thailand',
    lengthLabel: '9 days, 8 nights',
    priceUsd: 5500,
    priceLabel: '$5,500 pp',
    depositUsd: null,
    balanceUsd: null,
    privateRoomUsd: 1750,
    paidInFull: true,
    featured: true,
    summary:
      'January 14 to 22, 2027 is Bangkok and Chiang Mai in high season, paid in full. This is the only departure with a Phuket extension.',
    rhythm:
      'Four coached sessions across Bangkok and Chiang Mai, with culture days between them. All levels welcome.',
    stay: 'Five-star riverside stays in Bangkok and Chiang Mai.',
    pickleball:
      'Coached pickleball in both cities. All levels welcome. The January page describes the session plan for this departure.',
    adventures:
      'The main adventures are coached play in Bangkok and Chiang Mai, a visit to Elephant Nature Park, and the only Phuket extension on the 2027 calendar: 3 nights on Bang Tao Beach for $2,088, with a private room add-on of $450.',
    highlights: [
      'Bangkok and Chiang Mai in high season',
      'The only 2027 departure with a Phuket extension',
      'Paid in full at booking',
    ],
    included: ['See the January trip page for the published inclusions.'],
    notIncluded: ['See the January trip page for what is not included.'],
    media: CHIANG_MAI_MEDIA,
  },
  {
    slug: 'feb-18-2027',
    path: '/trips/bangkok-hua-hin/february-18-2027',
    destinationId: 'hua-hin',
    label: 'February',
    shortDate: 'Feb 18 to 26, 2027',
    longDate: 'February 18 to 26, 2027',
    route: 'Bangkok + Hua Hin',
    region: 'Thailand',
    lengthLabel: '9 days, 8 nights',
    priceUsd: 7000,
    priceLabel: '$7,000 pp',
    depositUsd: 1750,
    balanceUsd: 5250,
    privateRoomUsd: 900,
    paidInFull: false,
    featured: true,
    paused: true,
    summary:
      'February 18 to 26, 2027 is four nights in Bangkok, then four nights on the Gulf in Hua Hin. Bluport in Hua Hin is outdoor.',
    rhythm:
      'Bangkok culture and river days, then the Gulf coast. Coached pickleball in both cities. All levels welcome.',
    stay: 'A five-star riverside hotel in Bangkok and a five-star beachfront resort in Hua Hin.',
    pickleball:
      'Coached pickleball in Bangkok and at Bluport in Hua Hin. Bluport is outdoor. It is not roofed and it is not air-conditioned. All levels welcome.',
    adventures:
      'The main adventures are Bangkok temples and a Chinatown walk, a canal cruise, then the Gulf coast in Hua Hin with outdoor play at Bluport.',
    highlights: [
      'Four nights in Bangkok, then four nights in Hua Hin',
      'Outdoor play at Bluport',
      'A 25% deposit holds your place',
    ],
    included: ['See the February trip page for the published inclusions.'],
    notIncluded: ['See the February trip page for what is not included.'],
    media: HUA_HIN_MEDIA,
  },
  {
    slug: 'vietnam-mar-18-2027',
    path: '/trips/vietnam/march-18-2027',
    destinationId: 'vietnam',
    label: 'March',
    shortDate: 'Mar 18 to 26, 2027',
    longDate: 'March 18 to 26, 2027',
    route: 'Vietnam, Hanoi + Da Nang',
    region: 'Vietnam',
    lengthLabel: '9 days, 8 nights',
    priceUsd: 7000,
    priceLabel: '$7,000 pp',
    depositUsd: 1750,
    balanceUsd: 5250,
    privateRoomUsd: 1200,
    paidInFull: false,
    featured: true,
    paused: true,
    summary:
      'March 18 to 26, 2027 is 3 nights in Hanoi and 5 nights in Da Nang, with a Hoi An day trip. There is no Ha Long overnight. Court days and culture or wellness days alternate. Co-founders Jaron Shoptaugh and Ryan Magill plan the week.',
    rhythm:
      'Pickleball and culture or wellness days alternate, so you are not on court every morning. Hanoi comes first. The group then moves to Da Nang. All levels welcome.',
    stay: 'Handpicked five-star resorts in Hanoi and Da Nang. Hotel names are confirmed closer to departure.',
    pickleball:
      '10 to 12 hours of coached pickleball instruction, open gameplay, and mixers with local players, split across Hanoi and Da Nang. All levels welcome.',
    adventures:
      'The main adventures are Hanoi, a Hoi An day trip, and Da Nang. There is no Ha Long overnight. Pickleball days alternate with culture and wellness days.',
    highlights: [
      '3 nights in Hanoi, then 5 nights in Da Nang',
      'A Hoi An day trip',
      'No Ha Long overnight',
      'Alternating pickleball and culture or wellness days',
    ],
    included: hostedBasics(
      'Handpicked five-star resorts in Hanoi and Da Nang',
      [
        'The group moves together from Hanoi to Da Nang',
        'A Hoi An day trip',
      ],
      VIETNAM_GROUND_TEAM,
    ),
    notIncluded: [...NOT_INCLUDED, 'A Ha Long overnight'],
    media: VIETNAM_MEDIA,
  },
  kohChangFlagship({
    slug: 'koh-chang-apr-12-2027',
    path: '/trips/bangkok-koh-chang/april-12-2027',
    label: 'April',
    shortDate: 'Apr 12 to 20, 2027',
    longDate: 'April 12 to 20, 2027',
    season: 'April on the island is quieter than the usual beach circuit.',
    featured: true,
    paused: true,
  }),
  kohChangFlagship({
    slug: 'chiang-mai-may-6-2027',
    path: '/trips/bangkok-koh-chang/may-6-2027',
    label: 'May',
    shortDate: 'May 6 to 14, 2027',
    longDate: 'May 6 to 14, 2027',
    season: 'This is the late-spring departure on the island.',
  }),
  {
    slug: 'hua-hin-aug-19-2027',
    path: '/trips/bangkok-hua-hin/august-19-2027',
    destinationId: 'hua-hin',
    label: 'August',
    shortDate: 'Aug 19 to 27, 2027',
    longDate: 'August 19 to 27, 2027',
    route: 'Bangkok + Hua Hin',
    region: 'Thailand',
    lengthLabel: '9 days, 8 nights',
    priceUsd: 7000,
    priceLabel: '$7,000 pp',
    depositUsd: 1750,
    balanceUsd: 5250,
    privateRoomUsd: 1200,
    paidInFull: false,
    featured: false,
    summary:
      'August 19 to 27, 2027 is Bangkok, then the Gulf coast in Hua Hin. Bluport in Hua Hin is outdoor. It is not roofed and it is not air-conditioned. Co-founders Jaron Shoptaugh and Ryan Magill plan the week.',
    rhythm:
      'Bangkok first, then the coast. Court mornings and open afternoons for the beach, the pool, or town. All levels welcome.',
    stay: 'A five-star stay in Bangkok and a beachfront five-star resort in Hua Hin. Hotel names are confirmed closer to departure.',
    pickleball:
      '10 to 12 hours of coached pickleball instruction, open gameplay, and mixers with local players. Bluport in Hua Hin is outdoor. It is not roofed and it is not air-conditioned. All levels welcome.',
    adventures:
      'The main adventures are Bangkok, then coastal Hua Hin, with outdoor pickleball at Bluport. Bluport is not roofed and it is not air-conditioned.',
    highlights: [
      'Bangkok, then the Gulf coast in Hua Hin',
      'Outdoor play at Bluport, not roofed and not air-conditioned',
      '10 to 12 hours of coached pickleball instruction, open gameplay, and mixers with local players',
    ],
    included: hostedBasics('A five-star stay in Bangkok and a beachfront resort in Hua Hin', [
      'Private ground transfer between Bangkok and Hua Hin',
    ]),
    notIncluded: NOT_INCLUDED,
    media: HUA_HIN_MEDIA,
  },
  chiangMaiFlagship({
    slug: 'chiang-mai-sep-16-2027',
    path: '/trips/bangkok-chiang-mai/september-16-2027',
    label: 'September',
    shortDate: 'Sep 16 to 24, 2027',
    longDate: 'September 16 to 24, 2027',
    season: 'This is the autumn Bangkok and Chiang Mai flagship.',
  }),
  kohChangFlagship({
    slug: 'koh-chang-nov-5-2027',
    path: '/trips/bangkok-koh-chang/november-5-2027',
    label: 'November',
    shortDate: 'Nov 5 to 13, 2027',
    longDate: 'November 5 to 13, 2027',
    season: 'This departure is early dry season on the island.',
  }),
  kohChangFlagship({
    slug: 'koh-chang-dec-9-2027',
    path: '/trips/bangkok-koh-chang/december-9-2027',
    label: 'December',
    shortDate: 'Dec 9 to 17, 2027',
    longDate: 'December 9 to 17, 2027',
    season: 'This departure is peak dry season on the island.',
  }),
];

/** Departures that still appear on /trips, the calendar, the sitemap, and menus. */
export function listedDepartures(): readonly PublicDeparture[] {
  return publicDepartures.filter((departure) => !departure.paused);
}

export function departureBySlug(slug: string): PublicDeparture {
  const found = publicDepartures.find((departure) => departure.slug === slug);
  if (!found) throw new Error(`Unknown 2027 departure: ${slug}`);
  return found;
}

export function departureByPath(path: string): PublicDeparture {
  const found = publicDepartures.find((departure) => departure.path === path);
  if (!found) throw new Error(`Unknown 2027 departure path: ${path}`);
  return found;
}

export type CatalogDestination = {
  id: string;
  name: string;
  region: string;
  status: 'open' | 'coming-soon' | 'private';
  statusLabel: string;
  lengthLabel: string;
  groupLabel: string;
  priceLabel: string | null;
  summary: string;
  imageSrc: string;
  imageAlt: string;
  href: string;
  departures: readonly PublicDeparture[];
};

function departuresFor(id: PublicDeparture['destinationId']): readonly PublicDeparture[] {
  return listedDepartures().filter((departure) => departure.destinationId === id);
}

export const catalogDestinations: readonly CatalogDestination[] = [
  {
    id: 'chiang-mai',
    name: 'Bangkok + Chiang Mai',
    region: 'Thailand',
    status: 'private',
    statusLabel: 'Private / By Request',
    lengthLabel: '9 days, 8 nights',
    groupLabel: 'Small group, 16 to 24',
    priceLabel: 'From $5,500 pp',
    summary: 'Bangkok, then the northern mountains. January is the only date with a Phuket extension.',
    imageSrc: '/images/posters/chiang-mai-pill-poster.jpg',
    imageAlt: 'Forested hills in Chiang Mai',
    href: '/reserve?trip=chiang-mai',
    departures: departuresFor('chiang-mai'),
  },
  {
    id: 'hua-hin',
    name: 'Bangkok + Hua Hin',
    region: 'Thailand',
    status: 'open',
    statusLabel: 'Open',
    lengthLabel: '9 days, 8 nights',
    groupLabel: 'Small group, 16 to 24',
    priceLabel: 'From $7,000 pp',
    summary: 'Bangkok, then the Gulf coast. Play in Hua Hin is outdoors at Bluport.',
    imageSrc: '/images/posters/hua-hin-cave-poster.jpg',
    imageAlt: 'The Gulf coast near Hua Hin',
    href: '/trips/bangkok-hua-hin/february-18-2027',
    departures: departuresFor('hua-hin'),
  },
  {
    id: 'vietnam',
    name: 'Vietnam, Hanoi + Da Nang',
    region: 'Vietnam',
    status: 'private',
    statusLabel: 'Private / By Request',
    lengthLabel: 'Private departure',
    groupLabel: 'By request',
    priceLabel: null,
    summary: '3 nights in Hanoi, 5 nights in Da Nang, and a Hoi An day trip. No Ha Long overnight.',
    imageSrc: VIETNAM_MEDIA.src,
    imageAlt: VIETNAM_MEDIA.alt,
    href: '/reserve?trip=vietnam',
    departures: [],
  },
  {
    id: 'koh-chang',
    name: 'Bangkok + Koh Chang',
    region: 'Thailand',
    status: 'open',
    statusLabel: 'Open',
    lengthLabel: '9 days, 8 nights',
    groupLabel: 'Small group, 16 to 24',
    priceLabel: 'From $7,000 pp',
    summary:
      'Two nights in Bangkok, then six on a quieter island with 6 covered courts steps from the beach.',
    imageSrc: KOH_CHANG_MEDIA.src,
    imageAlt: KOH_CHANG_MEDIA.alt,
    href: '/trips/bangkok-koh-chang/may-6-2027',
    departures: departuresFor('koh-chang'),
  },
  {
    id: 'dubai',
    name: 'Dubai',
    region: 'United Arab Emirates',
    status: 'private',
    statusLabel: 'Private / By Request',
    lengthLabel: 'Private departure',
    groupLabel: 'By request',
    priceLabel: null,
    summary: 'A private group, arranged by request. Tell us the dates and the size of your group.',
    imageSrc: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1600&q=80',
    imageAlt: 'The Dubai skyline at dusk',
    href: '/reserve?trip=dubai',
    departures: [],
  },
  {
    id: 'philippines',
    name: 'Philippines',
    region: 'Philippines',
    status: 'private',
    statusLabel: 'Private / By Request',
    lengthLabel: 'Private departure',
    groupLabel: 'By request',
    priceLabel: null,
    summary: 'A private group, arranged by request. Tell us the dates and the size of your group.',
    imageSrc: 'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=1600&q=80',
    imageAlt: 'A tropical shoreline in the Philippines',
    href: '/reserve?trip=philippines',
    departures: [],
  },
  {
    id: 'malaysia',
    name: 'Malaysia',
    region: 'Malaysia',
    status: 'private',
    statusLabel: 'Private / By Request',
    lengthLabel: 'Private departure',
    groupLabel: 'By request',
    priceLabel: null,
    summary: 'A private group, arranged by request. Tell us the dates and the size of your group.',
    imageSrc: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=800&q=80',
    imageAlt: 'Kuala Lumpur',
    href: '/reserve?trip=malaysia',
    departures: [],
  },
];

export type TripMenuLink = { href: string; label: string; detail: string };

export type TripMenuSection = { id: string; label: string; links: TripMenuLink[] };

export function tripMenuSections(): TripMenuSection[] {
  const linkFor = (departure: PublicDeparture): TripMenuLink => ({
    href: departure.path,
    label: departure.shortDate,
    detail: departure.route,
  });

  return [
    {
      id: 'featured',
      label: 'Featured departures',
      links: listedDepartures().filter((departure) => departure.featured).map(linkFor),
    },
    {
      id: 'upcoming',
      label: 'Upcoming 2027',
      links: listedDepartures().filter((departure) => !departure.featured).map(linkFor),
    },
    {
      id: 'more',
      label: 'Calendar and requests',
      links: [
        { href: '/trips', label: 'All trips', detail: 'Destination catalog' },
        { href: '/trips/calendar', label: 'Full 2027 calendar', detail: 'Six public departures' },
        { href: '/reserve?trip=vietnam', label: 'Vietnam', detail: 'Private / By Request' },
        { href: '/reserve?trip=dubai', label: 'Dubai', detail: 'Private / By Request' },
        { href: '/reserve?trip=philippines', label: 'Philippines', detail: 'Private / By Request' },
        { href: '/reserve?trip=malaysia', label: 'Malaysia', detail: 'Private / By Request' },
      ],
    },
  ];
}

/** Confirms the payment map covers every public departure. */