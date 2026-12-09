const routeLoaders: Record<string, () => Promise<unknown>> = {
  '/': () => import('../../pages/HomePage.tsx'),
  '/flights': () => import('../../pages/FlightsPage.tsx'),
  '/flight-booking': () => import('../../pages/FlightsPage.tsx'),
  '/visa-services': () => import('../../pages/VisaServicesPage.tsx'),
  '/umrah-packages': () => import('../../pages/UmrahPackagesPage.tsx'),
  '/hotel-booking': () => import('../../pages/HotelBookingPage.tsx'),
  '/destinations': () => import('../../pages/DestinationsDirectoryPage.tsx'),
  '/destination-detail': () => import('../../pages/DestinationDetailPage.tsx'),
  '/blog': () => import('../../pages/BlogPage.tsx'),
  '/about': () => import('../../pages/AboutPage.tsx'),
  '/contact': () => import('../../pages/ContactPage.tsx'),
  '/legal': () => import('../../pages/LegalPage.tsx'),
  '/privacy-policy': () => import('../../pages/LegalPage.tsx'),
  '/terms-and-conditions': () => import('../../pages/LegalPage.tsx'),
  '/refund-policy': () => import('../../pages/LegalPage.tsx'),
  '/cookie-policy': () => import('../../pages/LegalPage.tsx'),
};

const prefetched = new Set<string>();

export function prefetchRoute(path: string): void {
  const normalized = path.length > 1 ? path.replace(/\/+$/, '') : path;
  const key = normalized.startsWith('/destinations/')
    ? '/destination-detail'
    : normalized.startsWith('/blog/')
      ? '/blog'
      : normalized;
  if (prefetched.has(key)) return;
  const loader = routeLoaders[key];
  if (!loader) return;
  prefetched.add(key);
  void loader().catch(() => {
    prefetched.delete(key);
  });
}
