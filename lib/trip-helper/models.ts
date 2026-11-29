/**
 * Free-tier chat models confirmed from the live catalog
 * https://ai-gateway.vercel.sh/v1/models on 28 Nov 2026.
 *
 * reflection/beam-free carries the "free" tag, and its only endpoint
 * prices prompt and completion at 0.
 * nvidia/nemotron-3.5-lightning-free ends in -free, and its only endpoint
 * prices prompt and completion at 0.
 *
 * reflection/beam is excluded because some of its providers charge.
 * Any other override is refused so a typo cannot bill.
 */

export const DEFAULT_FREE_TIER_MODEL = 'reflection/beam-free';

export const FREE_TIER_MODEL_IDS = [
  DEFAULT_FREE_TIER_MODEL,
  'nvidia/nemotron-3.5-lightning-free',
] as const;

export type FreeTierModelId = (typeof FREE_TIER_MODEL_IDS)[number];

const FREE_TIER_MODEL_SET: ReadonlySet<string> = new Set(FREE_TIER_MODEL_IDS);

export type ResolvedFreeModel =
  | { ok: true; id: FreeTierModelId }
  | { ok: false };

export function resolveFreeTierModel(override: string | undefined | null): ResolvedFreeModel {
  const trimmed = override?.trim() ?? '';
  if (!trimmed) {
    return { ok: true, id: DEFAULT_FREE_TIER_MODEL };
  }
  if (FREE_TIER_MODEL_SET.has(trimmed)) {
    return { ok: true, id: trimmed as FreeTierModelId };
  }
  return { ok: false };
}
