import Link from 'next/link';

/**
 * Sits where the paused Feb, Mar, and Apr 12 departures were listed.
 * April 24 to May 2 is a public Koh Chang departure, so this note names the paused dates only.
 */
export function SpringPrivateNote() {
  return (
    <div className="rounded-2xl border border-[#B08D55]/15 bg-white p-5 sm:p-6">
      <p className="text-sm leading-relaxed text-[#1D2D44]/80">
        February, March, and April 12 to 20, 2027 are for private groups and partner events. Bring your club and we&apos;ll build the trip with you.
      </p>
      <Link
        href="/reserve"
        className="mt-4 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#B08D55] to-[#CFB78D] px-5 py-3 text-sm font-bold text-[#0F1A2A] shadow-lg"
      >
        Book a call
      </Link>
    </div>
  );
}
