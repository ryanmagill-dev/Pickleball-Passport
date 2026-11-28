'use client';

import { useId, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  TRIP_HELPER_CALCULATOR_NOTE,
  TRIP_HELPER_CARD_BODY,
  TRIP_HELPER_CARD_TITLE,
  TRIP_HELPER_COMPACT_LABEL,
  TRIP_HELPER_CTA,
  TRIP_HELPER_MAX_QUESTION_LENGTH,
  TRIP_HELPER_PLACEHOLDER,
  TRIP_HELPER_SAFE_HREFS,
  TRIP_HELPER_SUBMIT_LABEL,
  TRIP_HELPER_TRIP_NOTE,
  TRIP_HELPER_UNAVAILABLE_ANSWER,
} from '@/lib/trip-helper/public-copy';

type HelperResponse = {
  answer?: unknown;
  cta?: { href?: unknown; label?: unknown };
};

type Props = {
  pagePath: string;
  variant?: 'card' | 'compact';
};

function safeCta(payload: HelperResponse | null): { href: string; label: string } {
  const href = payload?.cta?.href;
  const label = payload?.cta?.label;
  if (
    typeof href === 'string' &&
    (TRIP_HELPER_SAFE_HREFS as readonly string[]).includes(href) &&
    typeof label === 'string' &&
    label.trim().length > 0 &&
    label.length <= 80
  ) {
    return { href, label: label.trim() };
  }
  return { href: TRIP_HELPER_CTA.href, label: TRIP_HELPER_CTA.label };
}

export function TripCostHelper({ pagePath, variant = 'card' }: Props) {
  const inputId = useId();
  const [question, setQuestion] = useState('');
  const [pending, setPending] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [cta, setCta] = useState<{ href: string; label: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) {
      setFormError('Enter a question about trip cost.');
      return;
    }
    if (trimmed.length > TRIP_HELPER_MAX_QUESTION_LENGTH) {
      setFormError('Keep the question under 500 characters.');
      return;
    }

    setPending(true);
    setFormError(null);
    try {
      const response = await fetch('/api/trip-helper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed, pagePath }),
      });
      const payload = (await response.json().catch(() => null)) as HelperResponse | null;
      if (payload && typeof payload.answer === 'string' && payload.answer.trim()) {
        setAnswer(payload.answer.trim());
        setCta(safeCta(payload));
      } else {
        setAnswer(TRIP_HELPER_UNAVAILABLE_ANSWER);
        setCta({ href: TRIP_HELPER_CTA.href, label: TRIP_HELPER_CTA.label });
      }
    } catch {
      setAnswer(TRIP_HELPER_UNAVAILABLE_ANSWER);
      setCta({ href: TRIP_HELPER_CTA.href, label: TRIP_HELPER_CTA.label });
    } finally {
      setPending(false);
    }
  }

  const compact = variant === 'compact';

  return (
    <form
      onSubmit={onSubmit}
      aria-busy={pending}
      className={
        compact
          ? 'rounded-2xl border border-[#B08D55]/20 bg-white p-4 sm:p-5'
          : 'rounded-2xl border border-[#B08D55]/25 bg-white p-5 sm:p-6 shadow-sm'
      }
    >
      <label htmlFor={inputId} className="block font-serif text-lg font-bold text-[#1D2D44]">
        {compact ? TRIP_HELPER_COMPACT_LABEL : TRIP_HELPER_CARD_TITLE}
      </label>
      {compact ? null : (
        <p className="mt-1 text-sm leading-relaxed text-[#1D2D44]/75">{TRIP_HELPER_CARD_BODY}</p>
      )}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          id={inputId}
          name="question"
          value={question}
          maxLength={TRIP_HELPER_MAX_QUESTION_LENGTH}
          autoComplete="off"
          placeholder={TRIP_HELPER_PLACEHOLDER}
          onChange={(event) => setQuestion(event.target.value)}
          className="min-w-0 flex-1 rounded-xl border border-[#B08D55]/30 bg-[#FDF8F3] px-3 py-2.5 text-sm text-[#1D2D44] placeholder:text-[#1D2D44]/40 focus:outline-none focus:ring-2 focus:ring-[#B08D55]/50"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-[#1D2D44] px-4 py-2.5 text-sm font-bold text-[#CFB78D] hover:bg-[#0F1A2A] disabled:opacity-60"
        >
          {pending ? 'Asking...' : TRIP_HELPER_SUBMIT_LABEL}
        </button>
      </div>
      <p className="mt-2 text-xs text-[#1D2D44]/60">
        {compact ? TRIP_HELPER_TRIP_NOTE : TRIP_HELPER_CALCULATOR_NOTE}
      </p>
      {formError ? <p className="mt-2 text-sm text-[#1D2D44]">{formError}</p> : null}
      {answer ? (
        <div aria-live="polite" className="mt-4 rounded-xl bg-[#FDF8F3] p-4">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#1D2D44]">{answer}</p>
          {cta ? (
            <Link
              href={cta.href}
              className="mt-3 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#B08D55] to-[#CFB78D] px-4 py-2.5 text-xs font-bold text-[#0F1A2A]"
            >
              {cta.label}
            </Link>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
