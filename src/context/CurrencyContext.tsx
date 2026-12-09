import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, X } from 'lucide-react';

export type CurrencyCode =
  | 'PKR'
  | 'USD'
  | 'AED'
  | 'SAR'
  | 'GBP'
  | 'EUR'
  | 'CAD'
  | 'AUD';

export interface CurrencyConfig {
  code: CurrencyCode;
  /** Formatted prefix used across price tags (e.g. "PKR ", "$") */
  symbol: string;
  /** Compact native mark shown in switcher tiles and triggers */
  shortSymbol: string;
  label: string;
  countryName: string;
  regionHint: string;
  /** Approximate reference conversion multiplier relative to 1 USD for indicative pricing guides */
  rateFromUsd: number;
  roundStep: number;
}

export const SUPPORTED_CURRENCIES: CurrencyConfig[] = [
  {
    code: 'PKR',
    symbol: 'PKR ',
    shortSymbol: '₨',
    label: 'Pakistani Rupee',
    countryName: 'Pakistan',
    regionHint: 'Default',
    rateFromUsd: 278.5,
    roundStep: 500,
  },
  {
    code: 'USD',
    symbol: '$',
    shortSymbol: '$',
    label: 'US Dollar',
    countryName: 'United States',
    regionHint: 'International',
    rateFromUsd: 1,
    roundStep: 5,
  },
  {
    code: 'AED',
    symbol: 'AED ',
    shortSymbol: 'د.إ',
    label: 'UAE Dirham',
    countryName: 'United Arab Emirates',
    regionHint: 'Dubai Hub',
    rateFromUsd: 3.6725,
    roundStep: 10,
  },
  {
    code: 'SAR',
    symbol: 'SAR ',
    shortSymbol: '﷼',
    label: 'Saudi Riyal',
    countryName: 'Saudi Arabia',
    regionHint: 'Umrah / KSA',
    rateFromUsd: 3.75,
    roundStep: 10,
  },
  {
    code: 'GBP',
    symbol: '£',
    shortSymbol: '£',
    label: 'British Pound',
    countryName: 'United Kingdom',
    regionHint: 'UK Desk',
    rateFromUsd: 0.79,
    roundStep: 5,
  },
  {
    code: 'EUR',
    symbol: '€',
    shortSymbol: '€',
    label: 'Euro',
    countryName: 'Eurozone',
    regionHint: 'Schengen',
    rateFromUsd: 0.92,
    roundStep: 5,
  },
  {
    code: 'CAD',
    symbol: 'CAD ',
    shortSymbol: 'C$',
    label: 'Canadian Dollar',
    countryName: 'Canada',
    regionHint: 'North America',
    rateFromUsd: 1.39,
    roundStep: 5,
  },
  {
    code: 'AUD',
    symbol: 'AUD ',
    shortSymbol: 'A$',
    label: 'Australian Dollar',
    countryName: 'Australia',
    regionHint: 'Oceania',
    rateFromUsd: 1.53,
    roundStep: 5,
  },
];

const CURRENCY_MAP = Object.fromEntries(
  SUPPORTED_CURRENCIES.map((c) => [c.code, c])
) as Record<CurrencyCode, CurrencyConfig>;

const STORAGE_KEY = 'pwt_preferred_currency_v2';
export const DEFAULT_CURRENCY: CurrencyCode = 'PKR';

export function formatUsdExchangeRate(cfg: CurrencyConfig): string {
  if (cfg.code === 'USD') return 'Base · $1 = PKR 278.5';
  const decimals = cfg.rateFromUsd >= 100 ? 1 : 2;
  return `1 USD ≈ ${cfg.rateFromUsd.toFixed(decimals)} ${cfg.code}`;
}

interface CurrencyToastState {
  code: CurrencyCode;
  id: number;
}

interface CurrencyContextValue {
  currency: CurrencyCode;
  currencyConfig: CurrencyConfig;
  currencies: CurrencyConfig[];
  setCurrency: (code: CurrencyCode) => void;
  convertFromUsd: (usdAmount: number, targetCode?: CurrencyCode) => number;
  formatPrice: (
    usdAmount: number,
    options?: { prefix?: string; suffix?: string; targetCode?: CurrencyCode }
  ) => string;
  formatRange: (minUsd: number, maxUsd: number, suffix?: string) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

function readInitialCurrency(): CurrencyCode {
  if (typeof window === 'undefined') return DEFAULT_CURRENCY;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as CurrencyCode | null;
    if (saved && saved in CURRENCY_MAP) return saved;
  } catch {
    // ignore storage restriction
  }
  return DEFAULT_CURRENCY;
}

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(readInitialCurrency);
  const [toast, setToast] = useState<CurrencyToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const setCurrency = useCallback((code: CurrencyCode) => {
    if (!(code in CURRENCY_MAP)) return;
    setCurrencyState((prev) => {
      if (prev !== code && typeof window !== 'undefined') {
        if (toastTimerRef.current !== null) {
          window.clearTimeout(toastTimerRef.current);
        }
        setToast({ code, id: Date.now() });
        toastTimerRef.current = window.setTimeout(() => {
          setToast(null);
          toastTimerRef.current = null;
        }, 2400);
      }
      return code;
    });
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // ignore storage restriction
    }
  }, []);

  // Sync currency seamlessly across open multi-page browser tabs
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue && e.newValue in CURRENCY_MAP) {
        setCurrencyState(e.newValue as CurrencyCode);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const currencyConfig = CURRENCY_MAP[currency] || CURRENCY_MAP[DEFAULT_CURRENCY];

  const convertFromUsd = useCallback(
    (usdAmount: number, targetCode?: CurrencyCode) => {
      const cfg = CURRENCY_MAP[targetCode || currency] || CURRENCY_MAP[DEFAULT_CURRENCY];
      const raw = usdAmount * cfg.rateFromUsd;
      if (cfg.code === 'USD') return Math.round(raw);
      return Math.max(cfg.roundStep, Math.round(raw / cfg.roundStep) * cfg.roundStep);
    },
    [currency]
  );

  const formatPrice = useCallback(
    (
      usdAmount: number,
      options?: { prefix?: string; suffix?: string; targetCode?: CurrencyCode }
    ) => {
      const cfg = options?.targetCode
        ? CURRENCY_MAP[options.targetCode] || currencyConfig
        : currencyConfig;
      const amount = convertFromUsd(usdAmount, cfg.code);
      const formattedNum = amount.toLocaleString('en-US');
      return `${options?.prefix ?? ''}${cfg.symbol}${formattedNum}${options?.suffix ?? ''}`;
    },
    [currencyConfig, convertFromUsd]
  );

  const formatRange = useCallback(
    (minUsd: number, maxUsd: number, suffix = '') => {
      const cfg = currencyConfig;
      const minVal = convertFromUsd(minUsd, cfg.code).toLocaleString('en-US');
      const maxVal = convertFromUsd(maxUsd, cfg.code).toLocaleString('en-US');
      return `${cfg.symbol}${minVal} – ${cfg.symbol}${maxVal}${suffix}`;
    },
    [currencyConfig, convertFromUsd]
  );

  const value = useMemo(
    () => ({
      currency,
      currencyConfig,
      currencies: SUPPORTED_CURRENCIES,
      setCurrency,
      convertFromUsd,
      formatPrice,
      formatRange,
    }),
    [currency, currencyConfig, setCurrency, convertFromUsd, formatPrice, formatRange]
  );

  const toastCfg = toast ? CURRENCY_MAP[toast.code] : null;

  return (
    <CurrencyContext.Provider value={value}>
      {children}
      {typeof document !== 'undefined' &&
        toast &&
        toastCfg &&
        createPortal(
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-5 left-3 right-3 sm:right-auto sm:left-5 z-[85] pointer-events-none flex justify-center sm:justify-start"
          >
            <div className="pointer-events-auto inline-flex items-center gap-3 pl-3.5 pr-2.5 py-2.5 rounded-xl bg-[#121F2C]/96 text-white border border-[#DEC17E]/30 backdrop-blur-xl shadow-[0_18px_40px_-14px_rgba(4,12,24,0.72)] max-w-sm dav-dropdown-up">
              <span className="w-6 h-6 rounded-lg bg-[#DEC17E]/20 text-[#DEC17E] inline-flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
              </span>
              <div className="min-w-0 text-left">
                <p className="text-xs font-semibold text-white truncate">
                  Display currency:{' '}
                  <span className="font-mono text-[#F4E5BE]">{toastCfg.code}</span>
                  <span className="text-white/45 font-normal"> · </span>
                  <span className="text-slate-200 font-medium">{toastCfg.label}</span>
                </p>
                <p className="text-[11px] font-mono tabular-nums text-[#DEC17E]/85 leading-tight mt-0.5">
                  {formatUsdExchangeRate(toastCfg)}
                </p>
              </div>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss currency notice"
                className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>,
          document.body
        )}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used inside CurrencyProvider');
  return ctx;
}
