import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import {
  computeDropdownPlacement,
  isMobileViewport,
  type DropdownAlign,
  type DropdownDirection,
} from '../../shared/lib/dropdownPlacement.ts';

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  meta?: string;
  group?: string;
  keywords?: string;
}

interface SelectDropdownProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  variant?: 'compact' | 'comfortable';
  align?: DropdownAlign;
  panelWidthClass?: string;
  estimatedPanelWidth?: number;
  error?: boolean;
  disabled?: boolean;
  leadingIcon?: React.ReactNode;
}

export const SelectDropdown = React.memo(function SelectDropdown({
  id,
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  ariaLabel,
  ariaLabelledBy,
  searchable = false,
  searchPlaceholder = 'Search options...',
  variant = 'compact',
  align = 'left',
  panelWidthClass,
  estimatedPanelWidth = 250,
  error = false,
  disabled = false,
  leadingIcon,
}: SelectDropdownProps) {
  const autoId = useId();
  const triggerId = id ?? `dav-select-${autoId}`;
  const listboxId = `${triggerId}-listbox`;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const typeaheadRef = useRef<{ buffer: string; timer: number | null }>({
    buffer: '',
    timer: null,
  });

  const [open, setOpen] = useState(false);
  const [mobileSheet, setMobileSheet] = useState(false);
  const [direction, setDirection] = useState<DropdownDirection>('down');
  const [resolvedAlign, setResolvedAlign] = useState<DropdownAlign>(align);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!searchable || !q) return options;
    return options.filter((opt) => {
      const haystack = `${opt.label} ${opt.description ?? ''} ${opt.meta ?? ''} ${opt.group ?? ''} ${opt.keywords ?? ''}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [options, query, searchable]);

  const groupedEntries = useMemo(() => {
    const groups: { name: string | null; items: { option: SelectOption; flatIndex: number }[] }[] =
      [];
    const indexByName = new Map<string | null, number>();

    filteredOptions.forEach((option, flatIndex) => {
      const key = option.group ?? null;
      let groupIdx = indexByName.get(key);
      if (groupIdx === undefined) {
        groupIdx = groups.length;
        indexByName.set(key, groupIdx);
        groups.push({ name: key, items: [] });
      }
      groups[groupIdx].items.push({ option, flatIndex });
    });

    return groups;
  }, [filteredOptions]);

  const updatePlacement = useCallback(() => {
    const isMobile = isMobileViewport();
    setMobileSheet(isMobile);
    if (!isMobile) {
      const estimatedHeight = searchable ? 304 : Math.min(264, options.length * 46 + 20);
      const next = computeDropdownPlacement(triggerRef.current, {
        estimatedHeight,
        estimatedWidth: estimatedPanelWidth,
        preferredAlign: align,
      });
      setDirection(next.direction);
      setResolvedAlign(next.align);
    }
  }, [align, estimatedPanelWidth, options.length, searchable]);

  const openMenu = useCallback(() => {
    if (disabled) return;
    updatePlacement();
    setQuery('');
    const selectedIdx = options.findIndex((o) => o.value === value);
    setActiveIndex(selectedIdx >= 0 ? selectedIdx : 0);
    setOpen(true);
  }, [disabled, options, updatePlacement, value]);

  const closeMenu = useCallback((restoreFocus = false) => {
    setOpen(false);
    setQuery('');
    if (restoreFocus) {
      window.requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  const commitOption = useCallback(
    (option: SelectOption) => {
      onChange(option.value);
      closeMenu(true);
    },
    [closeMenu, onChange]
  );

  // Close on outside pointerdown or Escape (capture so parent modal stays open)
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (containerRef.current?.contains(target)) return;
      if (sheetRef.current?.contains(target)) return;
      closeMenu(false);
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeMenu(true);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleEscape, true);
    window.addEventListener('resize', updatePlacement, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleEscape, true);
      window.removeEventListener('resize', updatePlacement);
    };
  }, [closeMenu, open, updatePlacement]);

  // Focus search field on desktop open if searchable (skip auto-focus keyboard jump on mobile)
  useEffect(() => {
    if (!open || !searchable || mobileSheet) return;
    const raf = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [mobileSheet, open, searchable]);

  // Keep active option visible inside scrollable menu
  useEffect(() => {
    if (!open) return;
    const el = optionRefs.current[activeIndex];
    if (el) {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, open]);

  // Clamp activeIndex when filtered list shrinks
  useEffect(() => {
    if (!open) return;
    setActiveIndex((prev) => {
      if (filteredOptions.length === 0) return 0;
      return Math.min(prev, filteredOptions.length - 1);
    });
  }, [filteredOptions.length, open]);

  // Clear typeahead timer on unmount
  useEffect(() => {
    const state = typeaheadRef.current;
    return () => {
      if (state.timer !== null) window.clearTimeout(state.timer);
    };
  }, []);

  const handleTypeahead = useCallback(
    (char: string) => {
      const state = typeaheadRef.current;
      if (state.timer !== null) window.clearTimeout(state.timer);
      state.buffer = `${state.buffer}${char.toLowerCase()}`;
      state.timer = window.setTimeout(() => {
        state.buffer = '';
        state.timer = null;
      }, 500);

      const matchIdx = filteredOptions.findIndex((o) =>
        o.label.toLowerCase().startsWith(state.buffer)
      );
      if (matchIdx >= 0) {
        setActiveIndex(matchIdx);
        if (!open) {
          onChange(filteredOptions[matchIdx].value);
        }
      }
    },
    [filteredOptions, onChange, open]
  );

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!open) {
          openMenu();
        } else if (filteredOptions.length > 0) {
          setActiveIndex((prev) => (prev + 1) % filteredOptions.length);
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!open) {
          openMenu();
        } else if (filteredOptions.length > 0) {
          setActiveIndex((prev) => (prev - 1 + filteredOptions.length) % filteredOptions.length);
        }
        break;
      case 'Home':
        if (open) {
          e.preventDefault();
          setActiveIndex(0);
        }
        break;
      case 'End':
        if (open && filteredOptions.length > 0) {
          e.preventDefault();
          setActiveIndex(filteredOptions.length - 1);
        }
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (!open) {
          openMenu();
        } else if (filteredOptions[activeIndex]) {
          commitOption(filteredOptions[activeIndex]);
        }
        break;
      case 'Tab':
        if (open) {
          closeMenu(false);
        }
        break;
      default:
        if (!searchable && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          handleTypeahead(e.key);
        }
        break;
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (filteredOptions.length > 0) {
          setActiveIndex((prev) => (prev + 1) % filteredOptions.length);
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (filteredOptions.length > 0) {
          setActiveIndex((prev) => (prev - 1 + filteredOptions.length) % filteredOptions.length);
        }
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredOptions[activeIndex]) {
          commitOption(filteredOptions[activeIndex]);
        }
        break;
      case 'Tab':
        closeMenu(false);
        break;
    }
  };

  const desktopAlignClass =
    resolvedAlign === 'right'
      ? 'right-0'
      : resolvedAlign === 'center'
        ? 'left-1/2 -translate-x-1/2'
        : 'left-0';

  const triggerSizing =
    variant === 'comfortable'
      ? 'min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-[#FAF9F6]'
      : 'h-11 sm:h-[38px] px-3 text-base sm:text-[13px] bg-white';

  const activeOptionId =
    open && filteredOptions[activeIndex] ? `${listboxId}-opt-${activeIndex}` : undefined;

  const hasGroups = groupedEntries.some((g) => g.name !== null);

  const panelBody = (
    <div className="bg-white border border-slate-200/95 rounded-2xl sm:rounded-xl shadow-[0_24px_56px_-14px_rgba(14,25,36,0.26),0_4px_14px_-4px_rgba(14,25,36,0.08)] overflow-hidden">
      {mobileSheet && (
        <div className="px-4 py-3 bg-[#FAFBFD] border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[#162636] truncate">
              {ariaLabel ?? placeholder}
            </div>
            {selectedOption && (
              <div className="text-[11px] text-slate-500 truncate">{selectedOption.label}</div>
            )}
          </div>
          <button
            type="button"
            onClick={() => closeMenu(true)}
            aria-label="Close menu"
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-[#162636] hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {searchable && (
        <div className="p-2 border-b border-slate-100 bg-[#FAFBFD]">
          <div className="relative flex items-center">
            <Search
              aria-hidden="true"
              className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              autoComplete="off"
              className="w-full h-10 sm:h-8 pl-8 pr-12 text-base sm:text-xs bg-white border border-slate-200 rounded-lg text-[#162332] placeholder:text-slate-400 focus:outline-none focus:border-[#8F6D25] focus:ring-2 focus:ring-[#DFC17B]/25 transition-colors"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveIndex(0);
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="absolute right-1.5 p-1 rounded-md text-slate-400 hover:text-[#162636] hover:bg-slate-100 transition-colors"
              >
                <X className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
              </button>
            ) : (
              <span className="absolute right-2.5 text-[10px] font-mono tabular-nums text-slate-400 pointer-events-none">
                {options.length}
              </span>
            )}
          </div>
        </div>
      )}

      <div
        id={listboxId}
        role="listbox"
        aria-label={ariaLabel}
        data-lenis-prevent
        className={`${
          mobileSheet ? 'max-h-[56dvh]' : 'max-h-60'
        } overflow-y-auto overscroll-contain p-1.5 dav-scrollbar`}
      >
        {filteredOptions.length === 0 ? (
          <div className="px-3 py-6 text-center space-y-2">
            <p className="text-xs text-slate-500">
              No results found for “<span className="text-[#162636] font-medium">{query}</span>”
            </p>
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveIndex(0);
                  searchInputRef.current?.focus();
                }}
                className="text-[11px] font-semibold text-[#8F6D25] hover:text-[#162636] transition-colors"
              >
                Clear search filter
              </button>
            )}
          </div>
        ) : (
          groupedEntries.map((group, groupIdx) => (
            <div
              key={group.name ?? 'default'}
              className={groupIdx > 0 && hasGroups ? 'mt-1.5 pt-1.5 border-t border-slate-100' : ''}
            >
              {group.name && (
                <div className="px-2.5 pt-1 pb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-400 select-none">
                  <span className="truncate">{group.name}</span>
                  <span className="font-mono text-[10px] tabular-nums text-slate-300">
                    {group.items.length}
                  </span>
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map(({ option, flatIndex }) => {
                  const isSelected = option.value === value;
                  const isActive = flatIndex === activeIndex;
                  return (
                    <button
                      key={option.value}
                      ref={(el) => {
                        optionRefs.current[flatIndex] = el;
                      }}
                      id={`${listboxId}-opt-${flatIndex}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(flatIndex)}
                      onMouseDown={(e) => {
                        // Keep desktop focus steady while allowing touch scrolling
                        e.preventDefault();
                      }}
                      onClick={() => commitOption(option)}
                      className={`w-full text-left px-3 sm:px-2.5 py-2.5 sm:py-1.5 min-h-[44px] sm:min-h-[34px] rounded-xl sm:rounded-lg flex items-center justify-between gap-2.5 transition-colors duration-100 ${
                        isSelected
                          ? 'bg-[#162636]/[0.07] text-[#162636]'
                          : isActive
                            ? 'bg-[#F3F6FA] text-[#162636]'
                            : 'text-[#162332] hover:bg-[#F3F6FA] active:bg-slate-100'
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-sm sm:text-[13px] leading-snug truncate ${
                            isSelected
                              ? 'font-semibold text-[#162636]'
                              : 'font-medium text-[#162332]'
                          }`}
                        >
                          {option.label}
                        </span>
                        {option.description && (
                          <span className="block text-[11px] leading-tight text-slate-500 truncate mt-0.5">
                            {option.description}
                          </span>
                        )}
                      </span>
                      <span className="flex items-center gap-2 shrink-0">
                        {option.meta && (
                          <span
                            className={`font-mono text-[11px] tabular-nums ${
                              isSelected ? 'text-[#162636] font-semibold' : 'text-slate-400'
                            }`}
                          >
                            {option.meta}
                          </span>
                        )}
                        <span className="w-4 h-4 inline-flex items-center justify-center shrink-0">
                          {isSelected && (
                            <Check
                              aria-hidden="true"
                              className="w-3.5 h-3.5 text-[#B68F3E] stroke-[2.5]"
                            />
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div ref={containerRef} className={`relative min-w-0 ${open ? 'z-[70]' : ''}`}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={activeOptionId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={`group w-full min-w-0 max-w-full rounded-xl border text-left leading-tight flex items-center justify-between gap-2 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC17B]/70 focus-visible:border-[#8F6D25] disabled:opacity-55 disabled:cursor-not-allowed ${triggerSizing} ${
          open
            ? 'bg-white border-[#8F6D25] ring-2 ring-[#DFC17B]/25 shadow-[0_2px_10px_-4px_rgba(182,143,62,0.28)]'
            : error
              ? 'border-red-500 hover:border-red-600'
              : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {leadingIcon && (
            <span
              aria-hidden="true"
              className={`shrink-0 transition-colors ${
                open ? 'text-[#8F6D25]' : 'text-slate-400 group-hover:text-slate-500'
              }`}
            >
              {leadingIcon}
            </span>
          )}
          <span
            className={`truncate ${
              selectedOption ? 'text-[#162332] font-medium' : 'text-slate-400 font-normal'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ease-out ${
            open ? 'rotate-180 text-[#162636]' : 'text-slate-400 group-hover:text-slate-600'
          }`}
        />
      </button>

      {open &&
        (mobileSheet && typeof document !== 'undefined'
          ? createPortal(
              <div className="fixed inset-0 z-[100] flex items-end justify-center sm:hidden">
                <div
                  className="fixed inset-0 bg-[#0D1822]/45 backdrop-blur-[1px] dav-backdrop-fade"
                  onClick={() => closeMenu(false)}
                  aria-hidden="true"
                />
                <div
                  ref={sheetRef}
                  className="relative z-10 w-full max-w-md px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dav-sheet-up"
                >
                  {panelBody}
                </div>
              </div>,
              document.body
            )
          : (
              <div
                className={`absolute z-[75] ${desktopAlignClass} ${
                  panelWidthClass ?? 'sm:min-w-full sm:w-full'
                } max-w-[calc(100vw-1.5rem)] ${
                  direction === 'up' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
                }`}
              >
                <div className={direction === 'up' ? 'dav-dropdown-up' : 'dav-dropdown-down'}>
                  {panelBody}
                </div>
              </div>
            ))}
    </div>
  );
});
