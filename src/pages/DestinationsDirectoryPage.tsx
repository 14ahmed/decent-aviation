import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Globe2, Search } from 'lucide-react';
import { SeoHead } from '../features/seo/SeoHead.tsx';
import { AeoFaqSection } from '../features/seo/AeoFaqSection.tsx';
import {
  CONCIERGE_HERO_IMAGES,
  COUNTRY_IMAGE_MAP,
  DestinationArtwork,
  EditorialHeroBackdrop,
  getDestinationIsoCode,
  hasCountryPhoto,
} from '../components/ScenicArtwork.tsx';
import { DestinationsInteractiveMap } from '../features/destinations/DestinationsInteractiveMap.tsx';
import { SplitText } from '../shared/ui/react-bits.tsx';
import { useSiteData } from '../context/SiteDataContext.tsx';

const DIRECTORY_FAQS = [
  {
    question: 'How many countries are covered in the Decent Aviation directory?',
    answer:
      'Our directory covers 45 international destinations across Asia, English-speaking hubs (UK, USA, Canada, Australia, New Zealand), 17 Schengen Europe states, and key Middle East & Africa corridors.',
  },
  {
    question: 'What information is included on each country destination page?',
    answer:
      'Every destination guide includes current visa categories, official government immigration links, interactive document checklists, primary arrival airport codes, multi-day D3 itinerary maps, and dynamic packing lists.',
  },
  {
    question: 'Can I request flights to domestic airports beyond the main capital?',
    answer:
      'Yes. While destination cards highlight primary international gateways, our flight search widget indexes 6,074 international and domestic IATA airports worldwide.',
  },
];

export function DestinationsDirectoryPage() {
  const { destinations } = useSiteData();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [region, setRegion] = useState<'all' | 'asian' | 'english' | 'schengen' | 'middle_east_other'>('all');

  useEffect(() => {
    const paramQ = searchParams.get('q') || '';
    if (paramQ !== query) {
      setQuery(paramQ);
    }
  }, [searchParams]);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    const next = new URLSearchParams(searchParams);
    if (val.trim()) {
      next.set('q', val);
    } else {
      next.delete('q');
    }
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = destinations.filter((d) => {
      const matchRegion = region === 'all' || d.region === region;
      const matchQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.capital.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q);
      return matchRegion && matchQuery;
    });
    return [...list].sort((a, b) => {
      const aHasPhoto = Boolean(COUNTRY_IMAGE_MAP[a.slug]) ? 0 : 1;
      const bHasPhoto = Boolean(COUNTRY_IMAGE_MAP[b.slug]) ? 0 : 1;
      return aHasPhoto - bHasPhoto;
    });
  }, [destinations, query, region]);

  const regionLabels: Record<string, string> = {
    asian: 'Asian Destinations',
    english: 'English-Speaking Destinations',
    schengen: 'Schengen Europe',
    middle_east_other: 'Middle East & Africa',
  };

  return (
    <div>
      <SeoHead
        title="45 Destination Travel & Visa Guides | Decent Aviation"
        description="Explore 45 country travel guides with visa requirements, official portals, primary airport codes, interactive routes, and hotel zones worldwide."
        canonicalPath="/destinations"
        keywords={[
          'international travel destinations',
          'visa guides 45 countries',
          'Schengen visa checklist',
          'arrival airport directory',
        ]}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Destinations', path: '/destinations' },
        ]}
        itemList={{
          name: 'International Destination & Visa Guides',
          items: destinations.map((d) => ({
            name: d.name,
            path: d.urlPath,
            description: d.tagline,
          })),
        }}
        faqs={DIRECTORY_FAQS}
      />

      <section className="relative bg-[#0D1822] text-white pt-[6rem] sm:pt-[6.75rem] md:pt-[8.25rem] lg:pt-[9rem] pb-12 lg:pb-16 overflow-x-clip">
        <EditorialHeroBackdrop
          imageSrc={CONCIERGE_HERO_IMAGES.home}
          alt="International travel destinations and aerial skyline view"
          scrimClass="from-[#0D1822]/92 via-[#121F2C]/84 to-[#162636]/68"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="text-xs font-semibold text-[#DEC17E]">Global Country Dossiers</div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight max-w-3xl leading-[1.1]">
            <SplitText text="International Destinations & Visa Directory" />
          </h1>
          <p data-speakable="true" className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Every destination guide pairs current visa categories and official government portal links with interactive
            document checklists, arrival airport hubs, route maps, and packing preparation tools.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search country, capital, or region"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search country, capital, or region..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-base sm:text-sm bg-white border border-slate-200 rounded-xl"
            />
          </div>
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: `All (${destinations.length})` },
              { id: 'asian', label: 'Asia (15)' },
              { id: 'english', label: 'English-Speaking (5)' },
              { id: 'schengen', label: 'Schengen (17)' },
              { id: 'middle_east_other', label: 'Middle East & Africa (8)' },
            ].map((tab) => {
              const active = region === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRegion(tab.id as typeof region)}
                  className="relative min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {active && (
                    <motion.span
                      layoutId="dest-region-active"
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

        <DestinationsInteractiveMap
          allDestinations={destinations}
          filteredDestinations={filtered}
          activeRegion={region}
        />

        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
            <Globe2 className="w-8 h-8 text-[#8F6D25] mx-auto" />
            <div className="text-base font-semibold text-[#162636]">No matching destination found</div>
            <p className="text-xs text-slate-500">Try clearing your search filter to view all 45 destinations.</p>
          </div>
        ) : (
          <div className="space-y-10">
            {filtered.some((d) => hasCountryPhoto(d.slug)) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {filtered
                  .filter((d) => hasCountryPhoto(d.slug))
                  .map((d) => (
                    <Link
                      key={d.slug}
                      to={d.urlPath}
                      className="cv-auto-card group bg-white border border-slate-200/90 rounded-2xl overflow-hidden hover:border-[#B68F3E] hover:shadow-[0_14px_30px_-14px_rgba(14,25,36,0.14)] transition-all flex flex-col"
                    >
                      <DestinationArtwork
                        slug={d.slug}
                        theme={d.visualTheme}
                        label={d.name}
                        subtitle={`${regionLabels[d.region]} · ${d.capital}`}
                        className="aspect-[4/3] w-full"
                      />
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <div className="text-xs font-semibold text-[#8F6D25]">{d.tagline}</div>
                          <p className="text-xs sm:text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                            {d.heroSummary}
                          </p>
                        </div>
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                          <span className="font-mono text-slate-500 tabular-nums">
                            {d.flightInfo.arrivalAirports.map((a) => a.code).join(' · ')}
                          </span>
                          <span className="font-semibold text-[#162636] group-hover:text-[#8F6D25] inline-flex items-center gap-1">
                            Open Guide <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
              </div>
            )}

            {filtered.some((d) => !hasCountryPhoto(d.slug)) && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-b border-slate-200/80 pb-3">
                  <h2 className="text-lg sm:text-xl font-bold text-[#162636]">
                    Additional Country &amp; Multi-Country Guides
                  </h2>
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    {filtered.filter((d) => !hasCountryPhoto(d.slug)).length} dossiers
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filtered
                    .filter((d) => !hasCountryPhoto(d.slug))
                    .map((d) => (
                      <Link
                        key={d.slug}
                        to={d.urlPath}
                        className="cv-auto-card group bg-white border border-slate-200/90 rounded-2xl p-5 hover:border-[#B68F3E] hover:shadow-[0_12px_26px_-14px_rgba(14,25,36,0.14)] transition-all flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="text-base font-display font-bold text-[#162636] group-hover:text-[#8F6D25] transition-colors truncate">
                                {d.name}
                              </div>
                              <div className="text-xs text-slate-500 truncate mt-0.5">
                                {regionLabels[d.region]} · {d.capital}
                              </div>
                            </div>
                            <span className="shrink-0 w-10 h-10 rounded-xl bg-[#162636] text-[#DEC17E] font-mono text-xs font-semibold flex items-center justify-center tracking-wider">
                              {getDestinationIsoCode(d.slug, d.name)}
                            </span>
                          </div>
                          <div className="text-xs font-semibold text-[#8F6D25]">{d.tagline}</div>
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {d.heroSummary}
                          </p>
                        </div>
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                          <span className="font-mono text-slate-500 tabular-nums">
                            {d.flightInfo.arrivalAirports.map((a) => a.code).join(' · ')}
                          </span>
                          <span className="font-semibold text-[#162636] group-hover:text-[#8F6D25] inline-flex items-center gap-1">
                            Open Guide <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </Link>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <AeoFaqSection
        heading="Destination Directory Questions"
        subtitle="Guidance on visa checklists, multi-country routes, and global airport coverage."
        faqs={DIRECTORY_FAQS}
      />
    </div>
  );
}
