/**
 * One short Gateway call on a free-tier model.
 * SDK retries are off. A 429 is retried once. Billing errors are not retried
 * and never switch to another model.
 */

import { generateText } from 'ai';
import {
  TRIP_HELPER_CTA,
  tripHelperFallbackAnswer,
  type TripHelperFallbackKind,
} from '@/lib/trip-helper/public-copy';
import { screenTripAnswer } from '@/lib/trip-helper/screen';
import { tripHelperInstructions } from '@/lib/trips/facts';

export const TRIP_HELPER_INSTRUCTIONS = tripHelperInstructions();

export type TripHelperGenerateArgs = {
  model: string;
  instructions: string;
  prompt: string;
  maxOutputTokens: number;
  temperature: number;
  maxRetries: number;
  reasoning: 'low';
  timeout: number;
};

export type TripHelperGenerate = (args: TripHelperGenerateArgs) => Promise<{ text: string }>;

async function defaultGenerate(args: TripHelperGenerateArgs): Promise<{ text: string }> {
  const result = await generateText({
    model: args.model,
    instructions: args.instructions,
    prompt: args.prompt,
    maxOutputTokens: args.maxOutputTokens,
    temperature: args.temperature,
    maxRetries: args.maxRetries,
    reasoning: args.reasoning,
    timeout: args.timeout,
  });
  return { text: result.text };
}

export type GatewayFailureKind = 'billing' | 'rate_limit' | 'other';

function readStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const record = error as { statusCode?: unknown; status?: unknown; cause?: unknown };
  if (typeof record.statusCode === 'number') return record.statusCode;
  if (typeof record.status === 'number') return record.status;
  if (record.cause && record.cause !== error) return readStatus(record.cause);
  return undefined;
}

function errorBlob(error: unknown): string {
  if (!error || typeof error !== 'object') return String(error ?? '');
  const record = error as {
    message?: unknown;
    type?: unknown;
    code?: unknown;
    responseBody?: unknown;
    data?: unknown;
    cause?: unknown;
  };
  const parts = [record.message, record.type, record.code, record.responseBody, record.data]
    .map((part) => {
      if (part == null) return '';
      if (typeof part === 'string') return part;
      try {
        return JSON.stringify(part);
      } catch {
        return '';
      }
    })
    .filter(Boolean);
  if (record.cause && record.cause !== error) parts.push(errorBlob(record.cause));
  return parts.join(' ');
}

export function classifyGatewayError(error: unknown): GatewayFailureKind {
  const status = readStatus(error);
  const blob = errorBlob(error);
  if (status === 402 || status === 403) return 'billing';
  if (/credit|quota|payment|billing|insufficient/i.test(blob)) return 'billing';
  if (status === 429 || /rate limit|too many requests/i.test(blob)) return 'rate_limit';
  return 'other';
}

export function retryDelayMs(error: unknown): number {
  const headers = (error as { responseHeaders?: unknown } | null)?.responseHeaders;
  let raw: string | null = null;
  if (headers instanceof Headers) {
    raw = headers.get('retry-after');
  } else if (headers && typeof headers === 'object') {
    const record = headers as Record<string, unknown>;
    const value = record['retry-after'] ?? record['Retry-After'];
    if (typeof value === 'string' || typeof value === 'number') raw = String(value);
  }
  const seconds = raw == null ? Number.NaN : Number(raw);
  if (!Number.isFinite(seconds) || seconds < 0) return 800;
  return Math.min(2000, Math.max(200, Math.round(seconds * 1000)));
}

export type TripHelperPayload = {
  answer: string;
  source: 'ai' | 'fallback';
  cta: { href: string; label: string };
};

export function tripHelperFallbackPayload(kind: TripHelperFallbackKind): TripHelperPayload {
  return {
    answer: tripHelperFallbackAnswer(kind),
    source: 'fallback',
    cta: { href: TRIP_HELPER_CTA.href, label: TRIP_HELPER_CTA.label },
  };
}

function visitorPrompt(question: string, pagePath?: string): string {
  const pageLine = pagePath ? `Page the visitor is on: ${pagePath}\n` : '';
  return `${pageLine}Visitor question:\n${question}`;
}

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

export async function answerTripQuestion(input: {
  question: string;
  pagePath?: string;
  model: string;
  generate?: TripHelperGenerate;
  wait?: (ms: number) => Promise<void>;
}): Promise<TripHelperPayload> {
  const generate = input.generate ?? defaultGenerate;
  const wait = input.wait ?? sleep;
  const args: TripHelperGenerateArgs = {
    model: input.model,
    instructions: TRIP_HELPER_INSTRUCTIONS,
    prompt: visitorPrompt(input.question, input.pagePath),
    maxOutputTokens: 500,
    temperature: 0.2,
    maxRetries: 0,
    reasoning: 'low',
    timeout: 15000,
  };

  let attempt = 0;
  while (attempt < 2) {
    try {
      const result = await generate(args);
      const screened = screenTripAnswer(result.text ?? '');
      if (!screened.ok) return tripHelperFallbackPayload('static');
      return {
        answer: screened.text,
        source: 'ai',
        cta: { href: TRIP_HELPER_CTA.href, label: TRIP_HELPER_CTA.label },
      };
    } catch (error) {
      const kind = classifyGatewayError(error);
      if (kind === 'billing') return tripHelperFallbackPayload('paused');
      if (kind === 'rate_limit' && attempt === 0) {
        attempt += 1;
        await wait(retryDelayMs(error));
        continue;
      }
      if (kind === 'rate_limit') return tripHelperFallbackPayload('busy');
      console.warn(
        `Trip helper gateway failure: ${kind} status=${readStatus(error) ?? 'none'}`
      );
      return tripHelperFallbackPayload('unavailable');
    }
  }

  return tripHelperFallbackPayload('busy');
}
