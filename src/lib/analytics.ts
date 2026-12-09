export const COOKIE_CONSENT_KEY = 'pwt_cookie_consent';
export const CONSENT_UPDATED_EVENT = 'dav-consent-updated';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let gaInitialized = false;

export function hasAnalyticsConsent(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(COOKIE_CONSENT_KEY) === 'accepted';
  } catch {
    return false;
  }
}

export function initConsentGatedAnalytics(): void {
  if (typeof window === 'undefined' || gaInitialized) return;
  const measurementId = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim();
  if (!measurementId || !/^G-[A-Z0-9]+$/i.test(measurementId)) return;
  if (!hasAnalyticsConsent()) return;

  gaInitialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { anonymize_ip: true });

  const existing = document.querySelector(`script[data-ga-id="${measurementId}"]`);
  if (!existing) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.setAttribute('data-ga-id', measurementId);
    document.head.appendChild(script);
  }
}

export function forwardAnalyticsEvent(type: string, label: string, path: string): void {
  if (typeof window === 'undefined') return;
  initConsentGatedAnalytics();
  if (typeof window.gtag === 'function' && hasAnalyticsConsent()) {
    window.gtag('event', type, {
      event_label: label,
      page_path: path,
    });
  }
}
