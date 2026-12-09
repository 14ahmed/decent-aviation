import React from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../features/seo/SeoHead.tsx';

export function NotFoundPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
      <SeoHead
        title="Page Not Found | Decent Aviation"
        description="The requested page or travel guide was not found on Decent Aviation. Return home or browse our 45+ country guides."
        noindex
      />
      <h1 className="text-3xl font-bold text-[#1E3246]">Page Not Found</h1>
      <p className="text-sm text-slate-600">
        The travel guide or page you requested could not be found. Explore our destinations or return home.
      </p>
      <div className="flex items-center justify-center gap-3">
        <Link
          to="/"
          className="px-5 py-2.5 rounded-lg bg-[#1E3246] text-white text-sm font-semibold hover:bg-[#162636] transition-colors"
        >
          Go to Homepage
        </Link>
        <Link
          to="/destinations"
          className="px-5 py-2.5 rounded-lg border border-slate-200 text-[#1E3246] text-sm font-semibold hover:bg-slate-50 transition-colors"
        >
          Browse Destinations
        </Link>
      </div>
    </div>
  );
}
