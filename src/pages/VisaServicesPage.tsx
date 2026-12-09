import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, FileCheck2, Info, ShieldAlert } from 'lucide-react';
import { SeoHead } from '../features/seo/SeoHead.tsx';
import { AccordionFaqSection, type AccordionFaqItem } from '../components/AccordionFaqSection.tsx';
import {
  CONCIERGE_HERO_IMAGES,
  COUNTRY_IMAGE_MAP,
  DestinationArtwork,
  EditorialHeroBackdrop,
  getDestinationIsoCode,
  hasCountryPhoto,
} from '../components/ScenicArtwork.tsx';
import { UniversalBookingWidget } from '../features/booking/UniversalBookingWidget.tsx';
import { useSiteData } from '../context/SiteDataContext.tsx';
import { useBookingWidget } from '../features/booking/BookingWidgetContext.tsx';
import { useCurrency } from '../context/CurrencyContext.tsx';
import { SplitText, SpotlightCard } from '../shared/ui/react-bits.tsx';
import { BlurFade } from '../shared/ui/magic-ui.tsx';
import { Button } from '../shared/ui/button.tsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../shared/ui/dialog.tsx';

const VISA_FAQS: AccordionFaqItem[] = [
  {
    category: 'Fees & Policies',
    question: 'Are visa consultancy fees separate from government embassy fees?',
    answer:
      'Yes. We clearly separate Decent Aviation advisory and file preparation charges from statutory government embassy fees and optional VFS/TLS/BLS biometric center costs.',
  },
  {
    category: 'Schengen & Multi-Country',
    question: 'Which country should I apply to for a multi-country Schengen visit visa?',
    answer:
      'Under Schengen rules, you must apply through the embassy or visa center of your main destination (longest stay in nights) or, if equal nights, your first country of entry.',
  },
  {
    category: 'Compliance & Timelines',
    question: 'Does Decent Aviation promise guaranteed visa approvals or faster embassy slots?',
    answer:
      'Never. No agency can guarantee visa issuance or appointment speed; final entry decisions belong exclusively to the destination country embassy or immigration department.',
  },
  {
    category: 'Tickets & Timelines',
    question: 'Should I buy non-refundable flight tickets before my visa is decided?',
    answer:
      'Embassies commonly advise against purchasing non-refundable tickets prior to approval. We prepare clean flight itineraries aligned with your intended travel window.',
  },
  {
    category: 'Documents & Finances',
    question: 'How many months of bank statements and passport validity do embassies usually require?',
    answer:
      'Most embassies and Schengen consulates require 3 to 6 months of signed bank statements alongside a passport valid for at least 6 months beyond your planned return date with two blank pages.',
  },
  {
    category: 'Fees & Policies',
    question: 'Are government embassy and biometric center fees refundable if a visa is refused?',
    answer:
      'No. Statutory consular fees and third-party biometric center service charges (such as VFS Global, TLScontact, or BLS) cover application processing and remain non-refundable regardless of outcome.',
  },
  {
    category: 'Documents & Finances',
    question: 'Can I apply for a tourist or business visa from my country of residence instead of my home country?',
    answer:
      'In most jurisdictions yes, provided you hold a valid long-term residence permit, work visa, or student card in your country of residence that covers your intended travel dates.',
  },
  {
    category: 'Schengen & Multi-Country',
    question: 'Do Schengen and certain destination visas require travel medical insurance upfront?',
    answer:
      'Yes. Schengen Type-C applications strictly mandate travel health coverage of at least EUR 30,000 valid across all Schengen states for the entire stay, including emergency repatriation.',
  },
];

export function VisaServicesPage() {
  const { destinations } = useSiteData();
  const { setActiveTab, setVisa, openWidget } = useBookingWidget();
  const { formatPrice } = useCurrency();
  const [regionFilter, setRegionFilter] = useState<'all' | 'asian' | 'english' | 'schengen' | 'middle_east_other'>('all');

  React.useEffect(() => {
    setActiveTab('visa');
  }, [setActiveTab]);

  const filtered = React.useMemo(
    () =>
      destinations
        .filter((d) => regionFilter === 'all' || d.region === regionFilter)
        .sort((a, b) => (COUNTRY_IMAGE_MAP[a.slug] ? 0 : 1) - (COUNTRY_IMAGE_MAP[b.slug] ? 0 : 1)),
    [destinations, regionFilter]
  );

  const visaServicesList = [
    'International visa consultancy',
    'Tourist visas',
    'Visit visas',
    'Business visas',
    'Family visas',
    'Student visas',
    'Work visas where offered',
    'Document preparation',
    'Application assistance',
    'Appointment assistance where available',
    'Travel itinerary assistance',
  ];

  return (
    <div>
      <SeoHead
        title="Global Visa Consultancy & Guides | Decent Aviation"
        description="Structured visa consultancy for UK, USA, Canada, Australia, Schengen Europe, Malaysia, Japan, Turkey, and 45+ destinations with transparent fee guidance."
        canonicalPath="/visa-services"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Visa Services', path: '/visa-services' },
        ]}
        serviceSchema={{
          name: 'International Visa Consultancy & Documentation',
          serviceType: 'Visa Preparation & Travel Itinerary Advisory',
          description:
            'Country-specific document checklists, application drafting, cover letter preparation, and transparent embassy vs consultancy fee guidance across 45+ destinations.',
        }}
        howTo={{
          name: 'How Visa Documentation Support Works at Decent Aviation',
          description: 'Transparent 3-part fee structure and application checklist preparation.',
          steps: [
            {
              name: 'Nationality & Purpose Assessment',
              text: 'Review passport eligibility, travel purpose, and official destination portal criteria.',
            },
            {
              name: 'Checklist & Form Preparation',
              text: 'Assemble supporting financial, employment, flight itinerary, and hotel booking documents.',
            },
            {
              name: 'Official Submission Guidance',
              text: 'Review itemized government visa fees and biometric VAC center submission steps.',
            },
          ],
        }}
        faqs={VISA_FAQS}
      />

      {/* Photographic Visa Desk Hero */}
      <section className="relative z-20 bg-[#0D1822] text-white pt-[5.5rem] sm:pt-[6.25rem] md:pt-[7.75rem] lg:pt-[8rem] pb-8 sm:pb-10 lg:pb-12 overflow-x-clip">
        <EditorialHeroBackdrop
          imageSrc={CONCIERGE_HERO_IMAGES.visa}
          alt="Leather travel document folio with boarding pass and visa dossier on travertine desk"
          scrimClass="from-[#0D1822]/92 via-[#121F2C]/84 to-[#162636]/64"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="text-xs font-semibold text-[#DEC17E]">Visa Consultancy Desk</div>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.12]">
              <SplitText text="Global Visa Consultancy & Documentation Support" />
            </h1>
            <p data-speakable="true" className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Every passport nationality faces distinct embassy rules. We organize accurate country-specific document
              checklists, application forms, and itinerary files without misleading promises.
            </p>

            <div className="p-4 rounded-2xl bg-[#0D1822]/70 backdrop-blur-sm border border-white/15 text-xs text-slate-100 space-y-2">
              <div className="font-semibold text-[#DEC17E] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Important Immigration Compliance Notice</span>
              </div>
              <p className="leading-relaxed">
                Decent Aviation never promises visa approval, guaranteed processing timelines, or guaranteed embassy
                appointment slots. Final entry clearance decisions rest solely with the relevant government authority.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 relative z-10">
            <UniversalBookingWidget mode="inline" />
          </div>
        </div>
      </section>

      {/* Transparent Fee Distinction */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#162636]">Transparent Visa Fee Structure</h2>
          <Dialog>
            <DialogTrigger asChild>
              <Button type="button" variant="outline" size="sm">
                <Info className="w-3.5 h-3.5" />
                <span>Compare Statutory vs Agency Fees</span>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Embassy &amp; Consultancy Fee Policy</DialogTitle>
                <DialogDescription>
                  Decent Aviation separates official government charges from consultancy service fees on every written quote.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-xs text-slate-600 pt-2">
                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-slate-200">
                  <div className="font-bold text-[#162636]">1. Official Government Consular Fee</div>
                  <p className="mt-1">Paid directly to the embassy, consulate, or eVisa portal according to published statutory tariffs.</p>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-slate-200">
                  <div className="font-bold text-[#162636]">2. Authorized VAC Biometrics &amp; Courier</div>
                  <p className="mt-1">VFS Global, TLScontact, or BLS service charges vary by country and optional courier dispatch.</p>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-slate-200">
                  <div className="font-bold text-[#162636]">3. Decent Aviation Documentation Advisory</div>
                  <p className="mt-1">Fixed advisory fee for checklist review, application drafting, and itinerary preparation prior to submission.</p>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <BlurFade>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                num: `01 · Consultancy Fees (From ${formatPrice(95)})`,
                title: 'Agency Advisory & Preparation',
                desc: 'Covers checklist auditing, online form drafting, cover letter structuring, and itinerary alignment. Quoted transparently before engagement.',
              },
              {
                num: '02 · Government Fees',
                title: 'Official Embassy / Consular Charges',
                desc: 'Mandatory statutory visa fees set by the destination government (e.g., UKVI, US MRV, Schengen Type-C, IRCC) paid directly or itemized clearly.',
              },
              {
                num: '03 · Third-Party Charges',
                title: 'VAC, Courier & Insurance Costs',
                desc: 'Optional biometric center charges (VFS Global, TLScontact, BLS), medical exams, certified translations, and Schengen travel insurance.',
              },
            ].map((tier) => (
              <SpotlightCard key={tier.num} className="p-6 space-y-2">
                <div className="text-xs font-mono font-semibold text-[#8F6D25]">{tier.num}</div>
                <h3 className="text-base font-semibold text-[#162636]">{tier.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{tier.desc}</p>
              </SpotlightCard>
            ))}
          </div>
        </BlurFade>
      </section>

      {/* Visa Consultancy Scope */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <h2 className="text-2xl sm:text-3xl font-semibold text-[#162636] mb-6">Visa Categories &amp; Consultancy Scope</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {visaServicesList.map((item) => (
            <div key={item} className="bg-white border border-slate-200/90 rounded-xl p-4 flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#8F6D25] shrink-0" />
              <span className="text-sm font-medium text-[#162332]">{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Country Selector */}
      <section className="bg-white border-t border-slate-200/80 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#162636]">Country-Specific Visa Guides</h2>
              <p className="text-sm text-slate-600 mt-1">
                Select any destination below to review official portals, required documents, and latest update dates.
              </p>
            </div>
            <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 bg-[#FAF9F6] p-1 rounded-xl border border-slate-200 overflow-x-auto no-scrollbar">
              {[
                { id: 'all', label: `All (${destinations.length})` },
                { id: 'asian', label: 'Asia' },
                { id: 'english', label: 'English-Speaking' },
                { id: 'schengen', label: 'Schengen' },
                { id: 'middle_east_other', label: 'Middle East & Africa' },
              ].map((tab) => {
                const active = regionFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRegionFilter(tab.id as typeof regionFilter)}
                    className="relative min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {active && (
                      <motion.span
                        layoutId="visa-region-active"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-lg bg-[#162636]"
                      />
                    )}
                    <span className={`relative z-10 ${active ? 'text-white' : 'text-slate-600 hover:text-[#162636]'}`}>
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-8">
            {filtered.some((d) => hasCountryPhoto(d.slug)) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {filtered
                  .filter((d) => hasCountryPhoto(d.slug))
                  .map((dest) => (
                    <div
                      key={dest.slug}
                      className="cv-auto-card group rounded-2xl border border-slate-200/90 bg-[#FAF9F6]/70 overflow-hidden flex flex-col justify-between hover:border-[#B68F3E] hover:shadow-[0_14px_30px_-14px_rgba(14,25,36,0.12)] transition-all"
                    >
                      <Link to={dest.urlPath} className="block">
                        <DestinationArtwork
                          slug={dest.slug}
                          theme={dest.visualTheme}
                          label={dest.name}
                          subtitle={dest.capital}
                          className="aspect-[16/10] w-full"
                        />
                      </Link>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                              {dest.flightInfo.arrivalAirports
                                .map((a) => a.code)
                                .slice(0, 3)
                                .join(' · ')}
                            </span>
                            <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                              Updated <time dateTime={dest.visaInfo.lastUpdated}>{dest.visaInfo.lastUpdated}</time>
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                            {dest.visaInfo.summary}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/70">
                          <Link
                            to={dest.urlPath}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#162636] hover:text-[#8F6D25]"
                          >
                            <FileCheck2 className="w-3.5 h-3.5" />
                            <span>View Visa Checklist</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setVisa((p) => ({ ...p, destinationCountry: dest.name }));
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="text-xs font-semibold text-[#8F6D25] hover:text-[#162636]"
                          >
                            Enquire
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {filtered.some((d) => !hasCountryPhoto(d.slug)) && (
              <div className="space-y-3.5">
                <div className="flex items-baseline justify-between border-b border-slate-200/80 pb-2.5">
                  <h3 className="text-base font-bold text-[#162636]">Additional Country Visa Checklists</h3>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    {filtered.filter((d) => !hasCountryPhoto(d.slug)).length} checklists
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filtered
                    .filter((d) => !hasCountryPhoto(d.slug))
                    .map((dest) => (
                      <div
                        key={dest.slug}
                        className="cv-auto-card group rounded-2xl border border-slate-200/90 bg-[#FAF9F6]/70 p-4 flex flex-col justify-between gap-3 hover:border-[#B68F3E] hover:shadow-[0_12px_24px_-14px_rgba(14,25,36,0.12)] transition-all"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-3">
                            <Link to={dest.urlPath} className="min-w-0">
                              <div className="text-sm font-display font-bold text-[#162636] group-hover:text-[#8F6D25] truncate">
                                {dest.name}
                              </div>
                              <div className="text-xs text-slate-500 truncate">{dest.capital}</div>
                            </Link>
                            <span className="shrink-0 w-9 h-9 rounded-lg bg-[#162636] text-[#DEC17E] font-mono text-[11px] font-semibold flex items-center justify-center tracking-wider">
                              {getDestinationIsoCode(dest.slug, dest.name)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 tabular-nums">
                            <span>
                              {dest.flightInfo.arrivalAirports
                                .map((a) => a.code)
                                .slice(0, 3)
                                .join(' · ')}
                            </span>
                            <span>
                              Updated <time dateTime={dest.visaInfo.lastUpdated}>{dest.visaInfo.lastUpdated}</time>
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {dest.visaInfo.summary}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/70">
                          <Link
                            to={dest.urlPath}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#162636] hover:text-[#8F6D25]"
                          >
                            <FileCheck2 className="w-3.5 h-3.5" />
                            <span>View Visa Checklist</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setVisa((p) => ({ ...p, destinationCountry: dest.name }));
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="text-xs font-semibold text-[#8F6D25] hover:text-[#162636]"
                          >
                            Enquire
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center gap-2 text-xs text-slate-500">
            <Info className="w-4 h-4 text-[#8F6D25] shrink-0" />
            <span>
              Visa regulations change frequently by passport nationality. Always cross-check official embassy portals
              linked on each country page.
            </span>
          </div>
        </div>
      </section>

      <AccordionFaqSection
        eyebrow="Visa Advisory Knowledge Base"
        heading="Visa Consultancy & Documentation FAQs"
        subtitle="Transparent guidance on fee breakdown, Schengen rules, financial checklists, and appointment neutrality."
        faqs={VISA_FAQS}
        ctaLabel="Check Visa Requirements"
        onCtaClick={() => openWidget('visa')}
      />
    </div>
  );
}
