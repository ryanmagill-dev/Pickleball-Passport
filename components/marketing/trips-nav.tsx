'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { tripMenuSections } from '@/lib/trips/catalog';

type Props = {
  variant: 'desktop' | 'mobile';
  onNavigate?: () => void;
  active?: boolean;
};

export function TripsNav({ variant, onNavigate, active = false }: Props) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const sections = tripMenuSections();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenPath(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const menu = (
    <div className={variant === 'desktop' ? 'max-h-[70vh] overflow-y-auto p-3' : 'space-y-4 px-4 pb-2'}>
      {sections.map((section) => (
        <div key={section.id} className={variant === 'desktop' ? 'mb-3 last:mb-0' : ''}>
          <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#B08D55]">
            {section.label}
          </p>
          <ul>
            {section.links.map((link) => (
              <li key={`${section.id}-${link.href}-${link.label}`}>
                <Link
                  href={link.href}
                  onClick={() => {
                    setOpenPath(null);
                    onNavigate?.();
                  }}
                  className="flex items-baseline justify-between gap-3 rounded-lg px-2 py-2 text-sm hover:bg-[#F5E6D3]/50"
                >
                  <span className="font-semibold text-[#1D2D44]">{link.label}</span>
                  <span className="text-right text-xs text-[#1D2D44]/55">{link.detail}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );

  if (variant === 'mobile') {
    return (
      <div>
        <button
          type="button"
          className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-base font-medium ${
            active
              ? 'border-l-4 border-[#B08D55] bg-gradient-to-r from-[#F5E6D3] to-[#FDF8F3] text-[#1D2D44]'
              : 'text-[#1D2D44]/70'
          }`}
          aria-expanded={open}
          onClick={() => setOpenPath(open ? null : pathname)}
        >
          Trips
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {open ? menu : null}
      </div>
    );
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpenPath(pathname)}
      onMouseLeave={() => setOpenPath(null)}
    >
      <button
        type="button"
        className={`relative inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
          active ? 'bg-[#F5E6D3]/50 text-[#1D2D44]' : 'text-[#1D2D44]/70 hover:bg-[#F5E6D3]/30 hover:text-[#1D2D44]'
        }`}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpenPath(open ? null : pathname)}
      >
        Trips
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
        {active ? (
          <span className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#B08D55]" />
        ) : null}
      </button>
      {open ? (
        <div className="absolute left-0 top-full z-50 mt-2 w-[22rem] rounded-2xl border border-[#B08D55]/20 bg-white shadow-xl shadow-[#1D2D44]/10">
          {menu}
        </div>
      ) : null}
    </div>
  );
}
