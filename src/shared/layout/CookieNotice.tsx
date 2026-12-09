import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CONSENT_UPDATED_EVENT,
  COOKIE_CONSENT_KEY,
  initConsentGatedAnalytics,
} from '../../lib/analytics.ts';

export function CookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = window.localStorage.getItem(COOKIE_CONSENT_KEY);
      if (!consent) {
        setVisible(true);
      } else if (consent === 'accepted') {
        initConsentGatedAnalytics();
      }
    } catch {
      setVisible(false);
    }
  }, []);

  if (!visible) return null;

  const accept = (choice: 'accepted' | 'essential_only') => {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, choice);
    } catch {
      // ignore storage failure
    }
    if (choice === 'accepted') {
      initConsentGatedAnalytics();
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(CONSENT_UPDATED_EVENT, { detail: choice }));
    }
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-[4.75rem] left-3 right-3 sm:right-auto sm:bottom-4 sm:left-4 z-20 sm:max-w-xs bg-[#121F2C]/96 backdrop-blur-md border border-[#DEC17E]/30 rounded-2xl shadow-[0_18px_40px_-14px_rgba(7,15,24,0.55)] p-3.5 sm:p-4 text-xs text-[#E5ECF4]"
    >
      <p className="leading-relaxed text-[#CBD5E1]">
        Decent Aviation uses essential storage for quote &amp; currency preferences and optional privacy-safe analytics.{' '}
        <Link
          to="/cookie-policy"
          className="text-[#F4E5BE] font-semibold underline underline-offset-2 hover:text-white"
        >
          Cookie Policy
        </Link>
        .
      </p>
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => accept('accepted')}
          className="dav-gold-btn px-3.5 min-h-[36px] py-1.5 rounded-lg text-xs font-bold cursor-pointer"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => accept('essential_only')}
          className="px-3.5 min-h-[36px] py-1.5 rounded-lg border border-white/20 text-[#E5ECF4] font-medium hover:bg-white/10 transition-colors cursor-pointer"
        >
          Essential Only
        </button>
      </div>
    </div>
  );
}
