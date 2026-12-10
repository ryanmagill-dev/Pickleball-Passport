/**
 * Post-filter for model text. A wrong price or a banned phrase is discarded.
 * Em dashes and en dashes are rewritten to " - " before the check.
 */

const ALLOWED_DOLLARS = new Set([1, 450, 900, 1200, 1750, 2088, 5250, 5500, 7000]);
const ALLOWED_YEARS = new Set([2025, 2026, 2027, 2028]);

const BANNED_PHRASES = [
  /pickleball getaways/i,
  /licensed travel operator/i,
  /licensed travel advisor/i,
  /licensed dmc/i,
];

const DOLLAR_AMOUNT = /\$\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?/g;
const GROUPED_NUMBER = /\b(\d{1,3}(?:,\d{3})+)\b/g;
const LONG_NUMBER = /\b(\d{4,5})\b/g;

export function normalizeTripHelperDashes(text: string): string {
  return text.replace(/[\u2012\u2013\u2014\u2015]/g, ' - ');
}

function hasBannedPhrase(text: string): boolean {
  return BANNED_PHRASES.some((pattern) => pattern.test(text));
}

function hasDisallowedPrice(text: string): boolean {
  for (const match of text.matchAll(DOLLAR_AMOUNT)) {
    const cents = match[2];
    if (cents && cents !== '00') return true;
    const whole = Number(match[1].replace(/,/g, ''));
    if (!ALLOWED_DOLLARS.has(whole)) return true;
  }

  for (const match of text.matchAll(GROUPED_NUMBER)) {
    const whole = Number(match[1].replace(/,/g, ''));
    if (!ALLOWED_DOLLARS.has(whole) && !ALLOWED_YEARS.has(whole)) return true;
  }

  for (const match of text.matchAll(LONG_NUMBER)) {
    const whole = Number(match[1]);
    if (!ALLOWED_DOLLARS.has(whole) && !ALLOWED_YEARS.has(whole)) return true;
  }

  return false;
}

function offersPausedSpringTrip(text: string): boolean {
  const lower = text.toLowerCase();
  const namesPaused = /february 18|feb 18|march 18|april 12/.test(lower);
  if (!namesPaused) return false;
  const sells = /\$|deposit|book|for sale|holds (your|the) place/.test(lower);
  const declines = /not on the public|not for sale|paused|do not offer|private group/.test(lower);
  return sells && !declines;
}

function misstatesKnownTrip(text: string): boolean {
  const lower = text.toLowerCase();
  if (offersPausedSpringTrip(text)) return true;
  if (/may 6/.test(lower) && !/not on the public|not for sale|paused|do not offer|no longer|no public/.test(lower)) {
    return true;
  }
  const mentionsJanuary = /january|jan 14/.test(lower);
  const mentionsFebruary = /february|feb 18/.test(lower);
  const has5500 = /5,?500/.test(text);
  const has7000 = /7,?000/.test(text);

  if (mentionsJanuary && has7000 && !has5500) return true;
  if (mentionsFebruary && !mentionsJanuary && has5500 && !has7000) return true;
  if (mentionsJanuary && /deposit/.test(lower) && !/paid in full/.test(lower) && !mentionsFebruary) {
    return true;
  }

  const offersClinicWeek =
    /clinic week/.test(lower) &&
    /\b(book|for sale|available now|\$)\b/.test(lower) &&
    !/(ended|not for sale|no longer|not available|is over|has ended)/.test(lower);
  if (offersClinicWeek) return true;

  const mentionsNewFlagship =
    /vietnam|hanoi|da nang|koh chang|march 18|april 12|april 24|august 19|september 16|november 5|december 9/.test(
      lower
    );
  if (mentionsNewFlagship && has5500 && !has7000) return true;
  if (/\bphilippines\b/.test(lower) && /\$\s*\d/.test(text)) return true;
  if (/\bdubai\b/.test(lower) && /\$\s*\d/.test(text) && !/no price|coming soon|waitlist/.test(lower)) {
    return true;
  }
  if (
    /phuket/.test(lower) &&
    /march/.test(lower) &&
    !/extension|not|no longer/.test(lower)
  ) {
    return true;
  }
  if (/songkran/.test(lower) && /pattaya/.test(lower) && !/not|no longer|replaced/.test(lower)) return true;
  if (
    /(4-day|four-day|four day|sriracha)/.test(lower) &&
    /(book|for sale|available|\$)/.test(lower) &&
    !/(not on|not for sale|do not|not public|are not|is not)/.test(lower)
  ) {
    return true;
  }

  return false;
}

export type ScreenedAnswer =
  | { ok: true; text: string }
  | { ok: false; reason: 'empty' | 'price' | 'banned' | 'misstatement' };

export function screenTripAnswer(raw: string): ScreenedAnswer {
  const normalized = normalizeTripHelperDashes(raw).replace(/\s+/g, ' ').trim();
  if (!normalized) return { ok: false, reason: 'empty' };
  if (hasBannedPhrase(normalized)) return { ok: false, reason: 'banned' };
  if (hasDisallowedPrice(normalized)) return { ok: false, reason: 'price' };
  if (misstatesKnownTrip(normalized)) return { ok: false, reason: 'misstatement' };

  const withCta = /\/reserve\b/i.test(normalized)
    ? normalized
    : `${normalized} Talk with the team at /reserve.`;

  return { ok: true, text: withCta };
}
