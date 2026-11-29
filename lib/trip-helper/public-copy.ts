/**
 * Visitor-facing copy for the trip-cost helper.
 * Safe to import from client components. No secrets.
 * Do not use em dashes or en dashes in these strings.
 */

export const TRIP_HELPER_MAX_QUESTION_LENGTH = 500;

export const TRIP_CALCULATOR_PATH = '/thailand-pickleball-calculator';
export const JANUARY_TRIP_PATH = '/trips/bangkok-chiang-mai/january-14-2027';
export const FEBRUARY_TRIP_PATH = '/trips/bangkok-hua-hin/february-18-2027';

export const TRIP_HELPER_CTA = {
  href: '/reserve',
  label: 'Talk to our team',
} as const;

export const TRIP_HELPER_SAFE_HREFS = [
  TRIP_HELPER_CTA.href,
  TRIP_CALCULATOR_PATH,
  JANUARY_TRIP_PATH,
  FEBRUARY_TRIP_PATH,
] as const;

export const TRIP_HELPER_FACTS =
  'January 14 to 22, 2027 is $5,500 per person, paid in full at booking. February 18 to 26, 2027, and any other open trip, is $7,000 per person with a 25% deposit. All levels welcome. Where a baht figure is shown, 33 THB = $1 USD. The cost calculator at /thailand-pickleball-calculator still works.';

export const TRIP_HELPER_PAUSED_ANSWER = `The AI helper is paused until the free monthly allowance resets. ${TRIP_HELPER_FACTS}`;

export const TRIP_HELPER_BUSY_ANSWER = `The helper is temporarily busy. ${TRIP_HELPER_FACTS}`;

export const TRIP_HELPER_UNAVAILABLE_ANSWER = `The helper is unavailable right now. ${TRIP_HELPER_FACTS}`;

export const TRIP_HELPER_STATIC_ANSWER = TRIP_HELPER_FACTS;

export type TripHelperFallbackKind = 'paused' | 'busy' | 'unavailable' | 'static';

export function tripHelperFallbackAnswer(kind: TripHelperFallbackKind): string {
  switch (kind) {
    case 'paused':
      return TRIP_HELPER_PAUSED_ANSWER;
    case 'busy':
      return TRIP_HELPER_BUSY_ANSWER;
    case 'unavailable':
      return TRIP_HELPER_UNAVAILABLE_ANSWER;
    case 'static':
      return TRIP_HELPER_STATIC_ANSWER;
  }
}

export const TRIP_HELPER_CARD_TITLE = 'Ask what a trip costs';
export const TRIP_HELPER_CARD_BODY =
  'Official prices only. January 14 to 22, 2027 is $5,500, paid in full. Other open trips are $7,000 with a deposit. All levels welcome.';
export const TRIP_HELPER_COMPACT_LABEL = 'Ask what this trip costs';
export const TRIP_HELPER_PLACEHOLDER = 'What does the January trip cost?';
export const TRIP_HELPER_SUBMIT_LABEL = 'Ask';
export const TRIP_HELPER_CALCULATOR_NOTE = 'The calculator on this page stays available either way.';
export const TRIP_HELPER_TRIP_NOTE = 'The prices on this page stay in place.';
