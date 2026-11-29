/**
 * Per-IP limit for the public trip helper.
 * Uses Upstash when UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set.
 * Otherwise a per-isolate memory cap still blocks bursts, plus a daily ceiling
 * so one instance cannot drain the free Gateway allowance.
 */

import {
  checkRateLimit,
  getRateLimitHeaders,
  isRateLimitConfigured,
  type RateLimitResult,
} from '@/lib/rate-limit';

const IP_LIMIT = 5;
const IP_WINDOW_MS = 10 * 60 * 1000;
const DAILY_MAX = 40;

const hitsByIp = new Map<string, number[]>();
let dailyKey = '';
let dailyCount = 0;

function utcDayKey(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

function nextUtcMidnight(now: number): number {
  const date = new Date(now);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1);
}

export function resetTripHelperMemoryLimitForTests(): void {
  hitsByIp.clear();
  dailyKey = '';
  dailyCount = 0;
}

export function consumeTripHelperMemoryLimit(ip: string, now = Date.now()): RateLimitResult {
  const day = utcDayKey(now);
  if (day !== dailyKey) {
    dailyKey = day;
    dailyCount = 0;
  }

  const windowStart = now - IP_WINDOW_MS;
  const recent = (hitsByIp.get(ip) ?? []).filter((stamp) => stamp > windowStart);
  const ipBlocked = recent.length >= IP_LIMIT;
  const dailyBlocked = dailyCount >= DAILY_MAX;

  if (ipBlocked || dailyBlocked) {
    const reset = ipBlocked ? (recent[0] ?? now) + IP_WINDOW_MS : nextUtcMidnight(now);
    return {
      success: false,
      limit: IP_LIMIT,
      remaining: 0,
      reset,
    };
  }

  recent.push(now);
  hitsByIp.set(ip, recent);
  dailyCount += 1;
  return {
    success: true,
    limit: IP_LIMIT,
    remaining: IP_LIMIT - recent.length,
    reset: recent[0] + IP_WINDOW_MS,
  };
}

export async function limitTripHelper(ip: string): Promise<RateLimitResult> {
  if (isRateLimitConfigured()) {
    const distributed = await checkRateLimit('tripHelper', ip);
    if (distributed) return distributed;
  }
  return consumeTripHelperMemoryLimit(ip);
}

export function tripHelperRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return getRateLimitHeaders(result);
}
