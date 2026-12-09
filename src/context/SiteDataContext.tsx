import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { localStore } from '../services/localStore.ts';
import type {
  BlogPost,
  DestinationData,
  HotelShowcaseItem,
  SiteSettings,
  TestimonialItem,
  TravelPackageItem,
  UmrahPackage,
} from '../types/travel.ts';

interface SiteDataContextValue {
  siteSettings: SiteSettings;
  destinations: DestinationData[];
  umrahPackages: UmrahPackage[];
  hotels: HotelShowcaseItem[];
  featuredPackages: TravelPackageItem[];
  blogPosts: BlogPost[];
  testimonials: TestimonialItem[];
  loading: boolean;
  refreshSiteData: () => Promise<void>;
  trackEvent: (type: string, label: string, path?: string) => void;
  getWhatsappLink: (message: string) => string;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [bootstrap, setBootstrap] = useState(() => localStore.getBootstrapData());

  const refreshSiteData = useCallback(async () => {
    setBootstrap(localStore.getBootstrapData());
  }, []);

  const trackEvent = useCallback((type: string, label: string, path?: string) => {
    localStore.trackEvent(type, label, path || (typeof window !== 'undefined' ? window.location.pathname : '/'));
  }, []);

  const getWhatsappLink = useCallback(
    (message: string) => {
      const digits = bootstrap.siteSettings.whatsappNumber.replace(/[^\d]/g, '');
      return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
    },
    [bootstrap.siteSettings.whatsappNumber]
  );

  const value = useMemo<SiteDataContextValue>(
    () => ({
      siteSettings: bootstrap.siteSettings,
      destinations: bootstrap.destinations,
      umrahPackages: bootstrap.umrahPackages,
      hotels: bootstrap.hotels,
      featuredPackages: bootstrap.featuredPackages,
      blogPosts: bootstrap.blogPosts,
      testimonials: bootstrap.testimonials,
      loading: false,
      refreshSiteData,
      trackEvent,
      getWhatsappLink,
    }),
    [bootstrap, refreshSiteData, trackEvent, getWhatsappLink]
  );

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used inside SiteDataProvider');
  return ctx;
}
