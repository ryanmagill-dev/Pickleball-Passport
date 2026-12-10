import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { catalogDestinations, publicDepartures } from '@/lib/trips/catalog';
import {
  DEPARTURE_PAYMENT_LINKS,
  FEBRUARY_DEPOSIT_LINK,
  FEBRUARY_FULL_LINK,
  FEBRUARY_PRIVATE_ROOM_LINK,
  JANUARY_FULL_LINK,
  JANUARY_PHUKET_EXTENSION_LINK,
  primaryCheckout,
} from '@/lib/trips/payment-links';

const HOTEL_BRAND =
  /\b(anantara|four seasons|marriott|hilton|hyatt|shangri|kempinski|ritz|intercontinental|centara|sofitel|banyan|rosewood|peninsula|mandarin|sheraton|westin|movenpick|cape dara|avani)\b/i;

function stringsIn(value: unknown, found: string[] = []): string[] {
  if (typeof value === 'string') found.push(value);
  else if (Array.isArray(value)) value.forEach((item) => stringsIn(item, found));
  else if (value && typeof value === 'object') {
    Object.values(value).forEach((item) => stringsIn(item, found));
  }
  return found;
}

describe('2027 public catalog', () => {
  it('lists nine public departures in date order and keeps the short trips off the calendar', () => {
    expect(publicDepartures.map((departure) => departure.slug)).toEqual([
      'jan-14-2027',
      'feb-18-2027',
      'vietnam-mar-18-2027',
      'koh-chang-apr-12-2027',
      'koh-chang-apr-24-2027',
      'hua-hin-aug-19-2027',
      'chiang-mai-sep-16-2027',
      'koh-chang-nov-5-2027',
      'koh-chang-dec-9-2027',
    ]);

    const text = stringsIn({ publicDepartures, catalogDestinations }).join('\n').toLowerCase();
    expect(text).not.toContain('sriracha');
    expect(text).not.toContain('black bear');
    expect(text).not.toContain('4-day');
    expect(text).not.toContain('four-day');
    expect(text).not.toContain('pickleball getaways');
    expect(text).not.toMatch(/[\u2013\u2014]/);
    expect(text).not.toContain('licensed travel');
    expect(text).not.toContain('licensed dmc');
  });

  it('features January, February, March in Vietnam, and April on Koh Chang', () => {
    expect(publicDepartures.filter((departure) => departure.featured).map((departure) => departure.slug)).toEqual([
      'jan-14-2027',
      'feb-18-2027',
      'vietnam-mar-18-2027',
      'koh-chang-apr-12-2027',
    ]);
  });

  it('keeps January and February prices and does not lock Vietnam or Koh Chang hotels', () => {
    const january = publicDepartures[0];
    const february = publicDepartures[1];
    expect(january.priceUsd).toBe(5500);
    expect(january.paidInFull).toBe(true);
    expect(january.privateRoomUsd).toBe(1750);
    expect(february.priceUsd).toBe(7000);
    expect(february.depositUsd).toBe(1750);
    expect(february.privateRoomUsd).toBe(900);

    for (const departure of publicDepartures.slice(2)) {
      expect(departure.priceUsd).toBe(7000);
      expect(departure.depositUsd).toBe(1750);
      expect(departure.balanceUsd).toBe(5250);
      expect(departure.privateRoomUsd).toBe(1200);
    }

    const flexible = publicDepartures.filter((departure) =>
      departure.destinationId === 'vietnam' || departure.destinationId === 'koh-chang'
    );
    for (const departure of flexible) {
      const copy = stringsIn(departure).join('\n');
      expect(copy).not.toMatch(HOTEL_BRAND);
    }
    expect(stringsIn(publicDepartures.find((d) => d.slug === 'vietnam-mar-18-2027')).join('\n')).toContain(
      'Handpicked five-star resorts'
    );
    expect(stringsIn(publicDepartures.find((d) => d.destinationId === 'koh-chang')).join('\n')).toContain(
      'beachfront five-star resort'
    );
    expect(stringsIn(publicDepartures.find((d) => d.slug === 'hua-hin-aug-19-2027')).join('\n')).toContain(
      'Bluport in Hua Hin is outdoor'
    );
  });

  it('shows private destinations inside the catalog and keeps April 24 on Koh Chang', () => {
    const dubai = catalogDestinations.find((destination) => destination.id === 'dubai');
    const philippines = catalogDestinations.find((destination) => destination.id === 'philippines');
    const vietnam = catalogDestinations.find((destination) => destination.id === 'vietnam');
    const chiangMai = catalogDestinations.find((destination) => destination.id === 'chiang-mai');
    const april = publicDepartures.find((departure) => departure.slug === 'koh-chang-apr-24-2027');
    expect(dubai?.status).toBe('private');
    expect(dubai?.statusLabel).toBe('Private / By Request');
    expect(dubai?.priceLabel).toBeNull();
    expect(dubai?.href).toBe('/reserve?trip=dubai');
    expect(philippines?.statusLabel).toBe('Private / By Request');
    expect(philippines?.priceLabel).toBeNull();
    expect(philippines?.href).toBe('/reserve?trip=philippines');
    expect(vietnam?.status).toBe('private');
    expect(vietnam?.href).toBe('/reserve?trip=vietnam');
    expect(vietnam?.departures).toHaveLength(0);
    expect(catalogDestinations.find((destination) => destination.id === 'malaysia')).toBeUndefined();
    expect(chiangMai?.status).toBe('open');
    expect(chiangMai?.statusLabel).toBe('Open');
    expect(chiangMai?.href).toBe('/trips/bangkok-chiang-mai');
    expect(april?.path).toBe('/trips/bangkok-koh-chang/april-24-2027');
    expect(april?.destinationId).toBe('koh-chang');
    expect(april?.route).toBe('Bangkok + Koh Chang');
    expect(april?.longDate).toBe('April 24 to May 2, 2027');
    expect(april?.priceUsd).toBe(7000);
    expect(april?.depositUsd).toBe(1750);
    expect(april?.privateRoomUsd).toBe(1200);
    expect(catalogDestinations.flatMap((destination) => destination.departures)).toHaveLength(6);
    expect(catalogDestinations.find((destination) => destination.id === 'vietnam')?.departures).toHaveLength(0);
    expect(publicDepartures.filter((departure) => departure.paused).map((departure) => departure.slug)).toEqual([
      'feb-18-2027',
      'vietnam-mar-18-2027',
      'koh-chang-apr-12-2027',
    ]);
    expect(publicDepartures.find((departure) => departure.slug === 'koh-chang-apr-24-2027')?.paused).toBeFalsy();
    expect(publicDepartures.find((departure) => departure.slug === 'jan-14-2027')?.paused).toBeFalsy();
    expect(stringsIn(publicDepartures).join('\n')).not.toMatch(/May 6/);
  });
});

const LATER_FLAGSHIP_LINKS = {
  'vietnam-mar-18-2027': {
    full: 'https://link.fastpaydirect.com/payment-link/6b0c4671906a8b62055dab60',
    deposit: 'https://link.fastpaydirect.com/payment-link/6b0c46ba906a8b62055dab61',
    balance: 'https://link.fastpaydirect.com/payment-link/6b0c4747906a8b62055dab63',
    privateRoom: 'https://link.fastpaydirect.com/payment-link/6b0c4752906a8b62055dab64',
  },
  'koh-chang-apr-12-2027': {
    full: 'https://link.fastpaydirect.com/payment-link/6b0c47af21a48a3872d2a460',
    deposit: 'https://link.fastpaydirect.com/payment-link/6b0c47c021a48a3872d2a461',
    balance: 'https://link.fastpaydirect.com/payment-link/6b0c47cb906a8b62055dab66',
    privateRoom: 'https://link.fastpaydirect.com/payment-link/6b0c47de21a48a3872d2a463',
  },
  'koh-chang-apr-24-2027': {
    full: 'https://link.fastpaydirect.com/payment-link/6b0c47e821a48a3872d2a464',
    deposit: 'https://link.fastpaydirect.com/payment-link/6b0c47fc21a48a3872d2a465',
    balance: 'https://link.fastpaydirect.com/payment-link/6b0c4806906a8b62055dab68',
    privateRoom: 'https://link.fastpaydirect.com/payment-link/6b0c481821a48a3872d2a466',
  },
  'hua-hin-aug-19-2027': {
    full: 'https://link.fastpaydirect.com/payment-link/6b0c492721a48a3872d2a469',
    deposit: 'https://link.fastpaydirect.com/payment-link/6b0c49ac906a8b62055dab6b',
    balance: 'https://link.fastpaydirect.com/payment-link/6b0c49ba21a48a3872d2a46c',
    privateRoom: 'https://link.fastpaydirect.com/payment-link/6b0c49cb21a48a3872d2a46d',
  },
  'chiang-mai-sep-16-2027': {
    full: 'https://link.fastpaydirect.com/payment-link/6b0c49d321a48a3872d2a46e',
    deposit: 'https://link.fastpaydirect.com/payment-link/6b0c49e2906a8b62055dab6c',
    balance: 'https://link.fastpaydirect.com/payment-link/6b0c49ea906a8b62055dab6d',
    privateRoom: 'https://link.fastpaydirect.com/payment-link/6b0c49f2906a8b62055dab6e',
  },
  'koh-chang-nov-5-2027': {
    full: 'https://link.fastpaydirect.com/payment-link/6b0c4a0121a48a3872d2a46f',
    deposit: 'https://link.fastpaydirect.com/payment-link/6b0c4a09906a8b62055dab6f',
    balance: 'https://link.fastpaydirect.com/payment-link/6b0c4a1221a48a3872d2a470',
    privateRoom: 'https://link.fastpaydirect.com/payment-link/6b0c4a2a21a48a3872d2a471',
  },
  'koh-chang-dec-9-2027': {
    full: 'https://link.fastpaydirect.com/payment-link/6b0c4a3321a48a3872d2a472',
    deposit: 'https://link.fastpaydirect.com/payment-link/6b0c4a43906a8b62055dab70',
    balance: 'https://link.fastpaydirect.com/payment-link/6b0c4a4b21a48a3872d2a473',
    privateRoom: 'https://link.fastpaydirect.com/payment-link/6b0c4a5b21a48a3872d2a474',
  },
} as const;

describe('2027 FastPayDirect config', () => {
  it('preserves the live January and February URLs and wires the seven later departures', () => {
    expect(DEPARTURE_PAYMENT_LINKS['jan-14-2027']).toEqual({
      full: JANUARY_FULL_LINK,
      deposit: null,
      balance: null,
      privateRoom: null,
      phuketExtension: JANUARY_PHUKET_EXTENSION_LINK,
    });
    expect(JANUARY_FULL_LINK).toBe(
      'https://link.fastpaydirect.com/payment-link/6aa938089f7ff2c808a75ad4'
    );
    expect(JANUARY_PHUKET_EXTENSION_LINK).toBe(
      'https://link.fastpaydirect.com/payment-link/6aa94055ceb12d9fc1a8cfa9'
    );
    expect(DEPARTURE_PAYMENT_LINKS['feb-18-2027']).toEqual({
      full: FEBRUARY_FULL_LINK,
      deposit: FEBRUARY_DEPOSIT_LINK,
      balance: null,
      privateRoom: FEBRUARY_PRIVATE_ROOM_LINK,
    });
    expect(FEBRUARY_FULL_LINK).toBe(
      'https://link.fastpaydirect.com/payment-link/6aed7fe318be8d04a49bdae4'
    );
    expect(FEBRUARY_DEPOSIT_LINK).toBe(
      'https://link.fastpaydirect.com/payment-link/6aed807ae72ac5e6bc5e8144'
    );
    expect(FEBRUARY_PRIVATE_ROOM_LINK).toBe(
      'https://link.fastpaydirect.com/payment-link/6aed80dee72ac5e6bc5e8146'
    );
    expect(primaryCheckout('jan-14-2027')).toEqual({ href: JANUARY_FULL_LINK, external: true });
    expect(primaryCheckout('feb-18-2027')).toEqual({ href: FEBRUARY_DEPOSIT_LINK, external: true });

    const seen = new Set<string>([
      JANUARY_FULL_LINK,
      JANUARY_PHUKET_EXTENSION_LINK,
      FEBRUARY_FULL_LINK,
      FEBRUARY_DEPOSIT_LINK,
      FEBRUARY_PRIVATE_ROOM_LINK,
    ]);
    const newSlugs = publicDepartures.slice(2).map((departure) => departure.slug);
    const laterSlugs = Object.keys(LATER_FLAGSHIP_LINKS) as (keyof typeof LATER_FLAGSHIP_LINKS)[];
    expect(newSlugs).toEqual(laterSlugs);

    let wired = 0;
    for (const slug of laterSlugs) {
      const expected = LATER_FLAGSHIP_LINKS[slug];
      expect(DEPARTURE_PAYMENT_LINKS[slug]).toEqual(expected);
      for (const key of ['full', 'deposit', 'balance', 'privateRoom'] as const) {
        const url = expected[key];
        expect(url.startsWith('https://link.fastpaydirect.com/payment-link/')).toBe(true);
        expect(seen.has(url)).toBe(false);
        seen.add(url);
        wired += 1;
      }
      expect(primaryCheckout(slug)).toEqual({ href: expected.deposit, external: true });
    }
    expect(wired).toBe(28);
    expect(seen.size).toBe(33);
    expect('dubai' in DEPARTURE_PAYMENT_LINKS).toBe(false);
    expect('philippines' in DEPARTURE_PAYMENT_LINKS).toBe(false);

    const source = fs.readFileSync(path.join(process.cwd(), 'lib/trips/payment-links.ts'), 'utf8');
    expect(source).not.toMatch(/[\u2013\u2014]/);
  });

  it('redirects the stale March and April interest URLs', () => {
    const config = fs.readFileSync(path.join(process.cwd(), 'next.config.ts'), 'utf8');
    expect(config).toContain("source: '/trips/bangkok-phuket/march-18-2027'");
    expect(config).toContain("destination: '/trips/vietnam/march-18-2027'");
    expect(config).toContain("source: '/trips/bangkok-pattaya/songkran-april-2027'");
    expect(config).toContain("destination: '/trips/bangkok-koh-chang/april-12-2027'");
    expect(config).toContain("source: '/trips/bangkok-hua-hin/february-18-2027'");
    expect(config).toContain("source: '/trips/vietnam/march-18-2027'");
    expect(config).toContain("source: '/trips/bangkok-koh-chang/april-12-2027'");
    expect(config).toContain('statusCode: 302');

    const destinationFor = (source: string) => {
      const match = new RegExp(`source: '${source}',\\s*destination: '([^']+)'`).exec(config);
      return match?.[1];
    };
    expect(destinationFor('/trips/bangkok-koh-chang/april-12-2027')).toBe('/trips');
    expect(destinationFor('/trips/bangkok-koh-chang/may-6-2027')).toBe('/trips/bangkok-koh-chang/april-24-2027');
    expect(destinationFor('/trips/bangkok-chiang-mai/may-6-2027')).toBe('/trips/bangkok-koh-chang/april-24-2027');
  });
});
