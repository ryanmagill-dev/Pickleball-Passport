import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const generateText = vi.hoisted(() =>
  vi.fn(async () => ({
    text: 'January 14 to 22, 2027 is $5,500 per person, paid in full at booking. See /reserve.',
  }))
);

vi.mock('ai', () => ({
  generateText,
}));

import { POST } from '@/app/api/trip-helper/route';
import { resetTripHelperMemoryLimitForTests } from '@/lib/trip-helper/limit';

function postQuestion(ip: string, question = 'What does the January trip cost?') {
  return new NextRequest('http://localhost:3000/api/trip-helper', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': ip,
    },
    body: JSON.stringify({
      question,
      pagePath: '/thailand-pickleball-calculator',
    }),
  });
}

describe('POST /api/trip-helper', () => {
  beforeEach(() => {
    generateText.mockClear();
    resetTripHelperMemoryLimitForTests();
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '');
    vi.stubEnv('TRIP_HELPER_ENABLED', 'true');
    vi.stubEnv('AI_GATEWAY_MODEL', '');
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('returns 429 with rate limit headers after 5 requests from one IP', async () => {
    for (let i = 0; i < 5; i += 1) {
      const allowed = await POST(postQuestion('198.51.100.20'));
      expect(allowed.status).toBe(200);
    }

    const blocked = await POST(postQuestion('198.51.100.20'));
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get('X-RateLimit-Limit')).toBe('5');
    expect(blocked.headers.get('X-RateLimit-Remaining')).toBe('0');
    expect(blocked.headers.get('Retry-After')).toBe(blocked.headers.get('X-RateLimit-Reset'));
    expect(Number(blocked.headers.get('Retry-After'))).toBeGreaterThan(0);

    const body = await blocked.json();
    expect(body.source).toBe('fallback');
    expect(body.cta.href).toBe('/reserve');
    expect(body.answer).toContain('temporarily busy');
    expect(generateText).toHaveBeenCalledTimes(5);
  });

  it('refuses a non-free model id and does not call the gateway', async () => {
    vi.stubEnv('AI_GATEWAY_MODEL', 'openai/gpt-6-astra');
    const response = await POST(postQuestion('198.51.100.21'));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.source).toBe('fallback');
    expect(body.answer).toContain('$5,500');
    expect(body.answer).not.toContain('paused');
    expect(generateText).not.toHaveBeenCalled();
  });

  it('stays on the static fallback when the feature flag is off', async () => {
    vi.stubEnv('TRIP_HELPER_ENABLED', '');
    const response = await POST(postQuestion('198.51.100.22'));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.source).toBe('fallback');
    expect(body.cta).toEqual({ href: '/reserve', label: 'Talk to our team' });
    expect(generateText).not.toHaveBeenCalled();
  });
});
