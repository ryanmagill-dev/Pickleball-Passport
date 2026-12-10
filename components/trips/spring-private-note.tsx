import Link from 'next/link';

/**
 * Sits where the paused Feb, Mar, and Apr 2027 departures were listed.
 * Copy is approved and must stay exactly these two lines.
 */
export function SpringPrivateNote() {
  return (
    <div className="rounded-2xl border border-[#B08D55]/15 bg-white p-5 sm:p-6">
      <p className="text-sm leading-relaxed text-[#1D2D44]/80">
        Spring 2027 is for private groups and partner events. Bring your club and we&apos;ll build the trip with you.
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
