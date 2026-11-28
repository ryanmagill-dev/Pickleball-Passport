import {
  FEBRUARY_TRIP_PATH,
  JANUARY_TRIP_PATH,
  TRIP_CALCULATOR_PATH,
  TRIP_HELPER_MAX_QUESTION_LENGTH,
} from '@/lib/trip-helper/public-copy';

const ALLOWED_PAGE_PATHS = new Set<string>([
  TRIP_CALCULATOR_PATH,
  JANUARY_TRIP_PATH,
  FEBRUARY_TRIP_PATH,
]);

export type ParsedTripHelperRequest =
  | { ok: true; question: string; pagePath?: string }
  | { ok: false; error: string };

export function parseTripHelperRequest(body: unknown): ParsedTripHelperRequest {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Send a JSON question.' };
  }

  const questionRaw = (body as { question?: unknown }).question;
  if (typeof questionRaw !== 'string' || questionRaw.trim().length === 0) {
    return { ok: false, error: 'Enter a question about trip cost.' };
  }

  const question = questionRaw.trim();
  if (question.length > TRIP_HELPER_MAX_QUESTION_LENGTH) {
    return { ok: false, error: 'Keep the question under 500 characters.' };
  }

  const pageRaw = (body as { pagePath?: unknown }).pagePath;
  const pagePath = typeof pageRaw === 'string' && ALLOWED_PAGE_PATHS.has(pageRaw) ? pageRaw : undefined;
  return { ok: true, question, pagePath };
}
