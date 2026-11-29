import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { metadataFor } from '@/lib/seo/indexable-pages';

/**
 * Printed brochure QR codes open /founder-video.
 * To swap the clip, replace the two files in public/videos/ and keep these names.
 * To send that QR somewhere else later, redirect /founder-video in next.config.ts.
 */
const FOUNDER_VIDEO_SRC = '/videos/founder-intro.mp4';
const FOUNDER_VIDEO_POSTER = '/videos/founder-intro-poster.jpg';

export const metadata: Metadata = metadataFor('/founder-video');

const contacts = [
  {
    label: 'Email',
    value: 'hello@thepickleballpassport.org',
    href: 'mailto:hello@thepickleballpassport.org',
  },
  {
    label: 'Ryan',
    value: 'ryan@thepickleballpassport.org',
    href: 'mailto:ryan@thepickleballpassport.org',
  },
  {
    label: 'US phone',
    value: '(512) 564-8522',
    href: 'tel:+15125648522',
  },
  {
    label: 'WhatsApp',
    value: '+66 99-143-3298',
    href: 'https://wa.me/66991433298',
    external: true,
  },
] as const;

export default function FounderVideoPage() {
  return (
    <div className="bg-gradient-to-b from-[#FDF8F3] via-white to-[#F5E6D3]">
      <section className="px-4 pb-16 pt-8 sm:px-6 sm:pt-14">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#B08D55]">
            The Pickleball Passport
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-[#1D2D44] sm:text-4xl">
            A welcome from Ryan and Jaron
          </h1>
          <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-[#B08D55] to-[#CFB78D]" />
          <p className="mt-4 text-base leading-relaxed text-[#1D2D44]/75 sm:text-lg">
            Co-founders Ryan Magill and Jaron Shoptaugh recorded a short hello.
            All levels welcome.
          </p>
        </div>

        <div className="mx-auto mt-8 w-full max-w-[420px] overflow-hidden rounded-2xl bg-black shadow-2xl shadow-[#1D2D44]/25">
          <video
            controls
            playsInline
            preload="metadata"
            poster={FOUNDER_VIDEO_POSTER}
            width={1080}
            height={1920}
            className="aspect-[9/16] h-auto w-full bg-black object-contain"
            aria-label="Welcome from co-founders Ryan Magill and Jaron Shoptaugh"
          >
            <source src={FOUNDER_VIDEO_SRC} type="video/mp4" />
            Your browser cannot play this video.{' '}
            <a href={FOUNDER_VIDEO_SRC}>Download the welcome</a>.
          </video>
        </div>

        <div className="mx-auto mt-8 flex w-full max-w-[420px] flex-col gap-3">
          <Button
            asChild
            className="h-12 w-full rounded-xl bg-gradient-to-r from-[#B08D55] to-[#CFB78D] text-base font-bold text-[#1D2D44] shadow-lg shadow-[#B08D55]/25 hover:from-[#8D7144] hover:to-[#B08D55]"
          >
            <Link href="/trips/calendar">Explore 2027 Trips</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-12 w-full rounded-xl border-2 border-[#1D2D44] bg-white text-base font-semibold text-[#1D2D44] hover:bg-[#1D2D44] hover:text-white"
          >
            <Link href="/reserve">Reserve a Spot</Link>
          </Button>
        </div>

        <div className="mx-auto mt-10 max-w-[420px]">
          <p className="text-center text-sm font-medium text-[#1D2D44]">
            Questions after you watch? Reach us directly.
          </p>
          <ul className="mt-4 flex flex-col gap-2">
            {contacts.map((contact) => (
              <li key={contact.href}>
                <a
                  href={contact.href}
                  {...('external' in contact
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                  className="flex items-baseline justify-between gap-3 rounded-xl border border-[#B08D55]/20 bg-white/80 px-4 py-3 transition-colors hover:border-[#B08D55]/50 hover:bg-white"
                >
                  <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B08D55]">
                    {contact.label}
                  </span>
                  <span className="text-right text-sm font-medium text-[#1D2D44]">
                    {contact.value}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
