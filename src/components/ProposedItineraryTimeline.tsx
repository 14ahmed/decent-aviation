import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import worldCountries from 'world-atlas/countries-110m.json';
import {
  BedDouble,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  MapPin,
  Minus,
  Plane,
  Plus,
  RotateCcw,
  Route,
  TrainFront,
} from 'lucide-react';
import type { DestinationData } from '../types/travel.ts';
import { DESTINATION_GEO_MAP } from '../data/destinationGeo.ts';
import {
  buildProposedItineraries,
  type ItineraryDayStop,
  type ItineraryDurationId,
  type ProposedItineraryPlan,
} from '../data/destinationItinerary.ts';
import { useBookingWidget } from '../features/booking/BookingWidgetContext.tsx';

interface ProposedItineraryTimelineProps {
  dest: DestinationData;
}

interface WorldCountryFeature {
  type: 'Feature';
  id?: string | number;
  properties?: { name?: string };
  geometry: d3.GeoPermissibleObjects;
}

const MAP_WIDTH = 720;
const MAP_HEIGHT = 400;

export function ProposedItineraryTimeline({ dest }: ProposedItineraryTimelineProps) {
  const { openWidget } = useBookingWidget();
  const plans = useMemo(() => buildProposedItineraries(dest), [dest]);

  const [durationId, setDurationId] = useState<ItineraryDurationId>('7d');
  const [selectedDayNum, setSelectedDayNum] = useState<number>(1);
  const [hoveredDay, setHoveredDay] = useState<ItineraryDayStop | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomLayerRef = useRef<SVGGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const activePlan: ProposedItineraryPlan = useMemo(
    () => plans.find((p) => p.id === durationId) ?? plans[1] ?? plans[0],
    [plans, durationId]
  );

  // Reset selected day when destination or duration preset changes
  useEffect(() => {
    setSelectedDayNum(1);
    setHoveredDay(null);
  }, [dest.slug, durationId]);

  const activeDay: ItineraryDayStop = useMemo(
    () => activePlan.days.find((d) => d.day === selectedDayNum) ?? activePlan.days[0],
    [activePlan.days, selectedDayNum]
  );

  const destGeo = DESTINATION_GEO_MAP[dest.slug];
  const targetMapCountryName = destGeo?.mapCountryName ?? null;

  const worldFeatures = useMemo(() => {
    const topo = worldCountries as unknown as Parameters<typeof feature>[0] & {
      objects: { countries: Parameters<typeof feature>[1] };
    };
    const fc = feature(topo, topo.objects.countries) as unknown as {
      features: WorldCountryFeature[];
    };
    return fc.features.filter((f) => f.properties?.name !== 'Antarctica');
  }, []);

  // Fit D3 GeoNaturalEarth1 projection cleanly around itinerary stops + regional padding
  const projection = useMemo(() => {
    const coords = activePlan.days.map((d) => d.coordinates);
    const lngs = coords.map((c) => c[0]);
    const lats = coords.map((c) => c[1]);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);

    const spanLng = maxLng - minLng;
    const spanLat = maxLat - minLat;
    const padLng = Math.max(3.2, spanLng * 0.42);
    const padLat = Math.max(2.2, spanLat * 0.42);

    const boundsMultiPoint: d3.GeoPermissibleObjects = {
      type: 'MultiPoint',
      coordinates: [
        [Math.max(-175, minLng - padLng), Math.max(-80, minLat - padLat)],
        [Math.min(175, maxLng + padLng), Math.min(82, maxLat + padLat)],
        ...coords,
      ],
    };

    return d3
      .geoNaturalEarth1()
      .fitExtent(
        [
          [34, 26],
          [MAP_WIDTH - 34, MAP_HEIGHT - 26],
        ],
        boundsMultiPoint
      );
  }, [activePlan]);

  const pathGenerator = useMemo(() => d3.geoPath(projection), [projection]);
  const graticulePath = useMemo(() => pathGenerator(d3.geoGraticule10()) || '', [pathGenerator]);

  // Initialize D3 zoom & pan on itinerary map SVG
  useEffect(() => {
    if (!svgRef.current || !zoomLayerRef.current) return;
    const svg = d3.select(svgRef.current);
    const g = d3.select(zoomLayerRef.current);

    let lastReportedScale = 1;
    const zoomBehavior = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 5])
      .translateExtent([
        [-40, -30],
        [MAP_WIDTH + 40, MAP_HEIGHT + 30],
      ])
      .on('zoom', (event) => {
        g.attr('transform', event.transform.toString());
        const nextScale = Number(event.transform.k.toFixed(2));
        if (nextScale !== lastReportedScale) {
          lastReportedScale = nextScale;
          setZoomScale(nextScale);
        }
      });

    svg.call(zoomBehavior);
    svg.call(zoomBehavior.transform, d3.zoomIdentity);
    zoomBehaviorRef.current = zoomBehavior;

    return () => {
      svg.on('.zoom', null);
    };
  }, [dest.slug, durationId]);

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(350)
      .ease(d3.easeCubicOut)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };

  const handleStepZoom = (factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(220)
      .call(zoomBehaviorRef.current.scaleBy, factor);
  };

  // Precompute great-circle LineString paths for each day-to-day segment
  const daySegments = useMemo(() => {
    return activePlan.days.slice(0, -1).map((stop, idx) => {
      const nextStop = activePlan.days[idx + 1];
      const line: d3.GeoPermissibleObjects = {
        type: 'LineString',
        coordinates: [stop.coordinates, nextStop.coordinates],
      };
      const p1 = projection(stop.coordinates);
      const p2 = projection(nextStop.coordinates);
      const midX = p1 && p2 ? (p1[0] + p2[0]) / 2 : 0;
      const midY = p1 && p2 ? (p1[1] + p2[1]) / 2 : 0;
      return {
        fromDay: stop.day,
        toDay: nextStop.day,
        d: pathGenerator(line) || '',
        distanceKm: nextStop.transitFromPrev?.distanceKm ?? 0,
        mode: nextStop.transitFromPrev?.mode ?? '',
        midPoint: p1 && p2 ? ([midX, midY] as [number, number]) : null,
      };
    });
  }, [activePlan.days, pathGenerator, projection]);

  const primaryAirport = dest.flightInfo.arrivalAirports[0];

  return (
    <section
      aria-label="Proposed Travel Itinerary and Multi-Day Route Map"
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
    >
      {/* Header Bar */}
      <div className="px-6 sm:px-8 py-5 border-b border-slate-200 bg-[#F4F8FC] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-[#DFC17B] flex items-center gap-1.5">
            <Route className="w-3.5 h-3.5" />
            <span>D3 Multi-Day Travel Path Visualization</span>
          </div>
          <h2 className="text-2xl font-bold text-[#1E3246]">
            Proposed {dest.name} Travel Itinerary
          </h2>
          <p className="text-xs text-slate-600">
            {activePlan.subtitle} · {activePlan.totalDays} days ·{' '}
            <span className="font-mono font-semibold text-[#1E3246]">
              ~{activePlan.totalDistanceKm.toLocaleString()} km
            </span>{' '}
            total plotted route
          </p>
        </div>

        {/* Duration Preset Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {plans.map((plan) => {
            const active = plan.id === activePlan.id;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => setDurationId(plan.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#1E3246] text-white border-[#1E3246]'
                    : 'bg-white text-[#172B45] border-slate-200 hover:border-[#DFC17B]'
                }`}
              >
                {plan.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() =>
              openWidget('flights', {
                toAirport: primaryAirport ? `${primaryAirport.city} (${primaryAirport.code})` : dest.name,
              })
            }
            className="px-4 py-2 rounded-lg bg-[#DEC17E] text-[#1E3246] text-xs font-semibold hover:bg-[#e5a920] transition-colors whitespace-nowrap shrink-0"
          >
            Quote This Itinerary
          </button>
        </div>
      </div>

      {/* Main Split: D3 Route Map (left) + Interactive Timeline (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left: D3 Geographic Multi-Day Route Map */}
        <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-200 bg-[#EAF3FA]">
          <div className="relative flex-1 min-h-[340px] sm:min-h-[410px]">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              className="w-full h-full block cursor-grab active:cursor-grabbing select-none"
              role="img"
              aria-label={`D3 route map plotting the ${activePlan.label} travel itinerary in ${dest.name}`}
            >
              <g ref={zoomLayerRef}>
                {/* Graticule grid */}
                <path
                  d={graticulePath}
                  fill="none"
                  stroke="#D2E3F2"
                  strokeWidth={0.65 / Math.sqrt(zoomScale)}
                />

                {/* Countries Base Layer */}
                <g>
                  {worldFeatures.map((feat, idx) => {
                    const name = feat.properties?.name || '';
                    const isTarget = Boolean(targetMapCountryName && name === targetMapCountryName);
                    const dAttr = pathGenerator(feat as unknown as d3.GeoPermissibleObjects) || '';

                    return (
                      <path
                        key={feat.id ?? `${name}-${idx}`}
                        d={dAttr}
                        fill={isTarget ? '#D4E8F8' : '#FFFFFF'}
                        stroke={isTarget ? '#1E3246' : '#B7CDE0'}
                        strokeWidth={(isTarget ? 1.25 : 0.6) / Math.sqrt(zoomScale)}
                      />
                    );
                  })}
                </g>

                {/* Arrival Airports Reference Pins */}
                {destGeo?.pois
                  .filter((p) => p.kind === 'airport')
                  .map((ap) => {
                    const pt = projection(ap.coordinates);
                    if (!pt) return null;
                    const invScale = 1 / Math.sqrt(zoomScale);
                    return (
                      <g
                        key={`itinerary-ap-${ap.name}`}
                        transform={`translate(${pt[0]}, ${pt[1]})`}
                        pointerEvents="none"
                      >
                        <rect
                          x={-3.2 * invScale}
                          y={-3.2 * invScale}
                          width={6.4 * invScale}
                          height={6.4 * invScale}
                          transform="rotate(45)"
                          fill="#DFC17B"
                          stroke="#1E3246"
                          strokeWidth={0.9 * invScale}
                        />
                        {ap.code && (
                          <text
                            x={7 * invScale}
                            y={3 * invScale}
                            fontSize={8 * invScale}
                            fontWeight={700}
                            fill="#1E3246"
                            stroke="#FFFFFF"
                            strokeWidth={2.5 * invScale}
                            paintOrder="stroke"
                          >
                            {ap.code}
                          </text>
                        )}
                      </g>
                    );
                  })}

                {/* Multi-Day Geodesic Path Segments */}
                <g>
                  {daySegments.map((seg) => {
                    const isCompletedOrCurrent = seg.toDay <= selectedDayNum;
                    const isCurrentLeg = seg.toDay === selectedDayNum;
                    return (
                      <g key={`leg-${seg.fromDay}-${seg.toDay}`}>
                        {/* Background casing for clarity */}
                        <path
                          d={seg.d}
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth={(isCompletedOrCurrent ? 4.2 : 2.6) / Math.sqrt(zoomScale)}
                          strokeOpacity={0.75}
                          strokeLinecap="round"
                          pointerEvents="none"
                        />
                        {/* Route stroke */}
                        <path
                          d={seg.d}
                          fill="none"
                          stroke={isCurrentLeg ? '#DEC17E' : isCompletedOrCurrent ? '#1E3246' : '#DFC17B'}
                          strokeWidth={(isCurrentLeg ? 2.8 : isCompletedOrCurrent ? 2.2 : 1.5) / Math.sqrt(zoomScale)}
                          strokeDasharray={
                            isCompletedOrCurrent
                              ? undefined
                              : `${4.5 / Math.sqrt(zoomScale)} ${3.5 / Math.sqrt(zoomScale)}`
                          }
                          strokeOpacity={isCompletedOrCurrent ? 0.95 : 0.7}
                          strokeLinecap="round"
                          pointerEvents="none"
                        />
                      </g>
                    );
                  })}
                </g>

                {/* Sequential Day Stop Nodes */}
                <g>
                  {activePlan.days.map((dayStop) => {
                    const pt = projection(dayStop.coordinates);
                    if (!pt) return null;
                    const invScale = 1 / Math.sqrt(zoomScale);
                    const isSelected = dayStop.day === selectedDayNum;
                    const isVisited = dayStop.day < selectedDayNum;
                    const fillColor = isSelected
                      ? '#DEC17E'
                      : isVisited
                        ? '#1E3246'
                        : '#FFFFFF';
                    const textColor = isSelected
                      ? '#1E3246'
                      : isVisited
                        ? '#FFFFFF'
                        : '#1E3246';

                    return (
                      <g
                        key={`day-node-${dayStop.day}`}
                        transform={`translate(${pt[0]}, ${pt[1]})`}
                        className="cursor-pointer"
                        onClick={() => setSelectedDayNum(dayStop.day)}
                        onMouseEnter={() => setHoveredDay(dayStop)}
                        onMouseLeave={() => setHoveredDay(null)}
                      >
                        {isSelected && (
                          <circle
                            r={14 * invScale}
                            fill="#DEC17E"
                            fillOpacity={0.28}
                            stroke="#DEC17E"
                            strokeWidth={1.5 * invScale}
                          />
                        )}
                        <circle
                          r={(isSelected ? 9.5 : 7.5) * invScale}
                          fill={fillColor}
                          stroke={isSelected ? '#1E3246' : '#1E3246'}
                          strokeWidth={1.6 * invScale}
                        />
                        <text
                          y={2.8 * invScale}
                          textAnchor="middle"
                          fontSize={(isSelected ? 8.5 : 7.5) * invScale}
                          fontWeight={700}
                          fill={textColor}
                        >
                          {dayStop.day}
                        </text>
                        {(isSelected || zoomScale >= 1.8) && (
                          <text
                            y={-13 * invScale}
                            textAnchor="middle"
                            fontSize={8.5 * invScale}
                            fontWeight={700}
                            fill="#1E3246"
                            stroke="#FFFFFF"
                            strokeWidth={2.8 * invScale}
                            paintOrder="stroke"
                          >
                            {dayStop.dayLabel}: {dayStop.locationLabel}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              </g>
            </svg>

            {/* Zoom Controls */}
            <div className="absolute top-3 right-3 flex flex-col gap-1 bg-white/95 border border-slate-200 rounded-xl p-1 shadow-sm">
              <button
                type="button"
                onClick={() => handleStepZoom(1.45)}
                aria-label="Zoom in itinerary map"
                className="p-1.5 rounded-lg text-[#1E3246] hover:bg-[#F4F8FC]"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleStepZoom(0.7)}
                aria-label="Zoom out itinerary map"
                className="p-1.5 rounded-lg text-[#1E3246] hover:bg-[#F4F8FC]"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                aria-label="Reset itinerary map view"
                className="p-1.5 rounded-lg text-[#1E3246] hover:bg-[#F4F8FC] border-t border-slate-100"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Hover Tooltip */}
            {hoveredDay && (
              <div className="pointer-events-none absolute top-3 left-3 z-20 px-3 py-2 rounded-xl bg-[#1E3246]/95 text-white text-xs shadow-sm border border-white/15 max-w-xs">
                <div className="font-bold">
                  {hoveredDay.dayLabel} · {hoveredDay.title}
                </div>
                <div className="text-[11px] text-slate-200 mt-0.5">
                  {hoveredDay.locationLabel}
                  {hoveredDay.transitFromPrev && hoveredDay.transitFromPrev.distanceKm > 0
                    ? ` · ${hoveredDay.transitFromPrev.distanceKm} km (${hoveredDay.transitFromPrev.mode})`
                    : ''}
                </div>
              </div>
            )}

            {/* Map Legend & Day Stepper */}
            <div className="absolute bottom-3 left-3 right-3 bg-white/95 border border-slate-200 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] shadow-sm">
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#DEC17E] border border-[#1E3246]" />
                  Active Day
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1E3246]" />
                  Visited Path
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#DFC17B] border border-[#1E3246]" />
                  Airport / Upcoming
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedDayNum((prev) => Math.max(1, prev - 1))}
                  disabled={selectedDayNum <= 1}
                  aria-label="Previous day"
                  className="p-1 rounded-md border border-slate-200 text-[#1E3246] hover:bg-[#F4F8FC] disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-1.5 font-mono font-semibold text-[#1E3246] tabular-nums whitespace-nowrap">
                  Day {selectedDayNum} / {activePlan.totalDays}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedDayNum((prev) => Math.min(activePlan.totalDays, prev + 1))
                  }
                  disabled={selectedDayNum >= activePlan.totalDays}
                  aria-label="Next day"
                  className="p-1 rounded-md border border-slate-200 text-[#1E3246] hover:bg-[#F4F8FC] disabled:opacity-40"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Day Detail Strip under Map */}
          <div className="p-5 bg-white border-t border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-[#1E3246] text-white text-xs font-bold font-mono">
                  {activeDay.dayLabel}
                </span>
                <h3 className="text-base font-bold text-[#1E3246]">{activeDay.title}</h3>
              </div>
              <span className="text-xs font-medium text-slate-500 inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#DFC17B]" />
                {activeDay.locationLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#F4F8FC] border border-slate-200 space-y-1">
                <div className="font-semibold text-[#1E3246] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-[#DFC17B]" />
                  <span>Scheduled Activities</span>
                </div>
                <ul className="space-y-1 text-slate-600 list-disc pl-4">
                  {activeDay.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="p-3 rounded-xl bg-[#F4F8FC] border border-slate-200 space-y-1.5">
                <div className="font-semibold text-[#1E3246] flex items-center gap-1.5">
                  <BedDouble className="w-3.5 h-3.5 text-[#DEC17E]" />
                  <span>Stay & Logistics</span>
                </div>
                <div className="text-slate-700">
                  <strong>Base:</strong> {activeDay.stayArea}
                </div>
                {activeDay.transitFromPrev && (
                  <div className="text-slate-600 flex items-center gap-1">
                    {activeDay.airportCode ? (
                      <Plane className="w-3.5 h-3.5 text-[#DFC17B] shrink-0" />
                    ) : (
                      <TrainFront className="w-3.5 h-3.5 text-[#DFC17B] shrink-0" />
                    )}
                    <span>
                      {activeDay.transitFromPrev.mode}
                      {activeDay.transitFromPrev.distanceKm > 0
                        ? ` · ${activeDay.transitFromPrev.distanceKm} km`
                        : ''}
                    </span>
                  </div>
                )}
                <p className="text-[11px] text-slate-500 leading-relaxed">{activeDay.guidanceNote}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Multi-Day Vertical Timeline */}
        <div className="lg:col-span-5 bg-white p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="text-xs font-bold text-[#1E3246] flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-[#DFC17B]" />
              <span>Day-by-Day Route Timeline</span>
            </div>
            <span className="text-[11px] font-mono text-slate-500">
              Day {selectedDayNum} of {activePlan.totalDays}
            </span>
          </div>

          <div className="mt-4 space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {activePlan.days.map((dayStop, idx) => {
              const isSelected = dayStop.day === selectedDayNum;
              const isVisited = dayStop.day < selectedDayNum;
              return (
                <div key={`timeline-day-${dayStop.day}`} className="relative pl-7">
                  {/* Vertical connecting line */}
                  {idx < activePlan.days.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-[11px] top-6 bottom-[-12px] w-0.5 ${
                        isVisited ? 'bg-[#1E3246]' : 'bg-slate-200'
                      }`}
                    />
                  )}
                  {/* Timeline node dot */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-3 w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-bold font-mono ${
                      isSelected
                        ? 'bg-[#DEC17E] border-[#1E3246] text-[#1E3246]'
                        : isVisited
                          ? 'bg-[#1E3246] border-[#1E3246] text-white'
                          : 'bg-white border-slate-300 text-slate-600'
                    }`}
                  >
                    {dayStop.day}
                  </span>

                  <button
                    type="button"
                    onClick={() => setSelectedDayNum(dayStop.day)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-[#F4F8FC] border-[#DFC17B]'
                        : 'bg-white border-slate-200 hover:border-[#DFC17B]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1E3246] truncate">
                        {dayStop.title}
                      </span>
                      {dayStop.airportCode && (
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[#1E3246] shrink-0">
                          {dayStop.airportCode}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {dayStop.locationLabel} · Stay: {dayStop.stayArea}
                    </div>
                    {dayStop.transitFromPrev && (
                      <div className="mt-1.5 text-[11px] font-medium text-[#8F6D25] truncate">
                        {dayStop.transitFromPrev.mode}
                        {dayStop.transitFromPrev.distanceKm > 0
                          ? ` · ${dayStop.transitFromPrev.distanceKm} km`
                          : ''}
                      </div>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
