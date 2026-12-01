'use client';

import { createContext, useContext } from 'react';
import Link from 'next/link';
import { CheckCircle, XCircle } from 'lucide-react';
import { type TripSection } from '@/components/trips/trip-sidebar-nav';
import { TravelInsuranceSection } from '@/components/trips/travel-insurance-section';
import {
  flagshipDepositNote,
  THAI_GROUND_TEAM,
  VIETNAM_GROUND_TEAM,
  type PublicDeparture,
} from '@/lib/trips/catalog';
import { checkoutTarget, DEPARTURE_PAYMENT_LINKS } from '@/lib/trips/payment-links';

const DepartureContext = createContext<PublicDeparture | null>(null);

export function DepartureProvider({
  departure,
  children,
}: {
  departure: PublicDeparture;
  children: React.ReactNode;
}) {
  return <DepartureContext.Provider value={departure}>{children}</DepartureContext.Provider>;
}

function useDeparture(): PublicDeparture {
  const departure = useContext(DepartureContext);
  if (!departure) throw new Error('Flagship sections require a departure');
  return departure;
}

function groundTeamSentence(departure: PublicDeparture): string {
  const team = departure.destinationId === 'vietnam' ? VIETNAM_GROUND_TEAM : THAI_GROUND_TEAM;
  return team.charAt(0).toLowerCase() + team.slice(1);
}

function BulletList({ items, tone = 'included' }: { items: readonly string[]; tone?: 'included' | 'excluded' }) {
  const Icon = tone === 'excluded' ? XCircle : CheckCircle;
  const iconClass = tone === 'excluded' ? 'text-[#1D2D44]/35' : 'text-emerald-600';
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5 text-sm leading-snug text-[#1D2D44]/75">
          <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconClass}`} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function FlagshipSections({ activeSection }: { activeSection: TripSection }) {
  const departure = useDeparture();
  const links = DEPARTURE_PAYMENT_LINKS[departure.slug];
  const reserve = checkoutTarget(null, departure.slug);
  const privateRoom = checkoutTarget(links.privateRoom, departure.slug);

  if (activeSection === 'itinerary') {
    return (
      <div className="space-y-6">
        <h2 className="font-serif text-3xl font-bold text-[#1D2D44]">Itinerary highlights</h2>
        <p className="text-sm leading-relaxed text-[#1D2D44]/70">{departure.rhythm}</p>
        <BulletList items={departure.highlights} />
      </div>
    );
  }

  if (activeSection === 'accommodations') {
    return (
      <div className="space-y-4">
        <h2 className="font-serif text-3xl font-bold text-[#1D2D44]">Where you stay</h2>
        <p className="text-sm leading-relaxed text-[#1D2D44]/75">{departure.stay}</p>
        <p className="text-sm leading-relaxed text-[#1D2D44]/60">
          Rooms are double occupancy. A private room is ${departure.privateRoomUsd.toLocaleString()} per person.
        </p>
      </div>
    );
  }

  if (activeSection === 'pickleball') {
    return (
      <div className="space-y-4">
        <h2 className="font-serif text-3xl font-bold text-[#1D2D44]">Pickleball</h2>
        <p className="text-sm leading-relaxed text-[#1D2D44]/75">{departure.pickleball}</p>
      </div>
    );
  }

  if (activeSection === 'dining') {
    return (
      <div className="space-y-4">
        <h2 className="font-serif text-3xl font-bold text-[#1D2D44]">Dining</h2>
        <p className="text-sm leading-relaxed text-[#1D2D44]/75">
          Daily breakfast is included, plus a welcome dinner and a farewell dinner with the group. Other evenings are
          free, so you can eat with the group or take the night off.
        </p>
      </div>
    );
  }

  if (activeSection === 'faq') {
    return (
      <div className="space-y-6">
        <h2 className="font-serif text-3xl font-bold text-[#1D2D44]">Questions</h2>
        <div>
          <h3 className="font-semibold text-[#1D2D44]">Who is this for?</h3>
          <p className="mt-1 text-sm leading-relaxed text-[#1D2D44]/75">
            All levels welcome. Sessions mix instruction and social play, and the group stays small, capped at 16 to 24
            guests.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-[#1D2D44]">How does payment work?</h3>
          <p className="mt-1 text-sm leading-relaxed text-[#1D2D44]/75">
            {departure.depositUsd != null
              ? `${flagshipDepositNote(departure.depositUsd)} `
              : 'This departure is paid in full at booking. '}
            The private room add-on is ${departure.privateRoomUsd.toLocaleString('en-US')}.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-[#1D2D44]">Who is on the ground?</h3>
          <p className="mt-1 text-sm leading-relaxed text-[#1D2D44]/75">
            Co-founders Jaron Shoptaugh and Ryan Magill plan the trip. In country you are with{' '}
            {groundTeamSentence(departure)}.
          </p>
        </div>
      </div>
    );
  }

  if (activeSection === 'cancellation') {
    return (
      <div className="space-y-4">
        <h2 className="font-serif text-3xl font-bold text-[#1D2D44]">Cancellation</h2>
        <p className="text-sm leading-relaxed text-[#1D2D44]/75">
          {departure.depositUsd != null
            ? `A 25% deposit of $${departure.depositUsd.toLocaleString('en-US')} is non-refundable, but transferable to another trip or person. The remaining balance is due within 90 days of departure. `
            : 'This departure is paid in full at booking. '}
          Refunds on payments beyond the deposit follow the schedule on the refund policy page.
        </p>
        <Link href="/refund-policy" className="text-sm font-semibold text-[#B08D55] hover:text-[#8D7144]">
          Read the refund policy
        </Link>
      </div>
    );
  }

  if (activeSection === 'insurance') {
    return <TravelInsuranceSection />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl font-bold text-[#1D2D44]">Trip details</h2>
        <p className="mt-3 text-sm leading-relaxed text-[#1D2D44]/75">{departure.summary}</p>
      </div>
      <div className="rounded-2xl border border-[#B08D55]/15 bg-white p-5">
        <p className="font-serif text-2xl font-bold text-[#1D2D44]">
          ${departure.priceUsd.toLocaleString()}
          <span className="ml-1 text-sm font-normal text-[#1D2D44]/50">per person, double occupancy</span>
        </p>
        <p className="mt-2 text-sm text-[#1D2D44]/70">
          {departure.depositUsd != null
            ? flagshipDepositNote(departure.depositUsd)
            : 'This departure is paid in full at booking.'}
        </p>
        <p className="mt-2 text-sm text-[#1D2D44]/70">
          Private room add-on: ${departure.privateRoomUsd.toLocaleString()}.{' '}
          {privateRoom.external ? (
            <a href={privateRoom.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#B08D55]">
              Add a private room
            </a>
          ) : (
            <Link href={reserve.href} className="font-semibold text-[#B08D55]">
              Ask about a private room
            </Link>
          )}
        </p>
      </div>
      <div>
        <h3 className="mb-3 font-semibold text-[#1D2D44]">Included</h3>
        <BulletList items={departure.included} />
      </div>
      <div>
        <h3 className="mb-3 font-semibold text-[#1D2D44]">Not included</h3>
        <BulletList items={departure.notIncluded} tone="excluded" />
      </div>
    </div>
  );
}
