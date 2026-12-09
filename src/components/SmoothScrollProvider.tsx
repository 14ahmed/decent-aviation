import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import type Lenis from 'lenis';

interface SmoothScrollContextValue {
  scrollToTop: () => void;
  scrollToTopImmediate: () => void;
  scrollToTarget: (target: string | number) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollToTop: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
  scrollToTopImmediate: () => window.scrollTo(0, 0),
  scrollToTarget: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarseTouch = window.matchMedia('(pointer: coarse)').matches;
    const isNarrowViewport = window.innerWidth < 1024;

    // Keep native high-refresh scrolling on touch/mobile devices and avoid downloading Lenis
    if (prefersReduced || isCoarseTouch || isNarrowViewport) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    void import('lenis').then(({ default: LenisCtor }) => {
      if (cancelled) return;

      const lenis = new LenisCtor({
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
        prevent: (node) => Boolean(node.closest('[data-lenis-prevent]')),
      });
      lenisRef.current = lenis;
      document.documentElement.classList.add('lenis-smooth');

      // Only track direct body children (Radix dialog portals mount directly on body)
      // and coalesce state checks to avoid running querySelector on every DOM mutation.
      let isStopped = false;
      let dialogCheckRaf = 0;
      const scheduleDialogCheck = () => {
        if (dialogCheckRaf) return;
        dialogCheckRaf = requestAnimationFrame(() => {
          dialogCheckRaf = 0;
          const hasOpenDialog = Boolean(document.querySelector('[role="dialog"][data-state="open"]'));
          if (hasOpenDialog !== isStopped) {
            isStopped = hasOpenDialog;
            if (hasOpenDialog) {
              lenis.stop();
            } else {
              lenis.start();
            }
          }
        });
      };

      const mutationObserver = new MutationObserver(scheduleDialogCheck);
      mutationObserver.observe(document.body, {
        childList: true,
        subtree: false,
      });

      // Coalesce body ResizeObserver callbacks to once per animation frame
      let resizeRaf = 0;
      const resizeObserver = new ResizeObserver(() => {
        if (resizeRaf) return;
        resizeRaf = requestAnimationFrame(() => {
          resizeRaf = 0;
          lenis.resize();
        });
      });
      resizeObserver.observe(document.body);

      let rafId = 0;
      const raf = (time: number) => {
        if (document.hidden) {
          rafId = 0;
          return;
        }
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };

      const onVisibilityChange = () => {
        if (document.hidden) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        } else if (!rafId) {
          rafId = requestAnimationFrame(raf);
        }
      };
      document.addEventListener('visibilitychange', onVisibilityChange);
      rafId = requestAnimationFrame(raf);

      cleanup = () => {
        cancelAnimationFrame(rafId);
        cancelAnimationFrame(dialogCheckRaf);
        cancelAnimationFrame(resizeRaf);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        mutationObserver.disconnect();
        resizeObserver.disconnect();
        document.documentElement.classList.remove('lenis-smooth');
        lenis.destroy();
        if (lenisRef.current === lenis) {
          lenisRef.current = null;
        }
      };
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.0 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const scrollToTopImmediate = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, []);

  const scrollToTarget = useCallback((target: string | number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 0.95 });
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'smooth' });
    } else {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const value = useMemo(
    () => ({ scrollToTop, scrollToTopImmediate, scrollToTarget }),
    [scrollToTop, scrollToTopImmediate, scrollToTarget]
  );

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>;
}
