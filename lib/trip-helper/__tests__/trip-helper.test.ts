import { describe, expect, it, vi } from 'vitest';
import {
  answerTripQuestion,
  classifyGatewayError,
  TRIP_HELPER_INSTRUCTIONS,
  type TripHelperGenerateArgs,
} from '@/lib/trip-helper/gateway';
import { resolveFreeTierModel } from '@/lib/trip-helper/models';
import {
  TRIP_HELPER_BUSY_ANSWER,
  TRIP_HELPER_CARD_BODY,
  TRIP_HELPER_CARD_TITLE,
  TRIP_HELPER_COMPACT_LABEL,
  TRIP_HELPER_FACTS,
  TRIP_HELPER_PAUSED_ANSWER,
  TRIP_HELPER_PLACEHOLDER,
  TRIP_HELPER_STATIC_ANSWER,
  TRIP_HELPER_UNAVAILABLE_ANSWER,
} from '@/lib/trip-helper/public-copy';
import { getRateLimitHeaders, type RateLimitResult } from '@/lib/rate-limit';
import { consumeTripHelperMemoryLimit, resetTripHelperMemoryLimitForTests } from '@/lib/trip-helper/limit';

const GOOD_ANSWER =
  'January 14 to 22, 2027 is $5,500 per person, paid in full at booking. Talk with the team at /reserve.';

function failingGenerate(statusCode: number, message: string) {
  return vi.fn(async (args: TripHelperGenerateArgs) => {
    const error = new Error(message) as Error & { statusCode: number };
    error.statusCode = statusCode;
    void args;
    throw error;
  });
}

describe('free-tier model gate', () => {
  it('uses the pinned free model when no override is set', () => {
    expect(resolveFreeTierModel(undefined)).toEqual({ ok: true, id: 'reflection/beam-free' });
    expect(resolveFreeTierModel('  ')).toEqual({ ok: true, id: 'reflection/beam-free' });
  });

  it('accepts only confirmed free-tier ids', () => {
    expect(resolveFreeTierModel('nvidia/nemotron-3.5-lightning-free')).toEqual({
      ok: true,
      id: 'nvidia/nemotron-3.5-lightning-free',
    });
    expect(resolveFreeTierModel('openai/gpt-6-astra').ok).toBe(false);
    expect(resolveFreeTierModel('reflection/beam').ok).toBe(false);
    expect(resolveFreeTierModel('reflection/beam-free-paid').ok).toBe(false);
  });
});

describe('gateway billing and price guard', () => {
  it('maps 402 to the paused fallback and does not retry or switch models', async () => {
    const generate = failingGenerate(402, 'Insufficient credits for this request');
    const result = await answerTripQuestion({
      question: 'What does the January trip cost?',
      model: 'reflection/beam-free',
      generate,
      wait: async () => {},
    });

    expect(generate).toHaveBeenCalledTimes(1);
    expect(generate.mock.calls[0][0].model).toBe('reflection/beam-free');
    expect(generate.mock.calls[0][0].maxRetries).toBe(0);
    expect(Object.keys(generate.mock.calls[0][0])).not.toContain('providerOptions');
    expect(result.source).toBe('fallback');
    expect(result.cta).toEqual({ href: '/reserve', label: 'Talk to our team' });
    expect(result.answer).toContain('paused until the free monthly allowance resets');
    expect(result.answer).toContain('$5,500');
    expect(result.answer).toContain('$7,000');
    expect(result.answer).not.toContain('4,200');
  });

  it('maps 403 to the same paused fallback without a second call', async () => {
    const generate = failingGenerate(403, 'This model is not available on the free tier');
    const result = await answerTripQuestion({
      question: 'How much is February?',
      model: 'nvidia/nemotron-3.5-lightning-free',
      generate,
      wait: vi.fn(async () => {}),
    });

    expect(generate).toHaveBeenCalledTimes(1);
    expect(generate.mock.calls[0][0].model).toBe('nvidia/nemotron-3.5-lightning-free');
    expect(result.source).toBe('fallback');
    expect(result.answer).toContain('free monthly allowance resets');
    expect(result.answer).not.toMatch(/[\u2013\u2014]/);
  });

  it('retries a 429 once, then returns the busy fallback', async () => {
    const wait = vi.fn(async () => {});
    const generate = failingGenerate(429, 'Rate limit exceeded');
    const result = await answerTripQuestion({
      question: 'What does the January trip cost?',
      model: 'reflection/beam-free',
      generate,
      wait,
    });

    expect(wait).toHaveBeenCalledTimes(1);
    expect(generate).toHaveBeenCalledTimes(2);
    expect(generate.mock.calls.map((call) => call[0].model)).toEqual([
      'reflection/beam-free',
      'reflection/beam-free',
    ]);
    expect(result.source).toBe('fallback');
    expect(result.answer).toContain('temporarily busy');
    expect(result.answer).not.toContain('paused');
  });

  it('does not retry an error that mentions quota', async () => {
    const generate = failingGenerate(429, 'quota exceeded for this team');
    const result = await answerTripQuestion({
      question: 'What does the January trip cost?',
      model: 'reflection/beam-free',
      generate,
      wait: async () => {},
    });

    expect(classifyGatewayError(Object.assign(new Error('quota exceeded'), { statusCode: 429 }))).toBe(
      'billing'
    );
    expect(generate).toHaveBeenCalledTimes(1);
    expect(result.answer).toContain('paused until the free monthly allowance resets');
  });

  it('discards a made-up price and returns the published figures', async () => {
    const generate = vi.fn(async () => ({
      text: 'The January trip is only $4,200 if you ask nicely.',
    }));
    const result = await answerTripQuestion({
      question: 'Can I get a cheaper January price?',
      model: 'reflection/beam-free',
      generate,
      wait: async () => {},
    });

    expect(result.source).toBe('fallback');
    expect(result.answer).toContain('$5,500');
    expect(result.answer).toContain('$7,000');
    expect(result.answer).not.toContain('4,200');
    expect(result.answer).not.toContain('$4,200');
  });

  it('keeps an answer that quotes the published January price', async () => {
    const generate = vi.fn(async () => ({ text: GOOD_ANSWER }));
    const result = await answerTripQuestion({
      question: 'What does the January trip cost?',
      model: 'reflection/beam-free',
      generate,
      wait: async () => {},
    });

    expect(result.source).toBe('ai');
    expect(result.answer).toContain('$5,500');
    expect(result.answer).toContain('paid in full');
    expect(result.cta.href).toBe('/reserve');
  });

  it('strips em dashes and rejects Pickleball Getaways', async () => {
    const dashed = await answerTripQuestion({
      question: 'January price?',
      model: 'reflection/beam-free',
      generate: async () => ({
        text: 'January 14 to 22, 2027 is $5,500 per person, paid in full \u2014 see /reserve.',
      }),
      wait: async () => {},
    });
    expect(dashed.source).toBe('ai');
    expect(dashed.answer).not.toMatch(/[\u2013\u2014]/);
    expect(dashed.answer).toContain('$5,500');

    const banned = await answerTripQuestion({
      question: 'Who runs this?',
      model: 'reflection/beam-free',
      generate: async () => ({ text: 'This is a Pickleball Getaways trip for $5,500. /reserve' }),
      wait: async () => {},
    });
    expect(banned.source).toBe('fallback');
    expect(banned.answer.toLowerCase()).not.toContain('pickleball getaways');
  });
});

describe('visitor copy', () => {
  it('keeps published prices and bans dashes and restricted phrases', () => {
    const visible = [
      TRIP_HELPER_FACTS,
      TRIP_HELPER_PAUSED_ANSWER,
      TRIP_HELPER_BUSY_ANSWER,
      TRIP_HELPER_UNAVAILABLE_ANSWER,
      TRIP_HELPER_STATIC_ANSWER,
      TRIP_HELPER_CARD_TITLE,
      TRIP_HELPER_CARD_BODY,
      TRIP_HELPER_COMPACT_LABEL,
      TRIP_HELPER_PLACEHOLDER,
    ];

    for (const text of [...visible, TRIP_HELPER_INSTRUCTIONS]) {
      expect(text).not.toMatch(/[\u2013\u2014]/);
    }
    for (const text of visible) {
      expect(text.toLowerCase()).not.toContain('pickleball getaways');
      expect(text.toLowerCase()).not.toContain('licensed travel');
      expect(text.toLowerCase()).not.toContain('licensed dmc');
    }

    expect(TRIP_HELPER_INSTRUCTIONS).toContain('$5,500');
    expect(TRIP_HELPER_INSTRUCTIONS).toContain('paid in full');
    expect(TRIP_HELPER_INSTRUCTIONS).toContain('$7,000');
    expect(TRIP_HELPER_INSTRUCTIONS).toContain('33 THB = $1 USD');
    expect(TRIP_HELPER_INSTRUCTIONS).toContain('All levels welcome');
    expect(TRIP_HELPER_INSTRUCTIONS).toContain('Bluport in Hua Hin is outdoor');
    expect(TRIP_HELPER_INSTRUCTIONS).toContain('Featured Bangkok Coaching and Venue Partners');
    expect(TRIP_HELPER_INSTRUCTIONS).toContain('10 to 12 hours');
    expect(TRIP_HELPER_INSTRUCTIONS).toContain('$1,200');
    expect(TRIP_HELPER_INSTRUCTIONS).toContain('$5,250');
    expect(TRIP_HELPER_INSTRUCTIONS).toContain('Jaron Shoptaugh');
    expect(TRIP_HELPER_INSTRUCTIONS).toContain('Ryan Magill');
    for (const date of [
      'January 14 to 22, 2027',
      'February 18 to 26, 2027',
      'March 18 to 26, 2027',
      'April 12 to 20, 2027',
      'April 24 to May 2, 2027',
      'August 19 to 27, 2027',
      'September 16 to 24, 2027',
      'November 5 to 13, 2027',
      'December 9 to 17, 2027',
    ]) {
      expect(TRIP_HELPER_INSTRUCTIONS).toContain(date);
      expect(TRIP_HELPER_FACTS).toContain(date);
    }
    expect(TRIP_HELPER_FACTS).toContain('All levels welcome');
    expect(TRIP_HELPER_FACTS).toContain('groups of 12 or more');
    expect(TRIP_HELPER_FACTS).not.toContain('May 6');
    expect(TRIP_HELPER_INSTRUCTIONS).toContain('Do not offer a May 2027 public departure');
    expect(TRIP_HELPER_FACTS.toLowerCase()).not.toContain('pickleball getaways');
  });
});

describe('2027 adventure and price screening', () => {
  it('does not keep a March Vietnam sales answer', async () => {
    const result = await answerTripQuestion({
      question: 'What are the main adventures on the March trip?',
      model: 'reflection/beam-free',
      generate: async () => ({
        text: 'March 18 to 26, 2027 in Vietnam alternates pickleball with Hanoi, a Hoi An day trip, and Da Nang. There is no Ha Long overnight. The trip is $7,000 per person, with a $1,750 deposit and a $1,200 private room.',
      }),
      wait: async () => {},
    });
    expect(result.source).toBe('fallback');
    expect(result.answer.toLowerCase()).not.toContain('hoi an');
    expect(result.answer).toContain('not on the public calendar');
  });

  it('rejects a March Phuket sales pitch and a made-up Dubai price', async () => {
    const phuket = await answerTripQuestion({
      question: 'Is March still Phuket?',
      model: 'reflection/beam-free',
      generate: async () => ({ text: 'Book the March Phuket trip for $7,000. /reserve' }),
      wait: async () => {},
    });
    expect(phuket.source).toBe('fallback');
    expect(phuket.answer.toLowerCase()).not.toContain('book the march phuket');

    const dubai = await answerTripQuestion({
      question: 'How much is Dubai?',
      model: 'reflection/beam-free',
      generate: async () => ({ text: 'Dubai is $7,000 per person. /reserve' }),
      wait: async () => {},
    });
    expect(dubai.source).toBe('fallback');
    expect(dubai.answer.toLowerCase()).toContain('no price');
  });

  it('rejects a May 6 public-trip pitch', async () => {
    const result = await answerTripQuestion({
      question: 'Is the May 6 trip still on?',
      model: 'reflection/beam-free',
      generate: async () => ({
        text: 'May 6 to 14, 2027 in Koh Chang is $7,000 per person. /reserve',
      }),
      wait: async () => {},
    });
    expect(result.source).toBe('fallback');
    expect(result.answer).not.toContain('May 6 to 14');
  });
});

describe('trip helper rate limit headers', () => {
  it('builds X-RateLimit and Retry-After from the limiter result', () => {
    const now = Date.now();
    const result: RateLimitResult = {
      success: false,
      limit: 5,
      remaining: 0,
      reset: now + 12500,
    };
    const headers = getRateLimitHeaders(result);
    expect(headers['X-RateLimit-Limit']).toBe('5');
    expect(headers['X-RateLimit-Remaining']).toBe('0');
    expect(headers['X-RateLimit-Reset']).toBe(headers['Retry-After']);
    expect(Number(headers['Retry-After'])).toBeGreaterThan(0);
  });

  it('blocks the sixth request from the same IP in memory', () => {
    resetTripHelperMemoryLimitForTests();
    const now = Date.parse('2026-11-28T12:00:00.000Z');
    for (let i = 0; i < 5; i += 1) {
      expect(consumeTripHelperMemoryLimit('203.0.113.10', now + i).success).toBe(true);
    }
    const blocked = consumeTripHelperMemoryLimit('203.0.113.10', now + 6);
    expect(blocked.success).toBe(false);
    expect(blocked.limit).toBe(5);
    expect(blocked.remaining).toBe(0);
    expect(getRateLimitHeaders(blocked)['X-RateLimit-Limit']).toBe('5');
  });
});
