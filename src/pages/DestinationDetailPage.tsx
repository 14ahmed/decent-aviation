import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckSquare,
  ChevronRight,
  ExternalLink,
  Globe2,
  MapPin,
  Plane,
  ShieldAlert,
  Square,
} from 'lucide-react';
import { SeoHead, normalizeSeoDescription } from '../features/seo/SeoHead.tsx';
import { AeoFaqSection } from '../features/seo/AeoFaqSection.tsx';
import {
  COUNTRY_IMAGE_MAP,
  DestinationArtwork,
  EditorialHeroBackdrop,
  getDestinationIsoCode,
  hasCountryPhoto,
} from '../components/ScenicArtwork.tsx';
import { ProposedItineraryTimeline } from '../components/ProposedItineraryTimeline.tsx';
import { PackingPrepChecklist } from '../components/PackingPrepChecklist.tsx';
import { useSiteData } from '../context/SiteDataContext.tsx';
import { useBookingWidget } from '../features/booking/BookingWidgetContext.tsx';

export function DestinationDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { destinations } = useSiteData();
  const { openWidget } = useBookingWidget();
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  const dest = destinations.find((d) => d.slug === slug);

  if (!dest) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <SeoHead
          title="Destination Not Found | Decent Aviation"
          description="The requested country guide was not found. Browse all 45 destination visa, flight, and hotel guides on Decent Aviation."
          noindex
        />
        <h1 className="text-2xl font-semibold text-[#162636]">Destination Guide Not Found</h1>
        <p className="text-sm text-slate-600">
          The requested country guide could not be located. Browse our full directory of 45 international
          destinations.
        </p>
        <Link
          to="/destinations"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#162636] text-white text-sm font-semibold"
        >
          View All Destinations
        </Link>
      </div>
    );
  }

  const related = destinations
    .filter((d) => d.region === dest.region && d.slug !== dest.slug)
    .sort((a, b) => (hasCountryPhoto(a.slug) ? 0 : 1) - (hasCountryPhoto(b.slug) ? 0 : 1))
    .slice(0, 4);

  const primaryAirport = dest.flightInfo.arrivalAirports[0];
  const destOgImage = COUNTRY_IMAGE_MAP[dest.slug];
  const hasPhoto = Boolean(destOgImage);
  const normalizedDesc = normalizeSeoDescription(
    dest.seo.description,
    `Explore flights to ${dest.capital}, required visa documents, official portals, and hotel areas with Decent Aviation.`
  );

  return (
    <div>
      <SeoHead
        title={dest.seo.title}
        description={normalizedDesc}
        canonicalPath={dest.urlPath}
        ogImage={destOgImage}
        keywords={dest.seo.keywords}
        dateModified={dest.visaInfo.lastUpdated}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Destinations', path: '/destinations' },
          { name: dest.name, path: dest.urlPath },
        ]}
        destinationSchema={{
          name: dest.name,
          description: dest.heroSummary,
          capital: dest.capital,
          officialPortalUrl: dest.visaInfo.officialPortalUrl,
          dateModified: dest.visaInfo.lastUpdated,
          attractions: dest.travelGuide.attractions,
        }}
        faqs={dest.faqs}
      />

      {/* Breadcrumbs */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-1.5 text-xs text-slate-500 overflow-x-auto whitespace-nowrap">
          <Link to="/" className="hover:text-[#162636]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <Link to="/destinations" className="hover:text-[#162636]">Destinations</Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="font-semibold text-[#162636]">{dest.name}</span>
        </div>
      </div>

      {/* Section 1: Editorial Country Hero */}
      <section className="relative bg-gradient-to-br from-[#0D1822] via-[#152434] to-[#0E2A4A] text-white py-12 lg:py-16 overflow-x-clip">
        {destOgImage && (
          <EditorialHeroBackdrop
            imageSrc={destOgImage}
            alt={`${dest.name} atmospheric travel landscape`}
            scrimClass="from-[#0D1822]/94 via-[#121F2C]/85 to-[#162636]/70"
          />
        )}

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-semibold text-[#DEC17E]">{dest.tagline}</div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1]">
              {dest.name} Travel, Flights &amp; Visa Guide
            </h1>
            <p data-speakable="true" className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
              {dest.heroSummary}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openWidget('visa', { destination: dest.name })}
                className="px-5 py-3 rounded-xl bg-[#DEC17E] text-[#162636] text-sm font-semibold hover:bg-[#CEA858] transition-colors whitespace-nowrap"
              >
                Apply for Visa Assistance
              </button>
              <button
                type="button"
                onClick={() =>
                  openWidget('flights', {
                    toAirport: primaryAirport ? `${primaryAirport.city} (${primaryAirport.code})` : dest.name,
                  })
                }
                className="px-5 py-3 rounded-xl border border-white/25 bg-[#121F2C]/60 backdrop-blur-sm text-white text-sm font-semibold hover:bg-white/15 transition-colors whitespace-nowrap"
              >
                Book Flights to {dest.name}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            {hasPhoto ? (
              <DestinationArtwork
                slug={dest.slug}
                theme={dest.visualTheme}
                label={dest.name}
                subtitle={`${dest.capital} · ${dest.currency}`}
                className="aspect-[4/3] w-full rounded-2xl border border-white/15 shadow-lg"
                priority={true}
              />
            ) : (
              <div className="rounded-2xl border border-white/15 bg-[#121F2C]/80 p-6 space-y-5 shadow-lg">
                <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#DEC17E]">
                      Verified Country Brief
                    </div>
                    <div className="text-xl font-display font-bold text-white mt-1">{dest.name}</div>
                  </div>
                  <span className="shrink-0 w-11 h-11 rounded-xl bg-white/10 border border-white/15 text-[#DEC17E] font-mono text-sm font-semibold flex items-center justify-center tracking-wider">
                    {getDestinationIsoCode(dest.slug, dest.name)}
                  </span>
                </div>
                <dl className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <dt className="text-slate-400">Capital</dt>
                    <dd className="text-sm font-semibold text-white mt-0.5">{dest.capital}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Currency</dt>
                    <dd className="text-sm font-semibold text-white mt-0.5">{dest.currency}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Key Gateways</dt>
                    <dd className="font-mono text-sm font-semibold text-white mt-0.5 tabular-nums">
                      {dest.flightInfo.arrivalAirports.map((a) => a.code).slice(0, 4).join(' · ')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Visa Checklist Updated</dt>
                    <dd className="font-mono text-sm font-semibold text-white mt-0.5 tabular-nums">
                      {dest.visaInfo.lastUpdated}
                    </dd>
                  </div>
                </dl>
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
                  <span>{dest.flightInfo.arrivalAirports.length} international arrival hubs</span>
                  <span className="font-mono text-[#DEC17E]">
                    {dest.visaInfo.visaTypes.length} visa{' '}
                    {dest.visaInfo.visaTypes.length === 1 ? 'category' : 'categories'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* Section 2: Visa Information */}
        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="text-xs font-semibold text-[#8F6D25]">Immigration &amp; Entry Details</div>
              <h2 className="text-2xl font-semibold text-[#162636] mt-0.5">{dest.name} Visa Information</h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-[#8F6D25]" />
              <span>
                Last Updated: <time dateTime={dest.visaInfo.lastUpdated}>{dest.visaInfo.lastUpdated}</time>
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{dest.visaInfo.summary}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs py-4 border-y border-slate-100">
            <div className="space-y-1">
              <div className="font-semibold text-[#162636] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <span>Nationality Variation Notice</span>
              </div>
              <p className="text-slate-600 leading-relaxed">{dest.visaInfo.nationalityNote}</p>
            </div>
            <div className="space-y-1">
              <div className="font-semibold text-[#162636]">Fee &amp; Approval Transparency</div>
              <p className="text-slate-600 leading-relaxed">{dest.visaInfo.feeStructureNote}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dest.visaInfo.visaTypes.map((vt) => (
              <div key={vt.type} className="p-5 rounded-xl border border-slate-200 bg-[#FAF9F6] space-y-2">
                <h3 className="text-base font-semibold text-[#162636]">{vt.type}</h3>
                <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                  <span>Validity: <strong className="text-[#162332]">{vt.validity}</strong></span>
                  <span aria-hidden="true">·</span>
                  <span>Stay: <strong className="text-[#162332]">{vt.stayDuration}</strong></span>
                </div>
                <p className="text-xs text-slate-600">
                  <strong>Processing:</strong> {vt.processingInfo}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong>Procedure:</strong> {vt.procedure}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="space-y-1">
              <a
                href={dest.visaInfo.officialPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#162636] hover:text-[#8F6D25] underline underline-offset-4"
              >
                <span>Official Source: {dest.visaInfo.officialPortalName}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <p className="text-[11px] text-slate-500">
                Reviewed by Decent Aviation Visa Advisory Desk · Updated{' '}
                <time dateTime={dest.visaInfo.lastUpdated}>{dest.visaInfo.lastUpdated}</time>
              </p>
            </div>
            <button
              type="button"
              onClick={() => openWidget('visa', { destination: dest.name })}
              className="px-4 py-2.5 rounded-xl bg-[#162636] text-white text-xs font-semibold hover:bg-[#1E3246]"
            >
              Request Visa Assessment
            </button>
          </div>
        </section>

        {/* Section 3: Interactive Required Documents Checklist */}
        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-4">
          <div>
            <div className="text-xs font-semibold text-[#8F6D25]">Preparation Checklist</div>
            <h2 className="text-2xl font-semibold text-[#162636] mt-0.5">
              Required Documents for {dest.name}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Track your application file readiness below. Additional documents may apply depending on passport nationality.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            {dest.requiredDocuments.map((doc) => {
              const checked = Boolean(checkedDocs[doc]);
              return (
                <button
                  key={doc}
                  type="button"
                  onClick={() => setCheckedDocs((p) => ({ ...p, [doc]: !checked }))}
                  className={`text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 ${
                    checked
                      ? 'bg-[#FAF9F6] border-[#B68F3E] text-[#162636]'
                      : 'bg-white border-slate-200 text-[#162332] hover:border-slate-300'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <span className={`text-xs sm:text-sm ${checked ? 'line-through text-slate-500' : ''}`}>
                    {doc}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 4 & 5: Flight Information & Hotels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-[#8F6D25]">Aviation Connections</div>
                  <h2 className="text-xl font-semibold text-[#162636]">Flights to {dest.name}</h2>
                </div>
                <Plane className="w-5 h-5 text-[#162636]" />
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{dest.flightInfo.routingNote}</p>
              <div>
                <div className="text-xs font-semibold text-[#162636] mb-2">Primary Arrival Airports</div>
                <div className="divide-y divide-slate-100 border-y border-slate-100">
                  {dest.flightInfo.arrivalAirports.map((a) => (
                    <div
                      key={a.code}
                      className="flex items-center justify-between py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[#162636]">{a.city}</span>
                        <span className="text-slate-500"> · {a.name}</span>
                      </div>
                      <span className="font-mono font-bold text-[#162636]">{a.code}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-xs text-slate-600">
                <strong>Popular Departures:</strong> {dest.flightInfo.popularDepartures.join(', ')}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                openWidget('flights', {
                  toAirport: primaryAirport ? `${primaryAirport.city} (${primaryAirport.code})` : dest.name,
                })
              }
              className="w-full py-2.5 rounded-xl bg-[#162636] text-white text-xs font-semibold hover:bg-[#1E3246]"
            >
              Request Flight Quote to {dest.name}
            </button>
          </section>

          <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-[#8F6D25]">Accommodation</div>
                  <h2 className="text-xl font-semibold text-[#162636]">Hotels &amp; Stays in {dest.name}</h2>
                </div>
                <Building2 className="w-5 h-5 text-[#162636]" />
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {dest.accommodationInfo.guidance}
              </p>
              <div className="pt-2 border-t border-slate-100">
                <div className="text-xs font-semibold text-[#162636] mb-1">Popular Areas &amp; Cities</div>
                <p className="text-xs sm:text-sm text-slate-700">
                  {dest.accommodationInfo.popularCities.join(' · ')}
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#162636] mb-1">Hotel Categories</div>
                <p className="text-xs sm:text-sm text-slate-700">
                  {dest.accommodationInfo.categories.join(' · ')} (Budget, Family, 4-Star, 5-Star &amp; Luxury)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openWidget('hotels', { destination: dest.name })}
              className="w-full py-2.5 rounded-xl bg-[#DEC17E] text-[#162636] text-xs font-semibold hover:bg-[#CEA858]"
            >
              Enquire for {dest.name} Hotels
            </button>
          </section>
        </div>

        {/* Section 5.5: Proposed Travel Itinerary */}
        <ProposedItineraryTimeline dest={dest} />

        {/* Section 6: 7-Point Travel Guide */}
        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-6">
          <div>
            <div className="text-xs font-semibold text-[#8F6D25]">Destination Brief</div>
            <h2 className="text-2xl font-semibold text-[#162636]">{dest.name} Travel Guide</h2>
          </div>

          <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-xs py-4 border-y border-slate-100">
            <div>
              <dt className="font-semibold text-[#162636] mb-1">Capital &amp; Currency</dt>
              <dd className="text-slate-700">{dest.capital}</dd>
              <dd className="text-slate-500 mt-0.5">{dest.currency}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#162636] mb-1">Language &amp; Time Zone</dt>
              <dd className="text-slate-700">{dest.language}</dd>
              <dd className="text-slate-500 mt-0.5">{dest.timeZone}</dd>
            </div>
            <div className="lg:col-span-2">
              <dt className="font-semibold text-[#162636] mb-1">Best Time to Visit</dt>
              <dd className="text-slate-700 leading-relaxed">{dest.bestTimeToVisit}</dd>
            </div>
          </dl>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-[#162636] mb-1.5 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#8F6D25]" />
                  <span>Popular Tourist Attractions</span>
                </h3>
                <ul className="space-y-1 text-slate-600 text-xs sm:text-sm list-disc pl-5">
                  {dest.travelGuide.attractions.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-[#162636] mb-1">Local Transportation</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {dest.travelGuide.localTransport}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-[#162636] mb-1">Weather Overview</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{dest.travelGuide.weather}</p>
              </div>
              <div>
                <h3 className="font-semibold text-[#162636] mb-1">Cultural Information</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {dest.travelGuide.culturalInfo}
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-[#162636] mb-1">Practical Travel Tips</h3>
                <ul className="space-y-1 text-slate-600 text-xs sm:text-sm list-disc pl-5">
                  {dest.travelGuide.travelTips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6.5: Dynamic Packing & Prep Checklist */}
        <PackingPrepChecklist dest={dest} />
      </div>

      {/* Section 7: FAQs */}
      <AeoFaqSection
        heading={`${dest.name} Frequently Asked Questions`}
        subtitle="Key questions on entry formalities, airport routing, and travel planning."
        faqs={dest.faqs}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-14 space-y-12">
        {/* Section 8: Contact CTA */}
        <section className="bg-[#162636] text-white rounded-2xl p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-semibold">Planning Your Trip to {dest.name}?</h2>
            <p className="text-sm text-slate-200">
              Coordinate flights, visa checklists, and hotel reservations seamlessly with our destination specialists.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openWidget('visa', { destination: dest.name })}
              className="px-4 py-2.5 rounded-xl bg-[#DEC17E] text-[#162636] text-xs sm:text-sm font-semibold hover:bg-[#CEA858] whitespace-nowrap"
            >
              Apply for Visa Assistance
            </button>
            <button
              type="button"
              onClick={() =>
                openWidget('flights', {
                  toAirport: primaryAirport ? `${primaryAirport.city} (${primaryAirport.code})` : dest.name,
                })
              }
              className="px-4 py-2.5 rounded-xl bg-white text-[#162636] text-xs sm:text-sm font-semibold hover:bg-slate-100 whitespace-nowrap"
            >
              Book Your Flight
            </button>
            <Link
              to="/contact"
              className="px-4 py-2.5 rounded-xl border border-white/25 text-white text-xs sm:text-sm font-semibold hover:bg-white/10 whitespace-nowrap"
            >
              Request Travel Assistance
            </Link>
          </div>
        </section>

        {/* Internal Linking to Related Destinations */}
        {related.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#162636] flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-[#8F6D25]" />
                <span>Explore Nearby &amp; Related Destinations</span>
              </h2>
              <Link to="/destinations" className="text-xs font-semibold text-[#162636] hover:text-[#8F6D25]">
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  to={r.urlPath}
                  className="group bg-white border border-slate-200/90 rounded-2xl overflow-hidden hover:border-[#B68F3E] transition-colors flex flex-col justify-between"
                >
                  <DestinationArtwork
                    slug={r.slug}
                    theme={r.visualTheme}
                    label={r.name}
                    subtitle={r.capital}
                    className="aspect-[4/3] w-full"
                  />
                  <div className="p-3.5 flex items-center justify-between gap-2 text-xs font-semibold text-[#162636] group-hover:text-[#8F6D25]">
                    <span className="truncate">{r.tagline}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
