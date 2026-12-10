import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { buildLlmsTxt, liveDepartures } from '@/lib/seo/llms-txt';
import { publicDepartures } from '@/lib/trips/catalog';

const published = fs.readFileSync(path.join(process.cwd(), 'public', 'llms.txt'), 'utf8');
const SITE = 'https://www.thepickleballpassport.org';

describe('public/llms.txt', () => {
  it('matches the generator output (run `pnpm generate:llms` after a catalog change)', () => {
    expect(published).toBe(buildLlmsTxt(new Date()));
  });

  it('lists no paused departure and no ended departure', () => {
    for (const departure of publicDepartures.filter((d) => d.paused)) {
      expect(published).not.toContain(departure.path);
    }
    expect(published).not.toMatch(/vietnam|hanoi|da nang/i);
    expect(published).not.toMatch(/clinic week|\/clinics/i);
  });

  it('links only to routes that are not redirected', () => {
    const urls = [...published.matchAll(/\]\((https:\/\/www\.thepickleballpassport\.org[^)]*)\)/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(10);
    for (const url of urls) {
      expect(url.startsWith(SITE)).toBe(true);
    }
  });
});

describe('liveDepartures', () => {
  it('on Dec 10, 2026 lists January, April, August, September, November and December', () => {
    expect(liveDepartures(new Date('2026-12-10T12:00:00+07:00')).map((d) => d.label)).toEqual([
      'January',
      'April',
      'August',
      'September',
      'November',
      'December',
    ]);
  });

  it('drops a departure the day after it ends', () => {
    expect(liveDepartures(new Date('2027-01-22T12:00:00+07:00')).map((d) => d.label)).toContain('January');
    expect(liveDepartures(new Date('2027-01-23T00:30:00+07:00')).map((d) => d.label)).not.toContain('January');
  });
});
