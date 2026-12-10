'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Menu, X, Sparkles, BookOpen } from 'lucide-react';
import { LogoIcon } from '@/components/ui/logo';
import { LanguageSwitcher } from '@/components/marketing/language-switcher';
import { JAN_URL } from '@/components/marketing/january/jan-trip';
import { useReserveHref } from '@/lib/hooks/use-reserve-href';

type NavItem = { name: string; href: string; xlOnly?: boolean };

const baseNavigation: NavItem[] = [
  { name: 'Home', href: '/' },
  { name: 'Trips', href: '/trips' },
  { name: 'Partners', href: '/partners' },
  { name: 'About Us', href: '/about' },
  { name: 'Newsletter', href: '/newsletter' },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  // /reserve keeps partner credit and UTMs after hydration (see useReserveHref).
  const reserveHref = useReserveHref();
  // xlOnly: below 1280px the desktop bar has no room for a sixth link (same rule as
  // Free Playbook). The mobile menu always shows it.
  const navigation: NavItem[] = [...baseNavigation, { name: 'Book a call', href: reserveHref, xlOnly: true }];
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === href;
    }
    return pathname.startsWith(href.split('?')[0]);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-lg shadow-[#1D2D44]/5 border-b border-[#B08D55]/20'
          : 'bg-transparent'
      }`}
    >
      {/* Decorative top accent line */}
      <div className="h-1 bg-gradient-to-r from-[#1D2D44] via-[#B08D55] to-[#1D2D44]" />

      <nav className="container mx-auto px-4 sm:px-6 lg:px-8" aria-label="Top">
        <div className="flex h-18 items-center justify-between py-3">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="group flex items-center space-x-3">
              {/* Logo mark */}
              <div className="relative">
                <div className="flex items-center justify-center w-16 h-16 rounded-xl overflow-hidden shadow-lg shadow-[#1D2D44]/20 transition-transform group-hover:scale-105">
                  <LogoIcon size="xl" />
                </div>
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="font-serif text-xl font-bold text-[#1D2D44] tracking-tight">
                  The Pickleball Passport
                </span>
                <span className="text-xs text-[#B08D55] font-medium tracking-widest uppercase">
                  Play the World
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex lg:items-center lg:space-x-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`relative whitespace-nowrap px-3 py-2 text-sm font-medium transition-all duration-200 rounded-lg ${item.xlOnly ? 'hidden xl:inline-block' : ''} ${
                  isActive(item.href)
                    ? 'text-[#1D2D44] bg-[#F5E6D3]/50'
                    : 'text-[#1D2D44]/70 hover:text-[#1D2D44] hover:bg-[#F5E6D3]/30'
                }`}
              >
                {item.name}
                {isActive(item.href) && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-[#B08D55] rounded-full" />
                )}
              </Link>
            ))}
          </div>

          {/* Desktop CTA + Language */}
          <div className="hidden lg:flex lg:items-center lg:space-x-3">
            {/* Lead magnet sits with the CTAs, not in the main nav */}
            <Link
              href="/thailand-pickleball-playbook"
              className="hidden xl:inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#B08D55]/50 px-3 py-2 text-sm font-semibold text-[#1D2D44] hover:bg-[#F5E6D3]/50 transition-colors"
            >
              <BookOpen className="h-4 w-4 text-[#B08D55]" />
              Free Playbook
            </Link>
            <LanguageSwitcher />
            <Button
              asChild
              className="bg-gradient-to-r from-[#B08D55] to-[#CFB78D] hover:from-[#8D7144] hover:to-[#B08D55] text-[#1D2D44] font-semibold shadow-lg shadow-[#B08D55]/30 transition-all hover:shadow-xl hover:shadow-[#B08D55]/40 focus-visible:ring-2 focus-visible:ring-[#1D2D44] focus-visible:ring-offset-2"
            >
              <Link href={JAN_URL}>
                <Sparkles className="mr-2 h-4 w-4" />
                Start Your Journey
              </Link>
            </Button>
          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-xl p-2.5 text-[#1D2D44] hover:bg-[#F5E6D3]/50 focus:outline-none focus:ring-2 focus:ring-[#B08D55] transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu. inert while closed so its links are not focusable or announced
            when the panel is collapsed (max-h-0 opacity-0). */}
        <div
          id="mobile-menu"
          inert={!mobileMenuOpen}
          className={`lg:hidden transition-all duration-300 ease-in-out ${
            mobileMenuOpen ? 'max-h-[85vh] opacity-100 overflow-y-auto' : 'max-h-0 opacity-0 overflow-hidden'
          }`}
        >
          <div className="border-t border-[#B08D55]/20 py-4">
            {/* Navigation Links */}
            <div className="space-y-1 pb-4">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block rounded-xl px-4 py-3 text-base font-medium transition-all duration-200 ${
                    isActive(item.href)
                      ? 'bg-gradient-to-r from-[#F5E6D3] to-[#FDF8F3] text-[#1D2D44] border-l-4 border-[#B08D55]'
                      : 'text-[#1D2D44]/70 hover:bg-[#F5E6D3]/30 hover:text-[#1D2D44]'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </div>

            {/* Mobile CTA Buttons */}
            <div className="border-t border-[#B08D55]/20 pt-4 pb-2 space-y-3">
              <Link
                href="/thailand-pickleball-playbook"
                onClick={() => setMobileMenuOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-md border border-[#B08D55]/50 py-3 text-base font-semibold text-[#1D2D44] hover:bg-[#F5E6D3]/50 transition-colors"
              >
                <BookOpen className="h-5 w-5 text-[#B08D55]" />
                Free Thailand Playbook
              </Link>
              <Button
                asChild
                className="w-full bg-gradient-to-r from-[#B08D55] to-[#CFB78D] hover:from-[#8D7144] hover:to-[#B08D55] text-[#1D2D44] font-semibold py-6"
              >
                <Link href={JAN_URL} onClick={() => setMobileMenuOpen(false)}>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Start Your Journey
                </Link>
              </Button>
              <div className="flex justify-center pt-1">
                <LanguageSwitcher />
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
