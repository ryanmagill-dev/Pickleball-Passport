/**
 * FastPayDirect checkout URLs for every 2027 departure.
 *
 * GHL location: DVpfoBqw6vvZcObkIsdz (Dubai Stripe).
 * The 14 new products and 28 prices already exist in that location.
 * Paste the 28 FastPayDirect URLs into the null slots below, one edit.
 * Until a URL is set, Reserve goes to /reserve?trip=<slug>.
 *
 * Do not change the January or February URL strings. Those checkouts are live.
 */

export type FastPayLinks = {
  full: string | null;
  deposit: string | null;
  balance: string | null;
  privateRoom: string | null;
  /** January only. Live Phuket extension checkout, not a private-room link. */
  phuketExtension?: string | null;
};

export const JANUARY_FULL_LINK =
  'https://link.fastpaydirect.com/payment-link/6aa938089f7ff2c808a75ad4';
export const JANUARY_PHUKET_EXTENSION_LINK =
  'https://link.fastpaydirect.com/payment-link/6aa94055ceb12d9fc1a8cfa9';

export const FEBRUARY_DEPOSIT_LINK =
  'https://link.fastpaydirect.com/payment-link/6aed807ae72ac5e6bc5e8144';
export const FEBRUARY_FULL_LINK =
  'https://link.fastpaydirect.com/payment-link/6aed7fe318be8d04a49bdae4';
export const FEBRUARY_PRIVATE_ROOM_LINK =
  'https://link.fastpaydirect.com/payment-link/6aed80dee72ac5e6bc5e8146';

export const DEPARTURE_PAYMENT_LINKS = {
  // Live. Paid in full only. No public deposit, balance, or private-room link.
  'jan-14-2027': {
    full: JANUARY_FULL_LINK,
    deposit: null,
    balance: null,
    privateRoom: null,
    phuketExtension: JANUARY_PHUKET_EXTENSION_LINK,
  },
  // Live. No separate public balance link today.
  'feb-18-2027': {
    full: FEBRUARY_FULL_LINK,
    deposit: FEBRUARY_DEPOSIT_LINK,
    balance: null,
    privateRoom: FEBRUARY_PRIVATE_ROOM_LINK,
  },

  // Mar 18 to 26, Vietnam (Hanoi + Da Nang)
  // trip product 6b0bd989bfe34754178207c2
  // full 6b0bd9b66df0c1d4269deb23
  // deposit 6b0bd9b810ff7e533daf9431
  // balance 6b0bd9b96df0c1d4269debbb
  // private room product 6b0bd98a5a049c4a03055f17
  // private room price 6b0bd9bbb6793528b23e0833
  'vietnam-mar-18-2027': {
    full: null,
    deposit: null,
    balance: null,
    privateRoom: null,
  },

  // Apr 12 to 20, Bangkok + Koh Chang
  // trip product 6b0bd98d5a049c4a0305600d
  // full 6b0bd9bc5a049c4a03057064
  // deposit 6b0bd9bebb1defbf46465552
  // balance 6b0bd9c0bb1defbf464655d4
  // private room product 6b0bd9906df0c1d4269ddda5
  // private room price 6b0bd9c1b6793528b23e09be
  'koh-chang-apr-12-2027': {
    full: null,
    deposit: null,
    balance: null,
    privateRoom: null,
  },

  // May 6 to 14, Bangkok + Chiang Mai
  // trip product 6b0bd991bfe3475417820b9d
  // full 6b0bd9c3bb1defbf4646569c
  // deposit 6b0bd9c4b6793528b23e0ae4
  // balance 6b0bd9c65a049c4a0305733c
  // private room product 6b0bd9936df0c1d4269dde85
  // private room price 6b0bd9c810ff7e533daf98bd
  'chiang-mai-may-6-2027': {
    full: null,
    deposit: null,
    balance: null,
    privateRoom: null,
  },

  // Aug 19 to 27, Bangkok + Hua Hin
  // trip product 6b0bd996b6793528b23dfae2
  // full 6b0bd9ca5a049c4a03057460
  // deposit 6b0bd9cc6df0c1d4269df0fe
  // balance 6b0bd9ccbfe34754178220de
  // private room product 6b0bd99910ff7e533daf88ba
  // private room price 6b0bd9cebfe3475417822163
  'hua-hin-aug-19-2027': {
    full: null,
    deposit: null,
    balance: null,
    privateRoom: null,
  },

  // Sep 16 to 24, Bangkok + Chiang Mai
  // trip product 6b0bd99ab6793528b23dfd36
  // full 6b0bd9d010ff7e533daf9b5d
  // deposit 6b0bd9d1bfe347541782228b
  // balance 6b0bd9d26df0c1d4269df2a0
  // private room product 6b0bd99cb6793528b23dfdb0
  // private room price 6b0bd9d410ff7e533daf9cae
  'chiang-mai-sep-16-2027': {
    full: null,
    deposit: null,
    balance: null,
    privateRoom: null,
  },

  // Nov 5 to 13, Bangkok + Koh Chang
  // trip product 6b0bd99ebb1defbf464649c4
  // full 6b0bd9d5bb1defbf46465c37
  // deposit 6b0bd9d8b6793528b23e105a
  // balance 6b0bd9da6df0c1d4269df48e
  // private room product 6b0bd9a1b6793528b23dfe9b
  // private room price 6b0bd9db6df0c1d4269df4db
  'koh-chang-nov-5-2027': {
    full: null,
    deposit: null,
    balance: null,
    privateRoom: null,
  },

  // Dec 9 to 17, Bangkok + Koh Chang
  // trip product 6b0bd9a36df0c1d4269de489
  // full 6b0bd9dcbb1defbf46465dd6
  // deposit 6b0bd9de6df0c1d4269df58e
  // balance 6b0bd9e0b6793528b23e12ec
  // private room product 6b0bd9a5bfe3475417821248
  // private room price 6b0bd9e110ff7e533daf9fd0
  'koh-chang-dec-9-2027': {
    full: null,
    deposit: null,
    balance: null,
    privateRoom: null,
  },
} as const satisfies Record<string, FastPayLinks>;

export type DepartureSlug = keyof typeof DEPARTURE_PAYMENT_LINKS;

export function reservePathForTrip(slug: string): string {
  return `/reserve?trip=${encodeURIComponent(slug)}`;
}

export type CheckoutTarget = {
  href: string;
  external: boolean;
};

/** A missing FastPayDirect URL never becomes a broken href. */
export function checkoutTarget(url: string | null, slug: string): CheckoutTarget {
  if (url) return { href: url, external: true };
  return { href: reservePathForTrip(slug), external: false };
}

export function primaryCheckout(slug: DepartureSlug): CheckoutTarget {
  const links = DEPARTURE_PAYMENT_LINKS[slug];
  if (links.deposit) return { href: links.deposit, external: true };
  if (links.full) return { href: links.full, external: true };
  return { href: reservePathForTrip(slug), external: false };
}
