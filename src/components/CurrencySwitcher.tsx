import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Check, ChevronDown, X } from 'lucide-react';
import {
  CurrencyCode,
  CurrencyConfig,
  formatUsdExchangeRate,
  useCurrency,
} from '../context/CurrencyContext.tsx';
import {
  DropdownPlacement,
  computeDropdownPlacement,
  isMobileViewport,
} from '../shared/lib/dropdownPlacement.ts';

/**
 * Crisp geometric vector flags rendered identically across Windows, macOS,
 * Linux, iOS, and Android (avoids regional-indicator emoji rendering bugs).
 */
export function CurrencyFlag({
  code,
  size = 'md',
  className = '',
}: {
  code: CurrencyCode;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizeClass =
    size === 'xs'
      ? 'w-[16px] h-[12px] rounded-[2.5px]'
      : size === 'sm'
        ? 'w-[18px] h-[13px] rounded-[3px]'
        : size === 'lg'
          ? 'w-[24px] h-[17px] rounded-[4px]'
          : 'w-[20px] h-[14px] rounded-[3px]';

  return (
    <svg
      viewBox="0 0 24 17"
      fill="none"
      aria-hidden="true"
      className={`inline-block shrink-0 overflow-hidden ring-1 ring-black/15 shadow-[0_1px_1.5px_rgba(0,0,0,0.08)] ${sizeClass} ${className}`}
    >
      {code === 'USD' && (
        <>
          <rect width="24" height="17" fill="#FFFFFF" />
          <rect y="0" width="24" height="1.5" fill="#B22234" />
          <rect y="2.6" width="24" height="1.5" fill="#B22234" />
          <rect y="5.2" width="24" height="1.5" fill="#B22234" />
          <rect y="7.8" width="24" height="1.5" fill="#B22234" />
          <rect y="10.4" width="24" height="1.5" fill="#B22234" />
          <rect y="13" width="24" height="1.5" fill="#B22234" />
          <rect y="15.5" width="24" height="1.5" fill="#B22234" />
          <rect width="10.5" height="9.3" fill="#1E3A7A" />
          <circle cx="2.3" cy="2.3" r="0.65" fill="#FFFFFF" />
          <circle cx="5.2" cy="2.3" r="0.65" fill="#FFFFFF" />
          <circle cx="8.1" cy="2.3" r="0.65" fill="#FFFFFF" />
          <circle cx="3.75" cy="4.65" r="0.65" fill="#FFFFFF" />
          <circle cx="6.65" cy="4.65" r="0.65" fill="#FFFFFF" />
          <circle cx="2.3" cy="7" r="0.65" fill="#FFFFFF" />
          <circle cx="5.2" cy="7" r="0.65" fill="#FFFFFF" />
          <circle cx="8.1" cy="7" r="0.65" fill="#FFFFFF" />
        </>
      )}

      {code === 'PKR' && (
        <>
          <rect width="24" height="17" fill="#01411C" />
          <rect width="6.2" height="17" fill="#FFFFFF" />
          <circle cx="15" cy="8.5" r="4.4" fill="#FFFFFF" />
          <circle cx="16.4" cy="7.6" r="3.6" fill="#01411C" />
          <polygon
            points="17.3,5.2 17.7,6.3 18.8,6.3 17.9,6.95 18.25,8.05 17.3,7.38 16.35,8.05 16.7,6.95 15.8,6.3 16.9,6.3"
            fill="#FFFFFF"
          />
        </>
      )}

      {code === 'AED' && (
        <>
          <rect width="24" height="5.67" y="0" fill="#00732F" />
          <rect width="24" height="5.67" y="5.67" fill="#FFFFFF" />
          <rect width="24" height="5.67" y="11.33" fill="#111827" />
          <rect width="6.2" height="17" fill="#CE1126" />
        </>
      )}

      {code === 'SAR' && (
        <>
          <rect width="24" height="17" fill="#006C35" />
          <path
            d="M5.5 6.8h13M6.8 5.1h3.2M11.6 5.1h5.6M6.2 8.7h11.6"
            stroke="#FFFFFF"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path d="M6.2 12.1h10.8" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
          <path
            d="M16.2 11.3l1.4 0.8-1.4 0.8"
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {code === 'GBP' && (
        <>
          <rect width="24" height="17" fill="#012169" />
          <path d="M0 0L24 17M24 0L0 17" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M0 0L24 17M24 0L0 17" stroke="#C8102E" strokeWidth="1.4" />
          <path d="M12 0V17M0 8.5H24" stroke="#FFFFFF" strokeWidth="4.8" />
          <path d="M12 0V17M0 8.5H24" stroke="#C8102E" strokeWidth="2.8" />
        </>
      )}

      {code === 'EUR' && (
        <>
          <rect width="24" height="17" fill="#003399" />
          <circle cx="12" cy="3.6" r="0.72" fill="#FFCC00" />
          <circle cx="14.45" cy="4.25" r="0.72" fill="#FFCC00" />
          <circle cx="16.25" cy="6.05" r="0.72" fill="#FFCC00" />
          <circle cx="16.9" cy="8.5" r="0.72" fill="#FFCC00" />
          <circle cx="16.25" cy="10.95" r="0.72" fill="#FFCC00" />
          <circle cx="14.45" cy="12.75" r="0.72" fill="#FFCC00" />
          <circle cx="12" cy="13.4" r="0.72" fill="#FFCC00" />
          <circle cx="9.55" cy="12.75" r="0.72" fill="#FFCC00" />
          <circle cx="7.75" cy="10.95" r="0.72" fill="#FFCC00" />
          <circle cx="7.1" cy="8.5" r="0.72" fill="#FFCC00" />
          <circle cx="7.75" cy="6.05" r="0.72" fill="#FFCC00" />
          <circle cx="9.55" cy="4.25" r="0.72" fill="#FFCC00" />
        </>
      )}

      {code === 'CAD' && (
        <>
          <rect width="24" height="17" fill="#FFFFFF" />
          <rect width="5.8" height="17" x="0" fill="#D80621" />
          <rect width="5.8" height="17" x="18.2" fill="#D80621" />
          <path
            d="M12 3.8l1.1 2.2 1.6-0.5-0.6 2.1 1.7 0.7-1.1 1.1 0.4 1.1-2.5-0.3v2.9h-1.2v-2.9l-2.5 0.3 0.4-1.1-1.1-1.1 1.7-0.7-0.6-2.1 1.6 0.5L12 3.8z"
            fill="#D80621"
          />
        </>
      )}

      {code === 'AUD' && (
        <>
          <rect width="24" height="17" fill="#00008B" />
          <path d="M0 0L11 8M11 0L0 8" stroke="#FFFFFF" strokeWidth="1.6" />
          <path d="M0 0L11 8M11 0L0 8" stroke="#DC2626" strokeWidth="0.75" />
          <path d="M5.5 0V8M0 4H11" stroke="#FFFFFF" strokeWidth="2.4" />
          <path d="M5.5 0V8M0 4H11" stroke="#DC2626" strokeWidth="1.35" />
          <circle cx="5.5" cy="12.6" r="1.4" fill="#FFFFFF" />
          <circle cx="17.8" cy="4.2" r="0.8" fill="#FFFFFF" />
          <circle cx="15.2" cy="7.6" r="0.75" fill="#FFFFFF" />
          <circle cx="20.4" cy="7.2" r="0.75" fill="#FFFFFF" />
          <circle cx="18.8" cy="10.2" r="0.55" fill="#FFFFFF" />
          <circle cx="17.6" cy="13.2" r="0.9" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
}

type CurrencySwitcherVariant = 'navbar' | 'widget' | 'footer' | 'drawer';

interface CurrencySwitcherProps {
  variant: CurrencySwitcherVariant;
  isDarkGlass?: boolean;
  /** Optional controlled open state (used by Navbar so sibling dropdowns stay mutually exclusive) */
  open?: boolean;
  onOpenChange?: (nextOpen: boolean) => void;
  /** Optional analytics callback */
  onCurrencyChange?: (code: CurrencyCode) => void;
  className?: string;
}

const REFERENCE_USD = 1000;

export function CurrencySwitcher({
  variant,
  isDarkGlass = false,
  open: controlledOpen,
  onOpenChange,
  onCurrencyChange,
  className = '',
}: CurrencySwitcherProps) {
  const { currency, currencyConfig, currencies, setCurrency, formatPrice } = useCurrency();
  const [internalOpen, setInternalOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(() => {
    const idx = currencies.findIndex((c) => c.code === currency);
    return idx >= 0 ? idx : 0;
  });
  const [mobileSheet, setMobileSheet] = useState(false);
  const [placement, setPlacement] = useState<DropdownPlacement>({
    direction: variant === 'footer' ? 'up' : 'down',
    align: 'right',
  });

  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const isControlled = typeof controlledOpen === 'boolean';
  const isOpen = isControlled ? controlledOpen : internalOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (next) {
        const idx = currencies.findIndex((c) => c.code === currency);
        setActiveIdx(idx >= 0 ? idx : 0);
        setMobileSheet(isMobileViewport());
      }
      if (isControlled) {
        onOpenChange?.(next);
      } else {
        setInternalOpen(next);
      }
    },
    [currencies, currency, isControlled, onOpenChange]
  );

  const selectCurrency = useCallback(
    (code: CurrencyCode, closeAfter = true) => {
      setCurrency(code);
      onCurrencyChange?.(code);
      if (closeAfter) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    },
    [onCurrencyChange, setCurrency, setOpen]
  );

  useEffect(() => {
    if (!isOpen) return;
    const idx = currencies.findIndex((c) => c.code === currency);
    setActiveIdx(idx >= 0 ? idx : 0);
    setMobileSheet(isMobileViewport());
  }, [isOpen, currencies, currency]);

  useLayoutEffect(() => {
    if (!isOpen || variant === 'drawer') return;
    const update = () => {
      const isMob = isMobileViewport();
      setMobileSheet(isMob);
      if (isMob) return;
      const computed = computeDropdownPlacement(triggerRef.current, {
        estimatedHeight: 332,
        estimatedWidth: 376,
        preferredAlign: 'right',
        stickyTopInset: variant === 'widget' ? 52 : 84,
      });
      if (variant === 'footer') {
        computed.direction = 'up';
      }
      setPlacement(computed);
    };
    update();
    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('scroll', update, { passive: true, capture: true });
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, { capture: true });
    };
  }, [isOpen, variant]);

  useEffect(() => {
    if (!isOpen || mobileSheet || variant === 'drawer') return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [isOpen, mobileSheet, setOpen, variant]);

  useEffect(() => {
    if (!isOpen || variant === 'drawer') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, setOpen, variant]);

  useEffect(() => {
    if (!isOpen || !mobileSheet || variant === 'drawer') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, mobileSheet, variant]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const total = currencies.length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        setOpen(true);
      } else {
        setActiveIdx((prev) => (prev + 2 < total ? prev + 2 : prev % 2));
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setOpen(true);
      } else {
        setActiveIdx((prev) => (prev - 2 >= 0 ? prev - 2 : total - 2 + (prev % 2)));
      }
      return;
    }
    if (e.key === 'ArrowRight' && isOpen) {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % total);
      return;
    }
    if (e.key === 'ArrowLeft' && isOpen) {
      e.preventDefault();
      setActiveIdx((prev) => (prev - 1 + total) % total);
      return;
    }
    if (e.key === 'Home' && isOpen) {
      e.preventDefault();
      setActiveIdx(0);
      return;
    }
    if (e.key === 'End' && isOpen) {
      e.preventDefault();
      setActiveIdx(total - 1);
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && isOpen) {
      e.preventDefault();
      const chosen = currencies[activeIdx];
      if (chosen) selectCurrency(chosen.code);
      return;
    }
    if (isOpen && e.key.length === 1 && /^[a-z]$/i.test(e.key)) {
      const ch = e.key.toLowerCase();
      const start = (activeIdx + 1) % total;
      for (let i = 0; i < total; i++) {
        const idx = (start + i) % total;
        const item = currencies[idx];
        if (
          item.code.toLowerCase().startsWith(ch) ||
          item.label.toLowerCase().startsWith(ch) ||
          item.countryName.toLowerCase().startsWith(ch)
        ) {
          e.preventDefault();
          setActiveIdx(idx);
          break;
        }
      }
    }
  };

  const previewCfg: CurrencyConfig =
    variant === 'drawer'
      ? currencyConfig
      : currencies[activeIdx] || currencyConfig;

  /** Sleek horizontal option tile used in desktop popover & mobile bottom sheet */
  const renderOptionTile = (item: CurrencyConfig, idx: number) => {
    const selected = item.code === currency;
    const highlighted = idx === activeIdx;

    return (
      <button
        key={item.code}
        type="button"
        role="option"
        aria-selected={selected}
        onMouseEnter={() => setActiveIdx(idx)}
        onFocus={() => setActiveIdx(idx)}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => selectCurrency(item.code, true)}
        className={`group flex items-center justify-between gap-2.5 text-left rounded-xl border px-3 py-2.5 min-h-[50px] transition-all duration-150 ease-out cursor-pointer select-none ${
          selected
            ? 'bg-[#142230] border-[#DEC17E]/75 text-white shadow-[0_8px_20px_-10px_rgba(14,25,36,0.65)]'
            : highlighted
              ? 'bg-[#F6F4EF] border-[#B68F3E]/40 text-[#162636]'
              : 'bg-white border-slate-200/80 text-[#162636] hover:bg-[#FAF8F4] hover:border-slate-300'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <CurrencyFlag code={item.code} size="md" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className={`font-mono text-[12.5px] font-bold tracking-tight tabular-nums ${
                  selected ? 'text-[#F4E5BE]' : 'text-[#162636]'
                }`}
              >
                {item.code}
              </span>
              <span
                className={`font-mono text-[10.5px] ${
                  selected ? 'text-[#DEC17E]/80' : 'text-slate-400'
                }`}
              >
                {item.shortSymbol}
              </span>
            </div>
            <div
              className={`text-[11px] truncate leading-tight mt-0.5 ${
                selected ? 'text-slate-200 font-medium' : 'text-slate-500'
              }`}
            >
              {item.label}
            </div>
          </div>
        </div>

        {selected ? (
          <span className="w-4 h-4 rounded-full bg-[#DEC17E] text-[#0D1822] inline-flex items-center justify-center shrink-0">
            <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
          </span>
        ) : null}
      </button>
    );
  };

  // Compact Luxury Classic 4×2 switcher for inside Mobile Navigation Drawer (~98px tall total)
  if (variant === 'drawer') {
    return (
      <div className={`space-y-2 ${className}`}>
        <div className="px-0.5 flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-semibold tracking-wide text-[#DEC17E]">
            Display Currency
          </span>
          <span className="text-[11px] font-mono tabular-nums text-slate-300 truncate">
            {currencyConfig.code} · {currencyConfig.label}
          </span>
        </div>

        <div
          role="listbox"
          aria-label="Select display currency"
          className="grid grid-cols-4 gap-1.5"
        >
          {currencies.map((item) => {
            const selected = item.code === currency;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => selectCurrency(item.code, false)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl border min-h-[46px] px-1.5 py-1.5 transition-all duration-150 cursor-pointer select-none ${
                  selected
                    ? 'bg-[#DEC17E] border-[#F4E5BE] text-[#0D1822] shadow-[0_6px_16px_-6px_rgba(222,193,126,0.6)]'
                    : 'bg-white/[0.06] border-white/12 text-[#DCE3EA] hover:bg-white/[0.12] hover:border-[#DEC17E]/40'
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  <CurrencyFlag code={item.code} size="xs" />
                  <span className="font-mono text-[11px] font-bold tracking-tight tabular-nums">
                    {item.code}
                  </span>
                </span>
                <span
                  className={`text-[9.5px] leading-none font-medium truncate max-w-full ${
                    selected ? 'text-[#0D1822]/80' : 'text-slate-400'
                  }`}
                >
                  {item.shortSymbol}
                </span>
              </button>
            );
          })}
        </div>

        <div className="px-0.5 flex items-center justify-between gap-2 text-[10.5px] text-slate-400">
          <span className="font-mono tabular-nums">{formatUsdExchangeRate(currencyConfig)}</span>
          <span className="font-mono tabular-nums text-[#EED79C] font-medium">
            $1,000 ≈ {formatPrice(REFERENCE_USD)}
          </span>
        </div>
      </div>
    );
  }

  const alignClass =
    placement.align === 'left'
      ? 'left-0'
      : placement.align === 'center'
        ? 'left-1/2 -translate-x-1/2'
        : 'right-0';

  const verticalClass = placement.direction === 'up' ? 'bottom-full mb-2.5' : 'top-full mt-2.5';
  const animClass = placement.direction === 'up' ? 'dav-dropdown-up' : 'dav-dropdown-down';

  const panelBody = (
    <>
      <div className="px-4 py-3 bg-[#142230] text-white border-b border-[#DEC17E]/25 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-[#F4E5BE] leading-tight">
            Display Currency
          </p>
          <p className="text-[11px] text-slate-300/90 leading-tight mt-0.5 truncate">
            Updates fare, hotel &amp; Umrah quote estimates
          </p>
        </div>
        {mobileSheet ? (
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close currency selector"
            className="w-8 h-8 rounded-lg border border-white/15 bg-white/10 text-slate-200 hover:text-white inline-flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/8 border border-white/12 shrink-0">
            <CurrencyFlag code={currencyConfig.code} size="xs" />
            <span className="font-mono text-[11px] font-semibold text-[#F4E5BE] tabular-nums">
              {currencyConfig.code}
            </span>
          </div>
        )}
      </div>

      <div
        id={listboxId}
        role="listbox"
        aria-label="Select display currency"
        className="p-2.5 bg-[#FAF8F4] grid grid-cols-2 gap-1.5"
      >
        {currencies.map((item, idx) => renderOptionTile(item, idx))}
      </div>

      <div className="px-4 py-2.5 bg-white border-t border-slate-200/80 flex items-center justify-between gap-3 text-[11px]">
        <span className="font-mono tabular-nums text-slate-500 truncate">
          {formatUsdExchangeRate(previewCfg)}
        </span>
        <div className="flex items-center gap-1.5 font-mono tabular-nums text-[#162636] shrink-0">
          <span className="text-slate-400">$1,000</span>
          <ArrowRight className="w-3 h-3 text-[#B68F3E] shrink-0" aria-hidden="true" />
          <span className="font-semibold">
            {formatPrice(REFERENCE_USD, { targetCode: previewCfg.code })}
          </span>
        </div>
      </div>
    </>
  );

  return (
    <div ref={rootRef} className={`relative ${isOpen ? 'z-[70]' : ''} ${className}`}>
      {variant === 'navbar' && (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(!isOpen)}
          onKeyDown={handleKeyDown}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={isOpen ? listboxId : undefined}
          aria-label={`Change display currency (currently ${currencyConfig.code}, ${currencyConfig.label})`}
          className={`inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 min-h-[36px] sm:min-h-[38px] py-1.5 rounded-xl border text-[11.5px] sm:text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 ${
            isDarkGlass
              ? isOpen
                ? 'bg-white/18 border-[#DEC17E]/75 text-[#F4E5BE] ring-2 ring-[#DEC17E]/20'
                : 'bg-white/8 hover:bg-white/15 border-[#DEC17E]/28 text-[#EAEFF5]'
              : isOpen
                ? 'bg-white border-[#162636]/45 text-[#162636] ring-2 ring-[#DFC17B]/25 shadow-[0_4px_14px_-6px_rgba(14,25,36,0.22)]'
                : 'border-slate-200/85 bg-white/72 hover:bg-white hover:border-slate-300 text-[#162636]'
          }`}
        >
          <CurrencyFlag code={currencyConfig.code} size="sm" />
          <span className="font-mono tabular-nums tracking-tight">{currencyConfig.code}</span>
          <span
            className={`hidden md:inline font-mono text-[11px] font-medium ${
              isDarkGlass ? 'text-[#DEC17E]/75' : 'text-slate-400'
            }`}
          >
            {currencyConfig.shortSymbol}
          </span>
          <ChevronDown
            className={`w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-200 ease-out ${
              isOpen
                ? isDarkGlass
                  ? 'rotate-180 text-[#F4E5BE]'
                  : 'rotate-180 text-[#162636]'
                : isDarkGlass
                  ? 'text-[#DEC17E]/70'
                  : 'text-slate-400'
            }`}
            aria-hidden="true"
          />
        </button>
      )}

      {variant === 'widget' && (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(!isOpen)}
          onKeyDown={handleKeyDown}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={isOpen ? listboxId : undefined}
          aria-label={`Change quote currency (currently ${currencyConfig.code}, ${currencyConfig.label})`}
          className={`inline-flex items-center gap-1.5 px-2 h-7 rounded-lg border text-[11px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 ${
            isOpen
              ? 'bg-white/20 border-[#DEC17E]/70 text-[#F4E5BE]'
              : 'bg-white/8 hover:bg-white/16 border-white/15 text-slate-100'
          }`}
        >
          <CurrencyFlag code={currencyConfig.code} size="xs" />
          <span className="font-mono tabular-nums">{currencyConfig.code}</span>
          <ChevronDown
            className={`w-3 h-3 transition-transform duration-200 ease-out ${
              isOpen ? 'rotate-180 text-[#DEC17E]' : 'text-white/60'
            }`}
            aria-hidden="true"
          />
        </button>
      )}

      {variant === 'footer' && (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(!isOpen)}
          onKeyDown={handleKeyDown}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={isOpen ? listboxId : undefined}
          aria-label={`Change display currency (currently ${currencyConfig.code}, ${currencyConfig.label})`}
          className={`inline-flex items-center gap-2 px-2.5 min-h-[32px] py-1 rounded-lg border text-xs transition-all duration-150 whitespace-nowrap shrink-0 ${
            isOpen
              ? 'bg-[#1B2E42] border-[#DEC17E]/60 text-[#F4E5BE]'
              : 'bg-white/[0.04] hover:bg-white/[0.09] border-[#DEC17E]/25 text-slate-200 hover:text-white'
          }`}
        >
          <CurrencyFlag code={currencyConfig.code} size="xs" />
          <span className="font-mono font-semibold tabular-nums text-white">
            {currencyConfig.code}
          </span>
          <span className="text-[#DEC17E]/80 text-[11px] hidden sm:inline">
            {currencyConfig.shortSymbol}
          </span>
          <ChevronDown
            className={`w-3 h-3 transition-transform duration-200 ease-out ${
              isOpen ? 'rotate-180 text-[#DEC17E]' : 'text-[#DEC17E]/65'
            }`}
            aria-hidden="true"
          />
        </button>
      )}

      {/* Desktop Frosted Luxury Popover */}
      {isOpen && !mobileSheet && (
        <div
          className={`absolute ${alignClass} ${verticalClass} w-[376px] max-w-[calc(100vw-24px)] z-[70]`}
        >
          <div
            className={`rounded-2xl bg-white border border-[#DEC17E]/40 shadow-[0_24px_56px_-16px_rgba(14,25,36,0.34),0_6px_18px_-6px_rgba(14,25,36,0.12)] overflow-hidden ${animClass}`}
          >
            {panelBody}
          </div>
        </div>
      )}

      {/* Mobile Native-Feel Bottom Sheet */}
      {isOpen &&
        mobileSheet &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[95] flex items-end justify-center sm:hidden">
            <div
              className="fixed inset-0 bg-[#0D1822]/60 backdrop-blur-[2px] dav-backdrop-fade"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <div
              data-lenis-prevent
              className="relative w-full max-w-lg rounded-t-3xl bg-white border-t border-[#DEC17E]/45 shadow-[0_-18px_48px_-12px_rgba(7,22,40,0.45)] overflow-hidden pb-[env(safe-area-inset-bottom)] dav-sheet-up"
            >
              <div className="pt-2 pb-1 flex justify-center bg-[#142230]">
                <span className="w-10 h-1 rounded-full bg-[#DEC17E]/45" aria-hidden="true" />
              </div>
              {panelBody}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
