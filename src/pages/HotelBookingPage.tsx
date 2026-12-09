import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Building2, CheckCircle2, MapPin, Search, ShieldAlert } from 'lucide-react';
import { SeoHead } from '../features/seo/SeoHead.tsx';
import { AeoFaqSection } from '../features/seo/AeoFaqSection.tsx';
import {
  CONCIERGE_HERO_IMAGES,
  DestinationArtwork,
  EditorialHeroBackdrop,
  getHotelCityPhoto,
} from '../components/ScenicArtwork.tsx';
import { UniversalBookingWidget } from '../features/booking/UniversalBookingWidget.tsx';
import { BlurFade } from '../shared/ui/magic-ui.tsx';
import { SplitText } from '../shared/ui/react-bits.tsx';
import { useSiteData } from '../context/SiteDataContext.tsx';
import { useBookingWidget } from '../features/booking/BookingWidgetContext.tsx';
import { useCurrency } from '../context/CurrencyContext.tsx';

const HOTEL_FAQS = [
  {
    question: 'Why are room rates confirmed by quote instead of simulated prices?',
    answer:
      'Hotel tariffs fluctuate daily by occupancy, meal plan, and cancellation policy. Our desk checks real wholesaler availability so every quote reflects true bookable rates and refund deadlines.',
  },
  {
    question: 'Can you arrange family connecting rooms or corporate rates near conference venues?',
    answer:
      'Yes. Mention guest ages, bedding preferences, or business venue proximity in the hotel enquiry form to receive matched 3-star, 4-star, 5-star, or luxury room options.',
  },
  {
    question: 'Are hotel bookings usable for Schengen or embassy visa documentation?',
    answer:
      'We clarify whether a refundable reservation hold or confirmed voucher is appropriate for your travel itinerary and disclose cancellation cutoffs clearly beforehand.',
  },
];

const HOTEL_NIGHTLY_USD: Record<string, [number, number]> = {
  '3 Star': [85, 145],
  '4 Star': [155, 270],
  '5 Star': [285, 495],
  Luxury: [540, 960],
};

export function HotelBookingPage() {
  const { hotels } = useSiteData();
  const { setActiveTab, setHotels, openWidget } = useBookingWidget();
  const { currency, formatRange } = useCurrency();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  React.useEffect(() => {
    setActiveTab('hotels');
  }, [setActiveTab]);

  const filteredHotels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return hotels.filter((h) => {
      const matchesCategory = categoryFilter === 'All' || h.category === categoryFilter;
      const matchesQuery =
        !q ||
        h.name.toLowerCase().includes(q) ||
        h.city.toLowerCase().includes(q) ||
        h.country.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [hotels, searchQuery, categoryFilter]);

  return (
    <div>
      <SeoHead
        title="International Hotel Reservations | Decent Aviation"
        description="Reserve 3-star, 4-star, 5-star, and luxury hotels worldwide with verified supplier availability, family rooms, and transparent cancellation terms."
        canonicalPath="/hotel-booking"
        keywords={['international hotel booking', 'family suites', 'corporate hotels', 'Haram hotels', 'luxury stays']}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Hotel Reservations', path: '/hotel-booking' },
        ]}
        serviceSchema={{
          name: 'International Hotel Reservations',
          serviceType: 'Global Accommodation Booking',
          description:
            'Worldwide 3-star to Luxury accommodation reservations for family holidays, business trips, city stopovers, and Haram-adjacent stays.',
        }}
        itemList={{
          name: 'Featured International Hotel Showcase',
          items: hotels.map((h) => ({
            name: `${h.name} (${h.city}, ${h.country})`,
            path: '/hotel-booking',
            description: `${h.category} · ${h.locationSummary}`,
          })),
        }}
        faqs={HOTEL_FAQS}
      />

      {/* Photographic Waterfront Hotel Hero */}
      <section className="relative z-20 bg-[#0D1822] text-white pt-[5.5rem] sm:pt-[6.25rem] md:pt-[7.75rem] lg:pt-[8rem] pb-8 sm:pb-10 lg:pb-12 overflow-x-clip">
        <EditorialHeroBackdrop
          imageSrc={CONCIERGE_HERO_IMAGES.hotels}
          alt="Waterfront five-star luxury hotel terrace overlooking twilight skyline"
          scrimClass="from-[#0D1822]/92 via-[#121F2C]/82 to-[#162636]/62"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="text-xs font-semibold text-[#DEC17E]">Global Accommodation Desk</div>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.12]">
              <SplitText text="International Hotel Reservations Worldwide" />
            </h1>
            <p data-speakable="true" className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Whether you need family connecting suites, corporate hotels near trade venues, or Haram-adjacent stays,
              our accommodation team confirms real supplier room rates and cancellation terms before booking.
            </p>
            <div className="p-4 rounded-2xl bg-[#0D1822]/70 backdrop-blur-sm border border-white/15 text-xs text-slate-200 space-y-1.5">
              <div className="font-semibold text-[#DEC17E] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Verified Inventory Policy</span>
              </div>
              <p className="leading-relaxed">
                We never show fabricated room prices, fake guest ratings, or simulated live inventory. Our desk
                verifies every property tariff and refund cutoff directly with suppliers.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 relative z-10">
            <UniversalBookingWidget mode="inline" />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Filter featured properties by city, country, or name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter properties by city, country, or name..."
              className="w-full min-h-[44px] sm:min-h-0 pl-10 pr-4 py-2.5 text-base sm:text-sm bg-white border border-slate-200 rounded-xl"
            />
          </div>

          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 overflow-x-auto no-scrollbar">
            {['All', '3 Star', '4 Star', '5 Star', 'Luxury'].map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className="relative min-h-[38px] sm:min-h-0 px-3.5 py-2 sm:py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {active && (
                    <motion.span
                      layoutId="hotel-cat-active"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-lg bg-[#162636]"
                    />
                  )}
                  <span className={`relative z-10 ${active ? 'text-white' : 'text-slate-600 hover:text-[#162636]'}`}>
                    {cat}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredHotels.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
            <Building2 className="w-8 h-8 text-[#8F6D25] mx-auto" />
            <h3 className="text-base font-semibold text-[#162636]">Request Any Hotel Worldwide</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Don’t see your city listed below? Use the hotel enquiry form above to request verified corporate or
              leisure hotel quotes in any destination.
            </p>
          </div>
        ) : (
          <BlurFade>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHotels.map((hotel) => {
              const [minNight, maxNight] = HOTEL_NIGHTLY_USD[hotel.category] || [140, 250];
              const formattedNightly = formatRange(minNight, maxNight, ' / night');
              return (
              <div
                key={hotel.id}
                className="group bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#B68F3E] hover:shadow-[0_14px_30px_-14px_rgba(14,25,36,0.14)] transition-all"
              >
                <div>
                  <DestinationArtwork
                    imageUrl={getHotelCityPhoto(hotel.city, hotel.country)}
                    theme={hotel.category === 'Luxury' ? 'schengen-gold' : 'sky-modern'}
                    label={hotel.name}
                    subtitle={`${hotel.city}, ${hotel.country} · ${hotel.category}`}
                    className="h-48"
                  />
                  <div className="p-5 space-y-3">
                    <div className="flex items-start gap-2 text-xs text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-[#8F6D25] shrink-0 mt-0.5" />
                      <span>{hotel.locationSummary}</span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{hotel.description}</p>
                    <ul className="grid grid-cols-2 gap-1.5 pt-1">
                      {hotel.amenities.map((a) => (
                        <li key={a} className="flex items-center gap-1.5 text-xs text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#8F6D25] shrink-0" />
                          <span className="truncate">{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="px-5 py-4 bg-[#FAF9F6] border-t border-slate-200/80 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-bold text-[#162636] tabular-nums">
                      {formattedNightly}
                    </div>
                    <span className="block text-[10px] text-slate-500 truncate">{hotel.quoteOnlyNote}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setHotels((p) => ({
                        ...p,
                        destination: `${hotel.city}, ${hotel.country}`,
                        hotelCategory: hotel.category,
                        preferredBudget: `${formattedNightly} (${currency})`,
                      }));
                      openWidget('hotels');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#162636] text-white text-xs font-semibold hover:bg-[#1E3246] whitespace-nowrap shrink-0"
                  >
                    Request Quote
                  </button>
                </div>
              </div>
              );
            })}
            </div>
          </BlurFade>
        )}
      </section>

      <AeoFaqSection
        heading="Hotel Reservation Questions"
        subtitle="Guidance on wholesale room quotes, family connecting rooms, and embassy-compliant holds."
        faqs={HOTEL_FAQS}
      />
    </div>
  );
}
