import { NextRequest, NextResponse } from 'next/server';
import { getIpAddress } from '@/lib/rate-limit';
import { answerTripQuestion, tripHelperFallbackPayload } from '@/lib/trip-helper/gateway';
import { isTripHelperEnabled } from '@/lib/trip-helper/enabled';
import { limitTripHelper, tripHelperRateLimitHeaders } from '@/lib/trip-helper/limit';
import { resolveFreeTierModel } from '@/lib/trip-helper/models';
import { parseTripHelperRequest } from '@/lib/trip-helper/request';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Send a JSON question.' }, { status: 400 });
  }

  const parsed = parseTripHelperRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const limit = await limitTripHelper(getIpAddress(request.headers));
  if (!limit.success) {
    return NextResponse.json(tripHelperFallbackPayload('busy'), {
      status: 429,
      headers: tripHelperRateLimitHeaders(limit),
    });
  }

  if (!isTripHelperEnabled()) {
    return NextResponse.json(tripHelperFallbackPayload('static'));
  }

  const model = resolveFreeTierModel(process.env.AI_GATEWAY_MODEL);
  if (!model.ok) {
    console.warn('Trip helper refused AI_GATEWAY_MODEL because it is not a free-tier id.');
    return NextResponse.json(tripHelperFallbackPayload('static'));
  }

  const payload = await answerTripQuestion({
    question: parsed.question,
    pagePath: parsed.pagePath,
    model: model.id,
  });

  return NextResponse.json(payload);
}
