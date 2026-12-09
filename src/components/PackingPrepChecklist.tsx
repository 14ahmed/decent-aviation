import React, { useEffect, useMemo, useState } from 'react';
import {
  Backpack,
  CheckSquare,
  CloudSun,
  Plug,
  Plus,
  RotateCcw,
  ShieldCheck,
  Square,
  Trash2,
} from 'lucide-react';
import type { DestinationData } from '../types/travel.ts';
import {
  ACTIVITY_OPTIONS,
  buildPackingPrepItems,
  CLIMATE_OPTIONS,
  getDefaultActivityType,
  getDestinationClimateProfile,
  getPlugSpec,
  type ActivityTypeId,
  type ClimateProfileId,
  type PackingCategory,
} from '../data/destinationPacking.ts';

interface PackingPrepChecklistProps {
  dest: DestinationData;
}

interface CustomPackingItem {
  id: string;
  label: string;
}

const CATEGORY_ORDER: PackingCategory[] = [
  'Climate & Apparel',
  'Activity Gear',
  'Electronics & Power',
  'Pre-Departure & Entry Prep',
];

function getCategoryIcon(category: PackingCategory) {
  switch (category) {
    case 'Climate & Apparel':
      return <CloudSun className="w-4 h-4 text-[#DEC17E]" />;
    case 'Activity Gear':
      return <Backpack className="w-4 h-4 text-[#DFC17B]" />;
    case 'Electronics & Power':
      return <Plug className="w-4 h-4 text-[#1E3246]" />;
    case 'Pre-Departure & Entry Prep':
      return <ShieldCheck className="w-4 h-4 text-[#16A34A]" />;
  }
}

export function PackingPrepChecklist({ dest }: PackingPrepChecklistProps) {
  const defaultClimate = useMemo(() => getDestinationClimateProfile(dest), [dest]);
  const defaultActivity = useMemo(() => getDefaultActivityType(dest), [dest]);
  const plugSpec = useMemo(() => getPlugSpec(dest), [dest]);

  const [climate, setClimate] = useState<ClimateProfileId>(defaultClimate);
  const [activity, setActivity] = useState<ActivityTypeId>(defaultActivity);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [customItems, setCustomItems] = useState<CustomPackingItem[]>([]);
  const [newItemText, setNewItemText] = useState('');

  const storageKey = `pwt_packing_v1_${dest.slug}`;

  // Sync defaults and load saved progress when destination changes
  useEffect(() => {
    setClimate(defaultClimate);
    setActivity(defaultActivity);
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          checkedMap?: Record<string, boolean>;
          customItems?: CustomPackingItem[];
        };
        setCheckedMap(parsed.checkedMap ?? {});
        setCustomItems(Array.isArray(parsed.customItems) ? parsed.customItems : []);
      } else {
        setCheckedMap({});
        setCustomItems([]);
      }
    } catch {
      setCheckedMap({});
      setCustomItems([]);
    }
  }, [dest.slug, defaultClimate, defaultActivity, storageKey]);

  const persist = (nextChecked: Record<string, boolean>, nextCustom: CustomPackingItem[]) => {
    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({ checkedMap: nextChecked, customItems: nextCustom })
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  const items = useMemo(
    () => buildPackingPrepItems(dest, climate, activity),
    [dest, climate, activity]
  );

  const selectedClimateInfo = useMemo(
    () => CLIMATE_OPTIONS.find((c) => c.id === climate) ?? CLIMATE_OPTIONS[0],
    [climate]
  );

  const totalCount = items.length + customItems.length;
  const completedCount =
    items.filter((item) => Boolean(checkedMap[item.id])).length +
    customItems.filter((item) => Boolean(checkedMap[item.id])).length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const toggleItem = (id: string) => {
    const next = { ...checkedMap, [id]: !checkedMap[id] };
    setCheckedMap(next);
    persist(next, customItems);
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newItemText.trim();
    if (!trimmed) return;
    const nextCustom = [
      ...customItems,
      { id: `custom-${Date.now()}`, label: trimmed },
    ];
    setCustomItems(nextCustom);
    setNewItemText('');
    persist(checkedMap, nextCustom);
  };

  const handleRemoveCustom = (id: string) => {
    const nextCustom = customItems.filter((c) => c.id !== id);
    const nextChecked = { ...checkedMap };
    delete nextChecked[id];
    setCustomItems(nextCustom);
    setCheckedMap(nextChecked);
    persist(nextChecked, nextCustom);
  };

  const handleReset = () => {
    setClimate(defaultClimate);
    setActivity(defaultActivity);
    setCheckedMap({});
    persist({}, customItems);
  };

  const handleCheckAllVisible = () => {
    const next = { ...checkedMap };
    for (const item of items) next[item.id] = true;
    for (const item of customItems) next[item.id] = true;
    setCheckedMap(next);
    persist(next, customItems);
  };

  return (
    <section
      aria-label="Dynamic Packing and Prep Checklist"
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
    >
      {/* Header & Progress */}
      <div className="px-6 sm:px-8 py-5 bg-[#F4F8FC] border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-[#DFC17B]">
            Dynamic Climate & Activity Preparation
          </div>
          <h2 className="text-2xl font-bold text-[#1E3246]">
            {dest.name} Packing & Prep Checklist
          </h2>
          <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
            {dest.travelGuide.weather} · Power: <strong className="text-[#1E3246]">{plugSpec.plugTypes}</strong> ({plugSpec.voltage})
          </p>
        </div>

        <div className="min-w-[220px] bg-white border border-slate-200 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#1E3246]">Trip Readiness</span>
            <span className="font-mono font-bold text-[#1E3246]">
              {completedCount}/{totalCount} ({progressPct}%)
            </span>
          </div>
          <svg
            width="100%"
            height="8"
            viewBox="0 0 200 8"
            preserveAspectRatio="none"
            className="w-full h-2 rounded-full overflow-hidden bg-slate-100"
            aria-hidden="true"
          >
            <rect x="0" y="0" width="200" height="8" rx="4" fill="#E2E8F0" />
            <rect
              x="0"
              y="0"
              width={Math.round((progressPct / 100) * 200)}
              height="8"
              rx="4"
              fill={progressPct === 100 ? '#16A34A' : '#DFC17B'}
            />
          </svg>
        </div>
      </div>

      {/* Dynamic Controls: Climate + Activity */}
      <div className="px-6 sm:px-8 py-5 border-b border-slate-200 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Climate Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#1E3246]">
                1. Destination Climate / Season
              </label>
              <span className="text-[11px] text-slate-500">
                Recommended: {CLIMATE_OPTIONS.find((c) => c.id === defaultClimate)?.label}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {CLIMATE_OPTIONS.map((opt) => {
                const active = climate === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setClimate(opt.id)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-semibold border text-left transition-colors truncate ${
                      active
                        ? 'bg-[#1E3246] text-white border-[#1E3246]'
                        : 'bg-white text-[#172B45] border-slate-200 hover:border-[#DFC17B]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500">{selectedClimateInfo.summary}</p>
          </div>

          {/* Activity Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#1E3246]">
                2. Primary Trip Activity Type
              </label>
              <span className="text-[11px] text-slate-500">
                Best match: {ACTIVITY_OPTIONS.find((a) => a.id === defaultActivity)?.label}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {ACTIVITY_OPTIONS.map((opt) => {
                const active = activity === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setActivity(opt.id)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-semibold border text-left transition-colors truncate ${
                      active
                        ? 'bg-[#DEC17E] text-[#1E3246] border-[#DEC17E]'
                        : 'bg-white text-[#172B45] border-slate-200 hover:border-[#DFC17B]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] text-slate-500">
                Checklist items update automatically when switching climate or activity.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCheckAllVisible}
                  className="text-[11px] font-semibold text-[#1E3246] hover:text-[#DFC17B] whitespace-nowrap"
                >
                  Mark All Ready
                </button>
                <span className="text-slate-300" aria-hidden="true">|</span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-[#1E3246] whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Categorized Checklist Grid */}
      <div className="p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {CATEGORY_ORDER.map((category) => {
            const groupItems = items.filter((item) => item.category === category);
            const groupChecked = groupItems.filter((item) => Boolean(checkedMap[item.id])).length;
            return (
              <div
                key={category}
                className="rounded-xl border border-slate-200 bg-[#F4F8FC]/50 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1E3246]">
                    {getCategoryIcon(category)}
                    <span>{category}</span>
                  </div>
                  <span className="text-[11px] font-mono font-semibold text-slate-500">
                    {groupChecked}/{groupItems.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {groupItems.map((item) => {
                    const checked = Boolean(checkedMap[item.id]);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        className={`w-full text-left p-3 rounded-lg border transition-colors flex items-start gap-2.5 ${
                          checked
                            ? 'bg-white/70 border-[#DFC17B]/60'
                            : 'bg-white border-slate-200 hover:border-[#DFC17B]'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div
                            className={`text-xs sm:text-sm font-semibold ${
                              checked ? 'line-through text-slate-400' : 'text-[#1E3246]'
                            }`}
                          >
                            {item.label}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                            {item.reason}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom Traveller Additions */}
        <div className="pt-2 border-t border-slate-100 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs font-bold text-[#1E3246]">
              Personal & Medication Additions ({customItems.length})
            </div>
            <form onSubmit={handleAddCustom} className="flex items-center gap-2 w-full sm:w-auto sm:min-w-[320px]">
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                placeholder={`Add custom item for ${dest.name}...`}
                className="flex-1 min-h-[42px] sm:min-h-0 px-3 py-2 text-base sm:text-xs bg-white border border-slate-200 rounded-lg text-[#172B45] focus:outline-none focus:ring-2 focus:ring-[#DFC17B]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 min-h-[42px] sm:min-h-0 px-3.5 py-2 rounded-lg bg-[#1E3246] text-white text-xs font-semibold hover:bg-[#0D2540] whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item</span>
              </button>
            </form>
          </div>

          {customItems.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {customItems.map((item) => {
                const checked = Boolean(checkedMap[item.id]);
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border ${
                      checked ? 'bg-[#F4F8FC] border-[#DFC17B]' : 'bg-white border-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      className="flex items-center gap-2 text-left min-w-0 flex-1"
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-[#16A34A] shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span
                        className={`text-xs font-medium truncate ${
                          checked ? 'line-through text-slate-400' : 'text-[#1E3246]'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveCustom(item.id)}
                      aria-label={`Remove ${item.label}`}
                      className="text-slate-400 hover:text-red-600 p-1 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
