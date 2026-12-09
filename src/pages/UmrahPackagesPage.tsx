import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Compass, ShieldCheck, Train, XCircle } from 'lucide-react';
import { SeoHead } from '../features/seo/SeoHead.tsx';
import { AccordionFaqSection, type AccordionFaqItem } from '../components/AccordionFaqSection.tsx';
import { UmrahSanctuaryArtwork } from '../components/ScenicArtwork.tsx';
import { UniversalBookingWidget } from '../features/booking/UniversalBookingWidget.tsx';
import { useSiteData } from '../context/SiteDataContext.tsx';
import { useBookingWidget } from '../features/booking/BookingWidgetContext.tsx';
import { useCurrency } from '../context/CurrencyContext.tsx';
import { BlurFade, BorderBeam } from '../shared/ui/magic-ui.tsx';
import { SplitText } from '../shared/ui/react-bits.tsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../shared/ui/dialog.tsx';

const UMRAH_FAQS: AccordionFaqItem[] = [
  {
    category: 'Hotels & Proximity',
    question: 'How are Makkah and Madinah hotel Haram walking distances shown?',
    answer:
      'Every listed Umrah package displays realistic walking distance ranges to Masjid al-Haram and Masjid an-Nabawi, and highlights whether inventory is supplier-verified or verified on enquiry.',
  },
  {
    category: 'Rail & Transfers',
    question: 'Can we book Haramain High-Speed Railway transfers between Makkah and Madinah?',
    answer:
      'Yes. We can configure Economy, Standard, Premium, or Customized Umrah itineraries with private coach transfers or Haramain high-speed rail tickets.',
  },
  {
    category: 'Custom & Groups',
    question: 'Do you arrange custom family or group Umrah departures?',
    answer:
      'Yes. Use the Umrah enquiry form to specify your departure airport, group size, preferred nights in Makkah and Madinah, and room sharing configuration.',
  },
  {
    category: 'Custom & Groups',
    question: 'Can I book a land-only Umrah package without international flights?',
    answer:
      'Yes. We organize both flight-inclusive Umrah packages from major international hubs and land-only packages covering Makkah and Madinah hotels, transfers, and visa guidance.',
  },
  {
    category: 'Visas & Requirements',
    question: 'What documents and Nusuk coordination are needed for an Umrah visa?',
    answer:
      'Pilgrims generally require a passport valid for at least 6 months, recent white-background passport photos, confirmed round-trip flight and Saudi hotel bookings, plus Nusuk app registration for Rawdah visit slots.',
  },
  {
    category: 'Hotels & Proximity',
    question: 'What is the difference between Quad, Triple, Double, and Family Suite configurations?',
    answer:
      'Double rooms accommodate 2 guests, Triple accommodates 3, and Quad accommodates 4 pilgrims sharing one room—reducing per-person hotel cost while keeping families together near the Haram.',
  },
  {
    category: 'Rail & Transfers',
    question: 'Are private GMC SUVs or wheelchair-accessible vehicles available for elderly pilgrims?',
    answer:
      'Yes. For families traveling with elderly parents or children, we can replace shared coaches with private air-conditioned GMC Yukon XL or H1 MPV transfers for Jeddah airport, Makkah, Madinah, and Ziyarat.',
  },
  {
    category: 'Visas & Requirements',
    question: 'How early should we request quotes for Ramadan or school-holiday Umrah travel?',
    answer:
      'Because Haram-courtyard hotels and Haramain rail seats sell out rapidly during Ramadan and winter/spring school breaks, we recommend requesting live supplier availability at least 6 to 10 weeks prior to departure.',
  },
];

const HARAMAIN_CORRIDORS = [
  {
    leg: 'Jeddah (JED) → Makkah',
    timing: '~55–75 mins via Haramain Rail or Private MPV',
    detail: 'Smooth airport meet-and-greet transfers directly from Terminal 1 into Makkah hotel zones.',
  },
  {
    leg: 'Makkah ↔ Madinah',
    timing: '~2 hrs 20 mins · Haramain High-Speed Train',
    detail: 'Air-conditioned coaches, family GMC SUVs, or high-speed rail seat bookings arranged on request.',
  },
  {
    leg: 'Madinah (MED) → Markazia Hotels',
    timing: '~25 mins direct transfer',
    detail: 'Hotels selected for realistic pedestrian access to the ladies and gents gates of Masjid an-Nabawi.',
  },
];

const UMRAH_BASE_BY_TIER: Record<string, number> = {
  Economy: 1190,
  Standard: 1690,
  Premium: 2650,
  Luxury: 4490,
  Customized: 1050,
  Family: 1590,
  Group: 1120,
};

export function UmrahPackagesPage() {
  const { umrahPackages } = useSiteData();
  const { setActiveTab, setUmrah, openWidget } = useBookingWidget();
  const { currency, formatPrice } = useCurrency();
  const [tierFilter, setTierFilter] = useState<string>('All');

  React.useEffect(() => {
    setActiveTab('umrah');
  }, [setActiveTab]);

  const tiers = ['All', 'Economy', 'Standard', 'Premium', 'Luxury', 'Customized', 'Family', 'Group'];

  const filteredPackages = umrahPackages.filter(
    (p) => tierFilter === 'All' || p.tier === tierFilter
  );

  return (
    <div>
      <SeoHead
        title="Umrah Packages (Economy to Luxury) | Decent Aviation"
        description="Thoughtfully structured Makkah and Madinah Umrah packages with verified Haram proximity, family rooms, Haramain rail options, and visa guidance."
        canonicalPath="/umrah-packages"
        keywords={['Umrah packages', 'Makkah Madinah hotels', 'Haramain rail Umrah', 'family Umrah package']}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Umrah Packages', path: '/umrah-packages' },
        ]}
        serviceSchema={{
          name: 'Umrah Packages & Pilgrim Coordination',
          serviceType: 'Makkah & Madinah Umrah Packages',
          description:
            'Economy, Standard, Premium, Luxury, Family, and Group Umrah stays with explicit Haram walking distances, Saudi transfers, and visa coordination.',
          areaServed: 'Makkah & Madinah, Saudi Arabia',
        }}
        itemList={{
          name: 'Umrah Package Tiers',
          items: umrahPackages.map((p) => ({
            name: p.title,
            path: '/umrah-packages',
            description: `${p.durationDays} nights · Makkah: ${p.makkahHotel}`,
          })),
        }}
        howTo={{
          name: 'How to Arrange an Umrah Package Quote',
          description: 'Transparent Umrah accommodation, flight, and ground transfer customization.',
          steps: [
            {
              name: 'Choose Package Tier & Departure Airport',
              text: 'Select Economy, Standard, Premium, Luxury, or Customized Umrah from any international or domestic departure airport.',
            },
            {
              name: 'Confirm Hotel Proximity & Transfers',
              text: 'Verify Makkah and Madinah hotel walking distances to the Haram courtyards plus rail or coach transport.',
            },
            {
              name: 'Verify Live Supplier Availability',
              text: 'Our Umrah desk confirms seasonal room allocations, inclusions, and written fare quotations.',
            },
          ],
        }}
        faqs={UMRAH_FAQS}
      />

      {/* Photographic Sanctuary Hero + Inline Umrah Enquiry */}
      <section className="relative z-20 bg-gradient-to-br from-[#0D1822] via-[#152434] to-[#1B2E42] text-white pt-[5.5rem] sm:pt-[6.25rem] md:pt-[7.75rem] lg:pt-[8rem] pb-8 sm:pb-10 lg:pb-12 overflow-x-clip">

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="text-xs font-semibold text-[#DEC17E]">Sacred Travel Specialists</div>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.12]">
              <SplitText text="Tailored Umrah Packages for Individuals, Families & Groups" />
            </h1>
            <p data-speakable="true" className="text-sm sm:text-base text-slate-200 leading-relaxed">
              From Economy 14-night stays to Premium Haram-courtyard suites in Makkah and Madinah, every itinerary
              lists transparent hotel distances, inclusions, and supplier-verified availability.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <UmrahSanctuaryArtwork city="Makkah" className="h-36 rounded-2xl border border-white/15" />
              <UmrahSanctuaryArtwork city="Madinah" className="h-36 rounded-2xl border border-white/15" />
            </div>
          </div>

          <div className="lg:col-span-6 relative z-10">
            <UniversalBookingWidget mode="inline" />
          </div>
        </div>
      </section>

      {/* Haramain Logistics Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        <BlurFade>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {HARAMAIN_CORRIDORS.map((item) => (
              <div
                key={item.leg}
                className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#8F6D25]">
                  <Train className="w-4 h-4 shrink-0" />
                  <span>{item.leg}</span>
                </div>
                <div className="text-sm font-semibold text-[#162636] tabular-nums">{item.timing}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </BlurFade>
      </section>

      {/* Packages Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#162636]">Umrah Package Options</h2>
            <p className="text-sm text-slate-600 mt-1">
              Availability status is shown transparently based on direct Saudi hotelier confirmation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
            {tiers.map((tier) => {
              const active = tierFilter === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className="relative px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  {active && (
                    <motion.span
                      layoutId="umrah-tier-active"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-lg bg-[#162636]"
                    />
                  )}
                  <span className={`relative z-10 ${active ? 'text-white' : 'text-slate-600 hover:text-[#162636]'}`}>
                    {tier}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredPackages.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
            <Compass className="w-8 h-8 text-[#8F6D25] mx-auto" />
            <h3 className="text-base font-semibold text-[#162636]">Custom {tierFilter} Umrah Planning</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Our Umrah desk builds custom {tierFilter.toLowerCase()} departures around your group size, preferred
              Haram distance, and travel dates.
            </p>
            <button
              type="button"
              onClick={() => openWidget('umrah')}
              className="px-4 py-2.5 rounded-xl bg-[#DEC17E] text-[#162636] text-xs font-semibold"
            >
              Request Custom {tierFilter} Quote
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredPackages.map((pkg) => {
              const baseUsd = UMRAH_BASE_BY_TIER[pkg.tier] ?? 1490;
              const convertedEstimate = formatPrice(baseUsd);
              return (
              <div
                key={pkg.id}
                className="relative bg-white border border-slate-200/90 rounded-2xl p-6 flex flex-col justify-between space-y-5 overflow-hidden hover:border-[#B68F3E] transition-colors"
              >
                {pkg.availabilityVerified && <BorderBeam />}
                <div className="relative z-10 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500 flex items-center gap-2">
                        <span className="font-semibold text-[#162636]">{pkg.tier} Umrah</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{pkg.durationDays} Nights</span>
                        <span aria-hidden="true">·</span>
                        <span>{pkg.flightIncluded ? 'Flight Included' : 'Land Only'}</span>
                      </div>
                      <h3 className="text-xl font-semibold text-[#162636] mt-1">{pkg.title}</h3>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-block font-mono text-xs font-bold text-[#162636] bg-[#FAF9F6] border border-slate-200 px-2.5 py-1 rounded-lg whitespace-nowrap tabular-nums">
                        From {convertedEstimate}
                      </span>
                      <div className="text-[10px] text-slate-500 mt-1">{pkg.priceDisplay}</div>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs py-4 border-y border-slate-100">
                    <div>
                      <dt className="font-semibold text-[#162636]">Makkah Accommodation</dt>
                      <dd className="text-slate-700 mt-0.5">{pkg.makkahHotel}</dd>
                      <dd className="text-slate-500 mt-0.5">Haram Distance: {pkg.makkahDistanceHaram}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#162636]">Madinah Accommodation</dt>
                      <dd className="text-slate-700 mt-0.5">{pkg.madinahHotel}</dd>
                      <dd className="text-slate-500 mt-0.5">Haram Distance: {pkg.madinahDistanceHaram}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#162636]">Departure &amp; Dates</dt>
                      <dd className="text-slate-600 mt-0.5">{pkg.departureCity}</dd>
                      <dd className="text-slate-500">{pkg.departureDate}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#162636]">Transport &amp; Meals</dt>
                      <dd className="text-slate-600 mt-0.5">{pkg.transport}</dd>
                      <dd className="text-slate-500">{pkg.mealPlan}</dd>
                    </div>
                  </dl>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <div className="font-semibold text-[#162636] mb-1.5">What’s Included</div>
                      <ul className="space-y-1 text-slate-600">
                        {pkg.included.map((item) => (
                          <li key={item} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="font-semibold text-[#162636] mb-1.5">What’s Excluded</div>
                      <ul className="space-y-1 text-slate-500">
                        {pkg.excluded.map((item) => (
                          <li key={item} className="flex items-start gap-1.5">
                            <XCircle className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-xs">
                    <ShieldCheck
                      className={`w-4 h-4 shrink-0 ${
                        pkg.availabilityVerified ? 'text-[#16A34A]' : 'text-amber-600'
                      }`}
                    />
                    <span className={pkg.availabilityVerified ? 'text-[#16A34A] font-semibold' : 'text-slate-600'}>
                      {pkg.availabilityVerified ? 'Supplier Verified' : 'Verify on Enquiry'} · {pkg.availabilityNote}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <button
                          type="button"
                          className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-[#162636] hover:border-[#B68F3E] whitespace-nowrap"
                        >
                          Package Dossier
                        </button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>{pkg.title}</DialogTitle>
                          <DialogDescription>
                            {pkg.tier} Umrah · {pkg.durationDays} Nights · {pkg.flightIncluded ? 'Flight Included' : 'Land Only'}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-3 text-xs text-slate-600 pt-2">
                          <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#FAF9F6] border border-slate-200">
                            <div>
                              <span className="font-bold text-[#162636] block">Makkah</span>
                              <span>{pkg.makkahHotel}</span>
                              <span className="block text-slate-500">{pkg.makkahDistanceHaram}</span>
                            </div>
                            <div>
                              <span className="font-bold text-[#162636] block">Madinah</span>
                              <span>{pkg.madinahHotel}</span>
                              <span className="block text-slate-500">{pkg.madinahDistanceHaram}</span>
                            </div>
                          </div>
                          <div>
                            <div className="font-bold text-[#162636] mb-1">Indicative Per-Pilgrim Benchmark ({currency})</div>
                            <p className="font-mono font-semibold text-[#8F6D25] tabular-nums">
                              From {convertedEstimate} · {pkg.priceDisplay}
                            </p>
                          </div>
                          <div>
                            <div className="font-bold text-[#162636] mb-1">Transport &amp; Meals</div>
                            <p>{pkg.transport} · {pkg.mealPlan}</p>
                          </div>
                          <div>
                            <div className="font-bold text-[#162636] mb-1">Included Services</div>
                            <ul className="list-disc pl-4 space-y-1">
                              {pkg.included.map((i) => (
                                <li key={i}>{i}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                    <button
                      type="button"
                      onClick={() => {
                        setUmrah((p) => ({
                          ...p,
                          packageOption:
                            pkg.tier === 'Economy'
                              ? 'Economy Umrah'
                              : pkg.tier === 'Standard'
                              ? 'Standard Umrah'
                              : pkg.tier === 'Premium'
                              ? 'Premium Umrah'
                              : pkg.tier === 'Luxury'
                              ? 'Luxury Umrah'
                              : 'Customized Umrah',
                          duration: `${pkg.durationDays} Nights`,
                          makkahPreference: pkg.makkahHotel,
                          madinahPreference: pkg.madinahHotel,
                          budgetRange: `From ${convertedEstimate} (${currency})`,
                        }));
                        openWidget('umrah');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[#DEC17E] text-[#162636] text-xs font-semibold hover:bg-[#CEA858] whitespace-nowrap"
                    >
                      Enquire for This Package
                    </button>
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </section>

      <AccordionFaqSection
        eyebrow="Umrah Planning Knowledge Base"
        heading="Umrah Package & Logistics FAQs"
        subtitle="Clear guidance on hotel distances, Haramain rail transfers, Nusuk coordination, and custom family packages."
        faqs={UMRAH_FAQS}
        ctaLabel="Request Umrah Quote"
        onCtaClick={() => openWidget('umrah')}
      />
    </div>
  );
}
