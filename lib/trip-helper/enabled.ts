/**
 * Server-side toggle. Off unless TRIP_HELPER_ENABLED is true, 1, or yes.
 * Vercel deployments read this at runtime of that deployment. Changing it
 * needs a deploy. Do not prefix it with NEXT_PUBLIC.
 */
export function isTripHelperEnabled(): boolean {
  const raw = process.env.TRIP_HELPER_ENABLED?.trim().toLowerCase() ?? '';
  return raw === 'true' || raw === '1' || raw === 'yes';
}
