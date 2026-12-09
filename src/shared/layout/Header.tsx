import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Clock, Globe2, Mail, MessageCircle, Phone } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext.tsx';
import { Navbar } from './Navbar.tsx';
import { prefetchRoute } from '../../shared/lib/routePrefetch.ts';

export function Header() {
  const { pathname } = useLocation();
  const { siteSettings, destinations, getWhatsappLink, trackEvent } = useSiteData();

  const [isScrolled, setIsScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 24 : false
  );

  useEffect(() => {
    const syncScroll = () => {
      const next = window.scrollY > 24;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncScroll);
  }, [pathname]);

  const telHref = `tel:${siteSettings.phone.replace(/[^+\d]/g, '')}`;

  return (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-none">
      {/* Slim Top Utility Header Strip (collapses smoothly on scroll) */}
      <div
        className={`hidden md:block overflow-hidden transition-all duration-300 ease-out ${
          isScrolled ? 'max-h-0 opacity-0' : 'max-h-10 opacity-100'
        }`}
      >
        <div className="pointer-events-auto bg-[#0E1822]/90 border-b border-[#DEC17E]/18 backdrop-blur-xl text-[#D5DDE5]">
          <div className="max-w-7xl mx-auto px-5 h-8 flex items-center justify-between gap-4 text-[11px] font-medium">
            <div className="flex items-center gap-4 min-w-0">
              <a
                href={telHref}
                className="inline-flex items-center gap-1.5 text-[#D8E0E8] hover:text-[#F4E5BE] transition-colors whitespace-nowrap tabular-nums"
              >
                <Phone className="w-3 h-3 text-[#DEC17E] shrink-0" aria-hidden="true" />
                <span>{siteSettings.phone}</span>
              </a>
              <span aria-hidden="true" className="text-[#DEC17E]/25">
                |
              </span>
              <a
                href={`mailto:${siteSettings.email}`}
                className="inline-flex items-center gap-1.5 text-[#D8E0E8] hover:text-[#F4E5BE] transition-colors truncate"
              >
                <Mail className="w-3 h-3 text-[#DEC17E] shrink-0" aria-hidden="true" />
                <span className="truncate">{siteSettings.email}</span>
              </a>
              <span aria-hidden="true" className="hidden xl:inline text-[#DEC17E]/25">
                |
              </span>
              <span className="hidden xl:inline-flex items-center gap-1.5 text-[#B4C0CC] whitespace-nowrap">
                <Clock className="w-3 h-3 text-[#DEC17E]/80 shrink-0" aria-hidden="true" />
                <span>{siteSettings.workingHours}</span>
              </span>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <Link
                to="/destinations"
                onMouseEnter={() => prefetchRoute('/destinations')}
                className="inline-flex items-center gap-1.5 text-[#D8E0E8] hover:text-[#F4E5BE] transition-colors whitespace-nowrap"
              >
                <Globe2 className="w-3 h-3 text-[#DEC17E] shrink-0" aria-hidden="true" />
                <span>{destinations.length} Destination Guides</span>
              </Link>
              <span aria-hidden="true" className="text-[#DEC17E]/25">
                |
              </span>
              <a
                href={getWhatsappLink(
                  `Hello ${siteSettings.companyName}, I would like assistance from the travel desk.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', 'Top Header WhatsApp', pathname)}
                className="inline-flex items-center gap-1.5 text-[#DEC17E] hover:text-[#F4E5BE] font-semibold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>WhatsApp Concierge</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Glassmorphic Luxury Classic Navbar */}
      <Navbar embedded isScrolledOverride={isScrolled} />
    </header>
  );
}
