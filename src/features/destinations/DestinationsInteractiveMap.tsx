import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import worldCountries from 'world-atlas/countries-110m.json';
import {
  ArrowRight,
  Compass,
  MapPin,
  Minus,
  Plane,
  Plus,
  RotateCcw,
  Route,
} from 'lucide-react';
import type { DestinationData, DestinationRegion } from '../../types/travel.ts';
import {
  DESTINATION_GEO_MAP,
  FEATURED_TRAVEL_ROUTES,
  GLOBAL_AIRPORT_MARKERS,
  type DestinationPointOfInterest,
  type FeaturedTravelRoute,
  type GlobalAirportPoint,
} from '../../data/destinationGeo.ts';
import { DestinationArtwork, getDestinationIsoCode, hasCountryPhoto } from '../../components/ScenicArtwork.tsx';
import { useBookingWidget } from '../../features/booking/BookingWidgetContext.tsx';

interface DestinationsInteractiveMapProps {
  allDestinations: DestinationData[];
  filteredDestinations: DestinationData[];
  activeRegion: 'all' | DestinationRegion;
}

interface WorldCountryFeature {
  type: 'Feature';
  id?: string | number;
  properties?: { name?: string };
  geometry: d3.GeoPermissibleObjects;
}

const MAP_WIDTH = 920;
const MAP_HEIGHT = 460;

export function DestinationsInteractiveMap({
  allDestinations,
  filteredDestinations,
  activeRegion,
}: DestinationsInteractiveMapProps) {
  const { openWidget } = useBookingWidget();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomLayerRef = useRef<SVGGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const [selectedRouteId, setSelectedRouteId] = useState<string>('route-sea-corridor');
  const [selectedSlug, setSelectedSlug] = useState<string>('malaysia');
  const [activePoiName, setActivePoiName] = useState<string | null>(null);
  const [showAllAirports, setShowAllAirports] = useState<boolean>(true);
  const [hoveredInfo, setHoveredInfo] = useState<{
    name: string;
    capital: string;
    airport: string;
  } | null>(null);
  const [zoomScale, setZoomScale] = useState(1);

  const worldFeatures = useMemo(() => {
    const topo = worldCountries as unknown as Parameters<typeof feature>[0] & {
      objects: { countries: Parameters<typeof feature>[1] };
    };
    const fc = feature(topo, topo.objects.countries) as unknown as {
      features: WorldCountryFeature[];
    };
    return fc.features.filter((f) => f.properties?.name !== 'Antarctica');
  }, []);

  const projection = useMemo(() => {
    return d3
      .geoNaturalEarth1()
      .fitExtent(
        [
          [20, 18],
          [MAP_WIDTH - 20, MAP_HEIGHT - 18],
        ],
        { type: 'Sphere' }
      );
  }, []);

  const pathGenerator = useMemo(() => d3.geoPath(projection), [projection]);
  const graticulePath = useMemo(() => pathGenerator(d3.geoGraticule10()) || '', [pathGenerator]);

  const filteredSlugSet = useMemo(
    () => new Set(filteredDestinations.map((d) => d.slug)),
    [filteredDestinations]
  );

  // Map TopoJSON country name -> DestinationData
  const countryNameToDest = useMemo(() => {
    const map = new Map<string, DestinationData>();
    for (const dest of allDestinations) {
      const geo = DESTINATION_GEO_MAP[dest.slug];
      if (geo?.mapCountryName) {
        map.set(geo.mapCountryName, dest);
      }
    }
    return map;
  }, [allDestinations]);

  // Visible routes (filter by region if a specific region is chosen)
  const visibleRoutes = useMemo(() => {
    if (activeRegion === 'all') return FEATURED_TRAVEL_ROUTES;
    const regionRoutes = FEATURED_TRAVEL_ROUTES.filter((r) => r.region === activeRegion);
    return regionRoutes.length > 0 ? regionRoutes : FEATURED_TRAVEL_ROUTES;
  }, [activeRegion]);

  // Keep selectedRouteId and selectedSlug coherent when region or search filters change
  useEffect(() => {
    if (visibleRoutes.length > 0 && !visibleRoutes.some((r) => r.id === selectedRouteId)) {
      setSelectedRouteId(visibleRoutes[0].id);
    }
  }, [visibleRoutes, selectedRouteId]);

  useEffect(() => {
    if (filteredDestinations.length > 0 && !filteredSlugSet.has(selectedSlug)) {
      setSelectedSlug(filteredDestinations[0].slug);
      setActivePoiName(null);
    }
  }, [filteredDestinations, filteredSlugSet, selectedSlug]);

  const activeRoute: FeaturedTravelRoute | null = useMemo(
    () => FEATURED_TRAVEL_ROUTES.find((r) => r.id === selectedRouteId) || null,
    [selectedRouteId]
  );

  const selectedDest: DestinationData | null = useMemo(
    () => allDestinations.find((d) => d.slug === selectedSlug) || filteredDestinations[0] || allDestinations[0] || null,
    [allDestinations, filteredDestinations, selectedSlug]
  );

  const selectedGeo = selectedDest ? DESTINATION_GEO_MAP[selectedDest.slug] : undefined;

  const visibleAirports: GlobalAirportPoint[] = useMemo(() => {
    if (!showAllAirports) return [];
    if (activeRegion === 'all' && filteredDestinations.length === allDestinations.length) {
      return GLOBAL_AIRPORT_MARKERS;
    }
    return GLOBAL_AIRPORT_MARKERS.filter(
      (ap) => !ap.destinationSlug || filteredSlugSet.has(ap.destinationSlug)
    );
  }, [showAllAirports, activeRegion, filteredDestinations.length, allDestinations.length, filteredSlugSet]);

  // Initialize D3 zoom behavior
  useEffect(() => {
    if (!svgRef.current || !zoomLayerRef.current) return;
    const svg = d3.select(svgRef.current);
    const g = d3.select(zoomLayerRef.current);

    let lastReportedScale = 1;
    const zoomBehavior = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 6])
      .translateExtent([
        [-60, -40],
        [MAP_WIDTH + 60, MAP_HEIGHT + 40],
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
    zoomBehaviorRef.current = zoomBehavior;

    return () => {
      svg.on('.zoom', null);
    };
  }, []);

  const zoomToCoordinates = (coords: [number, number], scale = 2.4) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    const projected = projection(coords);
    if (!projected) return;
    const [px, py] = projected;
    const transform = d3.zoomIdentity
      .translate(MAP_WIDTH / 2, MAP_HEIGHT / 2)
      .scale(scale)
      .translate(-px, -py);

    d3.select(svgRef.current)
      .transition()
      .duration(450)
      .ease(d3.easeCubicOut)
      .call(zoomBehaviorRef.current.transform, transform);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(400)
      .ease(d3.easeCubicOut)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };

  const handleStepZoom = (factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(250)
      .call(zoomBehaviorRef.current.scaleBy, factor);
  };

  // Auto-focus map when user switches region filter
  useEffect(() => {
    if (activeRegion === 'all') {
      handleResetZoom();
    } else if (activeRegion === 'asian') {
      zoomToCoordinates([106, 15], 2.15);
    } else if (activeRegion === 'schengen') {
      zoomToCoordinates([12, 49], 2.75);
    } else if (activeRegion === 'middle_east_other') {
      zoomToCoordinates([34, 8], 1.85);
    } else if (activeRegion === 'english') {
      handleResetZoom();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRegion]);

  const handleSelectRoute = (route: FeaturedTravelRoute) => {
    setSelectedRouteId(route.id);
    const firstDestStop = route.stops.find((s) => s.slug);
    if (firstDestStop?.slug) {
      setSelectedSlug(firstDestStop.slug);
      setActivePoiName(null);
    }
    // Compute geographic midpoint of route stops
    const avgLng = route.stops.reduce((acc, s) => acc + s.coordinates[0], 0) / route.stops.length;
    const avgLat = route.stops.reduce((acc, s) => acc + s.coordinates[1], 0) / route.stops.length;
    if (route.id === 'route-commonwealth') {
      handleResetZoom();
    } else {
      zoomToCoordinates([avgLng, avgLat], route.id === 'route-schengen' ? 2.8 : 2.1);
    }
  };

  const handleSelectDestination = (slug: string, shouldZoom = false) => {
    setSelectedSlug(slug);
    setActivePoiName(null);
    const geo = DESTINATION_GEO_MAP[slug];
    if (shouldZoom && geo) {
      zoomToCoordinates(geo.coordinates, 2.6);
    }
  };

  const handleSelectPoi = (poi: DestinationPointOfInterest) => {
    setActivePoiName(poi.name);
    zoomToCoordinates(poi.coordinates, 3.2);
  };

  const handleSelectGlobalAirport = (ap: GlobalAirportPoint) => {
    if (ap.destinationSlug) {
      setSelectedSlug(ap.destinationSlug);
      const destGeo = DESTINATION_GEO_MAP[ap.destinationSlug];
      const matchedPoi = destGeo?.pois.find((p) => p.code === ap.code);
      setActivePoiName(matchedPoi ? matchedPoi.name : null);
    }
    zoomToCoordinates(ap.coordinates, 3.1);
  };

  // Precompute great-circle LineString paths for all featured routes
  const routeArcs = useMemo(() => {
    return FEATURED_TRAVEL_ROUTES.map((route) => {
      const segments = route.stops.slice(0, -1).map((stop, idx) => {
        const next = route.stops[idx + 1];
        const geoLine: d3.GeoPermissibleObjects = {
          type: 'LineString',
          coordinates: [stop.coordinates, next.coordinates],
        };
        return {
          key: `${route.id}-${idx}`,
          d: pathGenerator(geoLine) || '',
        };
      });
      return {
        route,
        segments,
      };
    });
  }, [pathGenerator]);

  return (
    <section
      aria-label="Interactive Global Routes and Points of Interest Map"
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
    >
      {/* Top Toolbar: Featured Travel Routes & Zoom Controls */}
      <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-[#F4F8FC]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#DFC17B]">
            <Route className="w-3.5 h-3.5" />
            <span>Interactive D3 Route & Point-of-Interest Map</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-[#1E3246]">
            Featured Travel Corridors & Destination Gateways
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {FEATURED_TRAVEL_ROUTES.map((route) => {
            const active = selectedRouteId === route.id;
            return (
              <button
                key={route.id}
                type="button"
                onClick={() => handleSelectRoute(route)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-[#1E3246] text-white border-[#1E3246]'
                    : 'bg-white text-[#172B45] border-slate-200 hover:border-[#DFC17B]'
                }`}
              >
                <svg width="10" height="10" viewBox="0 0 10 10" className="shrink-0" aria-hidden="true">
                  <circle cx="5" cy="5" r="5" fill={route.color} />
                </svg>
                <span>{route.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Map + Inspector Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Interactive D3 Map Viewport */}
        <div className="lg:col-span-8 relative bg-[#EAF3FA] border-b lg:border-b-0 lg:border-r border-slate-200 min-h-[360px] sm:min-h-[440px]">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            className="w-full h-full block cursor-grab active:cursor-grabbing select-none"
            role="img"
            aria-label="Interactive D3 world map displaying travel routes and destination points of interest"
          >
            <g ref={zoomLayerRef}>
              {/* Graticule grid */}
              <path d={graticulePath} fill="none" stroke="#D2E3F2" strokeWidth={0.6 / Math.sqrt(zoomScale)} />

              {/* World countries */}
              <g>
                {worldFeatures.map((feat, idx) => {
                  const countryName = feat.properties?.name || '';
                  const dest = countryNameToDest.get(countryName);
                  const isCovered = Boolean(dest);
                  const isFilteredIn = dest ? filteredSlugSet.has(dest.slug) : false;
                  const isSelected = dest?.slug === selectedSlug;
                  const dAttr = pathGenerator(feat as unknown as d3.GeoPermissibleObjects) || '';

                  let fill = '#FFFFFF';
                  if (isSelected) fill = '#1E3246';
                  else if (isFilteredIn) fill = '#CBE4F7';
                  else if (isCovered) fill = '#E5EFF7';

                  return (
                    <path
                      key={feat.id ?? `${countryName}-${idx}`}
                      d={dAttr}
                      fill={fill}
                      stroke={isSelected ? '#0D2540' : '#B7CDE0'}
                      strokeWidth={(isSelected ? 1.1 : 0.55) / Math.sqrt(zoomScale)}
                      className={isCovered ? 'cursor-pointer transition-colors duration-150 hover:opacity-90' : ''}
                      onClick={() => {
                        if (dest) handleSelectDestination(dest.slug, true);
                      }}
                      onMouseEnter={() => {
                        if (!dest) return;
                        setHoveredInfo({
                          name: dest.name,
                          capital: dest.capital,
                          airport: dest.flightInfo.arrivalAirports.map((a) => a.code).join(' · '),
                        });
                      }}
                      onMouseLeave={() => setHoveredInfo(null)}
                    />
                  );
                })}
              </g>

              {/* Featured Travel Route Great-Circle Arcs */}
              <g>
                {routeArcs.map(({ route, segments }) => {
                  const isActive = route.id === selectedRouteId;
                  return segments.map((seg) => (
                    <path
                      key={seg.key}
                      d={seg.d}
                      fill="none"
                      stroke={route.color}
                      strokeWidth={(isActive ? 2.4 : 1.1) / Math.sqrt(zoomScale)}
                      strokeDasharray={isActive ? `${5 / Math.sqrt(zoomScale)} ${3 / Math.sqrt(zoomScale)}` : undefined}
                      strokeOpacity={isActive ? 0.95 : 0.22}
                      strokeLinecap="round"
                      pointerEvents="none"
                    />
                  ));
                })}
              </g>

              {/* Route Stop Hub Markers (for active route) */}
              {activeRoute &&
                activeRoute.stops.map((stop, idx) => {
                  const pt = projection(stop.coordinates);
                  if (!pt) return null;
                  const invScale = 1 / Math.sqrt(zoomScale);
                  return (
                    <g
                      key={`${activeRoute.id}-stop-${stop.code}`}
                      transform={`translate(${pt[0]}, ${pt[1]})`}
                      className={stop.slug ? 'cursor-pointer' : ''}
                      onClick={() => {
                        if (stop.slug) handleSelectDestination(stop.slug, true);
                      }}
                    >
                      <circle
                        r={7.5 * invScale}
                        fill="#FFFFFF"
                        stroke={activeRoute.color}
                        strokeWidth={2 * invScale}
                      />
                      <text
                        y={2.8 * invScale}
                        textAnchor="middle"
                        fontSize={7.5 * invScale}
                        fontWeight={700}
                        fill="#1E3246"
                      >
                        {idx + 1}
                      </text>
                      <text
                        y={-11 * invScale}
                        textAnchor="middle"
                        fontSize={8.5 * invScale}
                        fontWeight={700}
                        fill="#1E3246"
                        stroke="#EAF3FA"
                        strokeWidth={2.5 * invScale}
                        paintOrder="stroke"
                      >
                        {stop.code}
                      </text>
                    </g>
                  );
                })}

              {/* All Filtered Destination Markers */}
              <g>
                {filteredDestinations.map((dest) => {
                  const geo = DESTINATION_GEO_MAP[dest.slug];
                  if (!geo) return null;
                  const pt = projection(geo.coordinates);
                  if (!pt) return null;
                  const isSelected = dest.slug === selectedSlug;
                  const invScale = 1 / Math.sqrt(zoomScale);
                  const isOnActiveRoute = activeRoute?.stops.some((s) => s.slug === dest.slug);
                  if (isOnActiveRoute && !isSelected) return null;

                  return (
                    <g
                      key={dest.slug}
                      transform={`translate(${pt[0]}, ${pt[1]})`}
                      className="cursor-pointer"
                      onClick={() => handleSelectDestination(dest.slug, true)}
                      onMouseEnter={() => {
                        setHoveredInfo({
                          name: dest.name,
                          capital: dest.capital,
                          airport: dest.flightInfo.arrivalAirports.map((a) => a.code).join(' · '),
                        });
                      }}
                      onMouseLeave={() => setHoveredInfo(null)}
                    >
                      {isSelected && (
                        <circle
                          r={11 * invScale}
                          fill="#DEC17E"
                          fillOpacity={0.28}
                          stroke="#DEC17E"
                          strokeWidth={1.2 * invScale}
                        />
                      )}
                      <circle
                        r={(isSelected ? 5.2 : hasCountryPhoto(dest.slug) ? 3.8 : 2.9) * invScale}
                        fill={isSelected ? '#DEC17E' : '#1E3246'}
                        stroke="#FFFFFF"
                        strokeWidth={1.1 * invScale}
                      />
                    </g>
                  );
                })}
              </g>

              {/* Global & Filtered Arrival Airports Layer */}
              {showAllAirports && (
                <g>
                  {visibleAirports.map((ap) => {
                    const pt = projection(ap.coordinates);
                    if (!pt) return null;
                    const invScale = 1 / Math.sqrt(zoomScale);
                    const isSelectedDestAirport = ap.destinationSlug === selectedSlug;
                    if (isSelectedDestAirport) return null;

                    return (
                      <g
                        key={`airport-${ap.code}`}
                        transform={`translate(${pt[0]}, ${pt[1]})`}
                        className="cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectGlobalAirport(ap);
                        }}
                        onMouseEnter={() => {
                          setHoveredInfo({
                            name: `${ap.airportName} (${ap.code})`,
                            capital: `${ap.city}, ${ap.country}`,
                            airport: ap.region,
                          });
                        }}
                        onMouseLeave={() => setHoveredInfo(null)}
                      >
                        <rect
                          x={-2.2 * invScale}
                          y={-2.2 * invScale}
                          width={4.4 * invScale}
                          height={4.4 * invScale}
                          transform="rotate(45)"
                          fill="#DFC17B"
                          stroke="#1E3246"
                          strokeWidth={0.75 * invScale}
                          fillOpacity={0.9}
                        />
                        {zoomScale >= 2.2 && (
                          <text
                            x={5.5 * invScale}
                            y={2.5 * invScale}
                            fontSize={7 * invScale}
                            fontWeight={600}
                            fill="#1E3246"
                            stroke="#FFFFFF"
                            strokeWidth={2 * invScale}
                            paintOrder="stroke"
                          >
                            {ap.code}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Selected Country Points of Interest (POIs) */}
              {selectedGeo &&
                selectedGeo.pois.map((poi) => {
                  const pt = projection(poi.coordinates);
                  if (!pt) return null;
                  const invScale = 1 / Math.sqrt(zoomScale);
                  const isActivePoi = activePoiName === poi.name;
                  const poiColor = poi.kind === 'airport' ? '#DFC17B' : '#DEC17E';

                  return (
                    <g
                      key={`${selectedGeo.slug}-${poi.name}`}
                      transform={`translate(${pt[0]}, ${pt[1]})`}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectPoi(poi);
                      }}
                      onMouseEnter={() => {
                        setHoveredInfo({
                          name: poi.name,
                          capital: selectedDest?.name || '',
                          airport: poi.note,
                        });
                      }}
                      onMouseLeave={() => setHoveredInfo(null)}
                    >
                      <circle
                        r={(isActivePoi ? 7 : 5) * invScale}
                        fill={poiColor}
                        stroke="#1E3246"
                        strokeWidth={1.2 * invScale}
                      />
                      {zoomScale >= 1.5 && (
                        <text
                          x={8 * invScale}
                          y={3 * invScale}
                          fontSize={8 * invScale}
                          fontWeight={600}
                          fill="#0F2540"
                          stroke="#FFFFFF"
                          strokeWidth={2.5 * invScale}
                          paintOrder="stroke"
                        >
                          {poi.name}
                        </text>
                      )}
                    </g>
                  );
                })}
            </g>
          </svg>

          {/* Map Controls Overlay */}
          <div className="absolute top-3 right-3 flex flex-col gap-1 bg-white/95 border border-slate-200 rounded-xl p-1 shadow-sm">
            <button
              type="button"
              onClick={() => handleStepZoom(1.5)}
              aria-label="Zoom in map"
              className="p-1.5 rounded-lg text-[#1E3246] hover:bg-[#F4F8FC]"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleStepZoom(0.67)}
              aria-label="Zoom out map"
              className="p-1.5 rounded-lg text-[#1E3246] hover:bg-[#F4F8FC]"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleResetZoom}
              aria-label="Reset map view"
              className="p-1.5 rounded-lg text-[#1E3246] hover:bg-[#F4F8FC] border-t border-slate-100"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Map Legend Bar */}
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto bg-white/95 border border-slate-200 rounded-xl px-3.5 py-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600 shadow-sm">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1E3246]" />
              Covered Destination ({filteredDestinations.length})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#DEC17E] border border-[#1E3246]" />
              Landmark POI
            </span>
            <button
              type="button"
              onClick={() => setShowAllAirports((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border transition-colors ${
                showAllAirports
                  ? 'bg-[#EAF5FC] border-[#DFC17B] text-[#1E3246] font-semibold'
                  : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#DFC17B] border border-[#1E3246]" />
              All Airports ({visibleAirports.length || GLOBAL_AIRPORT_MARKERS.length})
            </button>
            <span className="hidden sm:inline text-slate-400">Drag or scroll to inspect · Click country or airport</span>
          </div>

          {/* Hover Readout Card */}
          {hoveredInfo && (
            <div className="pointer-events-none absolute top-3 left-3 z-20 px-3 py-2 rounded-xl bg-[#1E3246]/95 text-white text-xs shadow-sm border border-white/15">
              <div className="font-bold">{hoveredInfo.name}</div>
              <div className="text-[11px] text-slate-200 font-mono">
                {hoveredInfo.capital}
                {hoveredInfo.airport ? ` · ${hoveredInfo.airport}` : ''}
              </div>
            </div>
          )}
        </div>

        {/* Right Route & Destination POI Inspector */}
        <div className="lg:col-span-4 bg-white flex flex-col justify-between divide-y divide-slate-100">
          {selectedDest && (
            <div className="p-5 space-y-4">
              {hasCountryPhoto(selectedDest.slug) ? (
                <DestinationArtwork
                  slug={selectedDest.slug}
                  theme={selectedDest.visualTheme}
                  label={selectedDest.name}
                  subtitle={`${selectedDest.capital} · ${selectedDest.currency}`}
                  className="aspect-[16/9] w-full rounded-xl"
                />
              ) : (
                <div className="rounded-xl bg-[#162636] text-white p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#DEC17E]">
                      Country Guide
                    </div>
                    <div className="text-base font-display font-bold truncate mt-0.5">{selectedDest.name}</div>
                    <div className="text-xs text-slate-200/90 truncate mt-0.5">
                      {selectedDest.capital} · {selectedDest.currency}
                    </div>
                  </div>
                  <span className="shrink-0 w-10 h-10 rounded-lg bg-white/10 border border-white/15 text-[#DEC17E] font-mono text-xs font-semibold flex items-center justify-center tracking-wider">
                    {getDestinationIsoCode(selectedDest.slug, selectedDest.name)}
                  </span>
                </div>
              )}

              <p className="text-xs text-slate-600 leading-relaxed">{selectedDest.tagline}</p>

              {/* Country Points of Interest */}
              {selectedGeo && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#1E3246] flex items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-[#DFC17B]" />
                      <span>Points of Interest & Gateways</span>
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      {selectedGeo.pois.filter((p) => p.kind === 'airport').length} airports
                    </span>
                  </div>
                  <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                    {selectedGeo.pois.map((poi) => {
                      const isActive = activePoiName === poi.name;
                      return (
                        <button
                          key={poi.name}
                          type="button"
                          onClick={() => handleSelectPoi(poi)}
                          className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors flex items-start gap-2.5 ${
                            isActive
                              ? 'bg-[#F4F8FC] border-[#DFC17B]'
                              : 'bg-white border-slate-200 hover:border-[#DFC17B]'
                          }`}
                        >
                          {poi.kind === 'airport' ? (
                            <Plane className="w-3.5 h-3.5 text-[#DFC17B] shrink-0 mt-0.5" />
                          ) : (
                            <MapPin className="w-3.5 h-3.5 text-[#DEC17E] shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-[#1E3246] truncate">{poi.name}</div>
                            <div className="text-[11px] text-slate-500 truncate">{poi.note}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Link
                  to={selectedDest.urlPath}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1E3246] text-white text-xs font-semibold hover:bg-[#0D2540] whitespace-nowrap"
                >
                  <span>Open Country Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    const activePoi = selectedGeo?.pois.find(
                      (p) => p.name === activePoiName && p.kind === 'airport' && p.code
                    );
                    const matchedArrival = activePoi?.code
                      ? selectedDest.flightInfo.arrivalAirports.find((a) => a.code === activePoi.code)
                      : undefined;
                    const targetAirport = matchedArrival || selectedDest.flightInfo.arrivalAirports[0];
                    openWidget('flights', {
                      toAirport: targetAirport
                        ? `${targetAirport.city} (${targetAirport.code})`
                        : selectedDest.name,
                    });
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#DEC17E] text-[#1E3246] text-xs font-semibold hover:bg-[#e5a920] whitespace-nowrap shrink-0"
                >
                  Quote Flight
                </button>
              </div>
            </div>
          )}

          {/* Active Travel Route Stops */}
          {activeRoute && (
            <div className="p-5 bg-[#F4F8FC] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1E3246]">{activeRoute.name}</span>
                <span className="text-[11px] text-slate-500">{activeRoute.flightDurationEstimate}</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {activeRoute.stops.map((stop, idx) => {
                  const isStopSelected = stop.slug && stop.slug === selectedSlug;
                  return (
                    <React.Fragment key={`${activeRoute.id}-${stop.code}`}>
                      <button
                        type="button"
                        disabled={!stop.slug}
                        onClick={() => {
                          if (stop.slug) handleSelectDestination(stop.slug, true);
                        }}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                          isStopSelected
                            ? 'bg-[#1E3246] text-white border-[#1E3246]'
                            : stop.slug
                              ? 'bg-white text-[#1E3246] border-slate-200 hover:border-[#DFC17B]'
                              : 'bg-slate-100 text-slate-500 border-slate-200 cursor-default'
                        }`}
                      >
                        <span className="font-mono">{stop.code}</span>
                        <span>{stop.label}</span>
                      </button>
                      {idx < activeRoute.stops.length - 1 && (
                        <span className="text-slate-400 text-xs" aria-hidden="true">→</span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
