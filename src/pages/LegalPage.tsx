import React from 'react';
import { SeoHead } from '../features/seo/SeoHead.tsx';
import { useSiteData } from '../context/SiteDataContext.tsx';

interface LegalPageProps {
  type: 'privacy' | 'terms' | 'refund' | 'cookie';
}

export function LegalPage({ type }: LegalPageProps) {
  const { siteSettings } = useSiteData();

  const contentMap = {
    privacy: {
      title: 'Privacy Policy',
      path: '/privacy-policy',
      sections: [
        {
          h: '1. Information We Collect',
          p: `${siteSettings.companyName} collects only information voluntarily submitted through our booking and enquiry workflows—such as traveller names, contact details, itinerary preferences, and supporting documentation required for visa or travel preparation.`,
        },
        {
          h: '2. Access Restrictions & Passport Data',
          p: 'Sensitive passport numbers and supporting immigration records are restricted strictly to authorized Visa Consultants, Flight Agents, and Administrators on a need-to-know basis.',
        },
        {
          h: '3. Data Retention & Contact',
          p: `For data access or deletion requests, email ${siteSettings.email}.`,
        },
      ],
    },
    terms: {
      title: 'Terms and Conditions',
      path: '/terms-and-conditions',
      sections: [
        {
          h: '1. Quote-Based Advisory & Ticketing',
          p: 'All flight itineraries, hotel quotations, and Umrah packages are subject to supplier verification and carrier fare rules at the moment of ticketing.',
        },
        {
          h: '2. Visa Consultancy Disclaimer',
          p: `${siteSettings.companyName} provides document organization and application guidance only. We never guarantee visa issuance, processing speed, or embassy appointment availability.`,
        },
        {
          h: '3. Traveller Responsibilities',
          p: 'Travellers are responsible for verifying passport validity (minimum 6 months for most destinations), transit rules, and health requirements prior to departure.',
        },
      ],
    },
    refund: {
      title: 'Refund and Cancellation Policy',
      path: '/refund-policy',
      sections: [
        {
          h: '1. Airline Fare & Hotel Rules',
          p: 'Refundability and date-change penalties on flight tickets and hotel bookings are governed strictly by the issuing airline tariff or hotel supplier policy disclosed prior to payment.',
        },
        {
          h: '2. Government & VAC Visa Fees',
          p: 'Statutory embassy fees, VFS/TLS/BLS biometric service charges, and government e-Visa charges are non-refundable once submitted to the authority, regardless of application outcome.',
        },
        {
          h: '3. Consultancy Fees',
          p: 'Consultancy fees cover completed advisory and preparation work; partial refunds prior to file preparation may be requested in writing.',
        },
      ],
    },
    cookie: {
      title: 'Cookie Policy',
      path: '/cookie-policy',
      sections: [
        {
          h: '1. Essential Functional Storage',
          p: 'We store minimal browser preferences (such as your cookie acknowledgement and active booking widget selections) to preserve continuity as you browse destination pages.',
        },
        {
          h: '2. Privacy-Conscious Analytics',
          p: 'Usage counters help us identify popular travel destinations and service enquiries without selling personal browsing profiles to third parties.',
        },
      ],
    },
  };

  const doc = contentMap[type];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <SeoHead
        title={`${doc.title} | ${siteSettings.companyName}`}
        description={`Read the ${doc.title} for ${siteSettings.companyName}, covering travel quote terms, visa advisory disclosures, and traveller data privacy.`}
        canonicalPath={doc.path}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: doc.title, path: doc.path },
        ]}
      />
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-10 space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <div className="text-xs font-semibold text-[#8F6D25]">{siteSettings.companyName}</div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#162636] mt-1">{doc.title}</h1>
        </div>
        <div className="space-y-6">
          {doc.sections.map((s) => (
            <section key={s.h} className="space-y-1.5">
              <h2 className="text-base font-semibold text-[#162636]">{s.h}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{s.p}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
