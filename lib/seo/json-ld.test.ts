import { describe, expect, it } from 'vitest';
import { faqCategories } from '@/lib/data/faqs';
import { buildFaqPageJsonLd } from '@/lib/seo/faq-json-ld';
import { buildTouristTripJsonLd, departureIsoDates } from '@/lib/seo/trip-json-ld';
import { listedDepartures, publicDepartures } from '@/lib/trips/catalog';
import { JANUARY_ITINERARY } from '@/lib/trips/january-itinerary';

describe('departureIsoDates', () => {
  it('reads every public departure date', () => {
    for (const departure of publicDepartures) {
      const { start, end } = departureIsoDates(departure.longDate);
      expect(start).toMatch(/^2027-\d{2}-\d{2}$/);
      const nights = (Date.parse(end) - Date.parse(start)) / 86_400_000;
      expect(nights).toBe(8);
    }
  });

  it('throws on a shape it does not know', () => {
    expect(() => departureIsoDates('Jan 14 to Feb 2, 2027')).toThrow();
  });
});

describe('buildTouristTripJsonLd', () => {
  it('matches the catalog price, dates and url for every listed departure', () => {
    const april = listedDepartures().find((departure) => departure.slug === 'koh-chang-apr-24-2027');
    expect(april?.route).toBe('Bangkok + Koh Chang');
    expect(departureIsoDates('April 24 to May 2, 2027')).toEqual({
      start: '2027-04-24',
      end: '2027-05-02',
    });
    expect(april && buildTouristTripJsonLd(april).name).toBe(
      'Bangkok + Koh Chang Pickleball Trip, April 24 to May 2, 2027',
    );
    for (const departure of publicDepartures.filter((item) => item.paused)) {
      expect(listedDepartures().some((item) => item.slug === departure.slug)).toBe(false);
    }
    for (const departure of listedDepartures()) {
      const ld = buildTouristTripJsonLd(departure);
      expect(ld['@type']).toContain('TouristTrip');
      expect(ld.offers.price).toBe(String(departure.priceUsd));
      expect(ld.offers.priceCurrency).toBe('USD');
      expect(ld.url).toBe(`https://www.thepickleballpassport.org${departure.path}`);
      expect(ld.startDate <= ld.endDate).toBe(true);
      expect(ld.itinerary.itemListElement.length).toBeGreaterThan(0);
      expect(ld.provider.name).toBe('The Pickleball Passport');
    }
  });

  it('marks availability as given and lists one itinerary item per day', () => {
    const january = publicDepartures.find((d) => d.slug === 'jan-14-2027')!;
    const ld = buildTouristTripJsonLd(january, { availability: 'SoldOut', days: JANUARY_ITINERARY });
    expect(ld.offers.availability).toBe('https://schema.org/SoldOut');
    expect(ld.itinerary.numberOfItems).toBe(9);
  });
});

describe('buildFaqPageJsonLd', () => {
  it('has one Question per FAQ and only the page text', () => {
    const ld = buildFaqPageJsonLd(faqCategories);
    const faqs = faqCategories.flatMap((category) => category.faqs);
    expect(ld.mainEntity).toHaveLength(faqs.length);
    ld.mainEntity.forEach((question, index) => {
      expect(question.name).toBe(faqs[index].question);
      expect(question.acceptedAnswer.text).toBe(faqs[index].answer.join(' '));
    });
    const where = faqs.find((faq) => faq.question === 'Where do you go?');
    expect(where?.answer.join(' ')).not.toMatch(/songkran/i);
    expect(ld.mainEntity.find((question) => question.name === 'Where do you go?')?.acceptedAnswer.text).not.toMatch(
      /songkran/i,
    );
  });
});
