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
  reservePathForTrip,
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
      'chiang-mai-may-6-2027',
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

  it('shows Dubai as coming soon and Philippines as private, inside the destination catalog', () => {
    const dubai = catalogDestinations.find((destination) => destination.id === 'dubai');
    const philippines = catalogDestinations.find((destination) => destination.id === 'philippines');
    expect(dubai?.status).toBe('coming-soon');
    expect(dubai?.priceLabel).toBeNull();
    expect(dubai?.href).toBe('/notify');
    expect(philippines?.statusLabel).toBe('Private / By Request');
    expect(philippines?.priceLabel).toBeNull();
    expect(philippines?.href).toBe('/reserve?trip=philippines');
    expect(catalogDestinations.flatMap((destination) => destination.departures)).toHaveLength(9);
  });
});

describe('2027 FastPayDirect config', () => {
  it('preserves the live January and February URLs and leaves 28 slots empty', () => {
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

    const newSlugs = publicDepartures.slice(2).map((departure) => departure.slug);
    let empty = 0;
    for (const slug of newSlugs) {
      const links = DEPARTURE_PAYMENT_LINKS[slug];
      for (const key of ['full', 'deposit', 'balance', 'privateRoom'] as const) {
        expect(links[key]).toBeNull();
        empty += 1;
      }
      expect(primaryCheckout(slug)).toEqual({
        href: reservePathForTrip(slug),
        external: false,
      });
    }
    expect(empty).toBe(28);
  });

  it('redirects the stale March and April interest URLs', () => {
    const config = fs.readFileSync(path.join(process.cwd(), 'next.config.ts'), 'utf8');
    expect(config).toContain("source: '/trips/bangkok-phuket/march-18-2027'");
    expect(config).toContain("destination: '/trips/vietnam/march-18-2027'");
    expect(config).toContain("source: '/trips/bangkok-pattaya/songkran-april-2027'");
    expect(config).toContain("destination: '/trips/bangkok-koh-chang/april-12-2027'");
  });
});
