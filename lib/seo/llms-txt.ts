import { JAN_SPOTS_LEFT } from '@/components/marketing/january/jan-trip';
import { INDEXABLE_PAGES } from '@/lib/seo/indexable-pages';
import { publicDepartures, type PublicDeparture } from '@/lib/trips/catalog';

/**
 * Builds public/llms.txt from the trip catalog and the page metadata, so the file can only list
 * pages that are live. Run `pnpm generate:llms` after a catalog or metadata change.
 * lib/seo/llms-txt.test.ts fails when public/llms.txt is out of date.
 *
 * A departure is listed when it is not paused and has not ended. Facts come from the catalog
 * and from the page descriptions in lib/seo/indexable-pages.ts.
 */

const SITE = 'https://www.thepickleballpassport.org';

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

/** "January 14 to 22, 2027" -> the last day of the trip, as a Date at the end of that day, Bangkok time. */
function departureEnd(longDate: string): Date {
  const match = /^([A-Za-z]+) \d{1,2} to (\d{1,2}), (\d{4})$/.exec(longDate);
  const month = match ? MONTHS.indexOf(match[1]) : -1;
  if (!match || month < 0) throw new Error(`Cannot read the end date from "${longDate}"`);
  const iso = `${match[3]}-${String(month + 1).padStart(2, '0')}-${match[2].padStart(2, '0')}T23:59:59+07:00`;
  return new Date(iso);
}

export function liveDepartures(now: Date): PublicDeparture[] {
  return publicDepartures.filter((departure) => !departure.paused && departureEnd(departure.longDate) >= now);
}

function describe(path: string): string {
  const page = INDEXABLE_PAGES.find((entry) => entry.path === path);
  if (!page) throw new Error(`No page metadata for ${path}`);
  return page.description;
}

function link(path: string, label: string, note?: string): string {
  return `- [${label}](${SITE}${path}): ${note ?? describe(path)}`;
}

function departureLine(departure: PublicDeparture): string {
  const soldOut = departure.slug === 'jan-14-2027' && JAN_SPOTS_LEFT <= 0 ? ' Sold out.' : '';
  return link(departure.path, `${departure.route}, ${departure.label} 2027`, `${describe(departure.path)}${soldOut}`);
}

/** One line of payment terms, from the catalog, for the departures that are listed. */
function paymentLine(departures: readonly PublicDeparture[]): string | null {
  const parts: string[] = [];
  const paidInFull = departures.find((departure) => departure.paidInFull);
  if (paidInFull) {
    parts.push(`The ${paidInFull.longDate} trip is paid in full at booking, with no deposit.`);
  }
  const withDeposit = departures.find((departure) => departure.depositUsd != null);
  if (withDeposit?.depositUsd != null) {
    const deposit = withDeposit.depositUsd.toLocaleString('en-US');
    parts.push(
      `For the other trips, a 25% deposit of $${deposit} holds your place and the balance is due within 90 days of departure. Refund terms are on the refund policy page.`,
    );
  }
  return parts.length ? `- Payment: ${parts.join(' ')}` : null;
}

export function buildLlmsTxt(now: Date = new Date()): string {
  const departures = liveDepartures(now);

  const lines = [
    '# The Pickleball Passport (thepickleballpassport.org)',
    '',
    '> The Pickleball Passport runs guided, nine-day pickleball trips in Thailand, and plans private group trips for clubs and coaches. A dedicated team in Bangkok and local Thai destination management partners run each trip. The public 2027 departures are in Bangkok with Chiang Mai, Hua Hin, or Koh Chang, and the January trip has an optional Phuket extension.',
    '',
    '## Trips',
    link('/trips', 'All upcoming trips'),
    link('/trips/calendar', '2027 departure calendar'),
    link('/trips/bangkok-chiang-mai', 'Bangkok + Chiang Mai trip overview'),
    ...departures.map(departureLine),
    ...(paymentLine(departures) ? [paymentLine(departures) as string] : []),
    '',
    '## Plan and book',
    link('/apply', 'Apply for a trip'),
    link('/reserve', 'Reserve a discovery call'),
    link('/faq', 'Frequently asked questions'),
    link('/refund-policy', 'Refund policy'),
    link('/trust-and-safety', 'Trust and safety'),
    link('/pickleball-club-retreats', 'Club and coach group trips'),
    '',
    '## Free guides and tools',
    link('/thailand-pickleball-playbook', 'Thailand Pickleball Playbook'),
    link('/thailand-pickleball-calculator', 'Thailand trip cost calculator'),
    link('/bangkok-pickleball-courts', 'Bangkok pickleball courts guide'),
    link('/best-time-to-visit-thailand-for-pickleball', 'Best time to visit Thailand for pickleball'),
    link('/blog', 'Blog'),
    '',
    '## About and contact',
    link('/', 'Home'),
    link('/about', 'About the team'),
    link('/partners', 'Partners'),
    link('/testimonials', 'Guest stories'),
    link('/contact', 'Contact'),
    link('/newsletter', 'Newsletter'),
    '- Co-founders: Jaron Shoptaugh and Ryan Magill',
    '- Email: hello@thepickleballpassport.org, ryan@thepickleballpassport.org',
    '- US phone: +1 (512) 564-8522',
    '- Thailand WhatsApp: +66 99-143-3298 (https://wa.me/66991433298)',
    '',
  ];
  return lines.join('\n');
}
