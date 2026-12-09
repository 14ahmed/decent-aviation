import React, { useEffect, useRef } from 'react';
import { animate, svg as animeSvg, stagger } from 'animejs';

export interface CorridorRouteItem {
  id: string;
  from: string;
  to: string;
  fromCode: string;
  toCode: string;
  duration: string;
  baseUsd: number;
  note: string;
}

interface HubPoint {
  code: string;
  city: string;
  x: number;
  y: number;
  labelDy?: number;
}

const HUB_POINTS: Record<string, HubPoint> = {
  JFK: { code: 'JFK', city: 'New York', x: 145, y: 92, labelDy: -12 },
  LHR: { code: 'LHR', city: 'London', x: 355, y: 66, labelDy: -12 },
  IST: { code: 'IST', city: 'Istanbul', x: 472, y: 90, labelDy: -12 },
  JED: { code: 'JED', city: 'Jeddah', x: 505, y: 152, labelDy: 19 },
  DXB: { code: 'DXB', city: 'Dubai', x: 572, y: 136, labelDy: 19 },
  KUL: { code: 'KUL', city: 'Kuala Lumpur', x: 742, y: 174, labelDy: -11 },
  SIN: { code: 'SIN', city: 'Singapore', x: 768, y: 192, labelDy: 19 },
  NRT: { code: 'NRT', city: 'Tokyo', x: 866, y: 94, labelDy: -12 },
  SYD: { code: 'SYD', city: 'Sydney', x: 896, y: 222, labelDy: 19 },
};

function buildArcPath(fromCode: string, toCode: string): string {
  const a = HUB_POINTS[fromCode];
  const b = HUB_POINTS[toCode];
  if (!a || !b) return '';
  const mx = (a.x + b.x) / 2;
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const lift = Math.min(72, Math.max(24, dist * 0.24));
  const my = Math.min(a.y, b.y) - lift;
  return `M ${a.x} ${a.y} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x} ${b.y}`;
}

interface CorridorRouteMapProps {
  corridors: CorridorRouteItem[];
  activeId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (corridor: CorridorRouteItem) => void;
}

export function CorridorRouteMap({
  corridors,
  activeId,
  onHover,
  onSelect,
}: CorridorRouteMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const paths = svgEl.querySelectorAll('.corridor-arc-line');
    const drawables = animeSvg.createDrawable(paths);
    const drawAnim = animate(drawables, {
      draw: ['0 0', '0 1'],
      ease: 'inOutQuad',
      duration: 1100,
      delay: stagger(130),
    });

    const nodeAnim = animate(svgEl.querySelectorAll('.corridor-hub-dot'), {
      scale: [0.5, 1],
      opacity: [0, 1],
      duration: 480,
      delay: stagger(65),
      ease: 'outBack',
    });

    const motionAnims: ReturnType<typeof animate>[] = [];
    const tracers = svgEl.querySelectorAll('.corridor-beacon');
    paths.forEach((p, idx) => {
      const tracer = tracers[idx];
      if (!tracer) return;
      const motionPath = animeSvg.createMotionPath(p as SVGGeometryElement);
      const anim = animate(tracer, {
        ...motionPath,
        duration: 3200 + idx * 320,
        delay: idx * 280,
        loop: true,
        ease: 'inOutSine',
      });
      motionAnims.push(anim);
    });

    return () => {
      drawAnim.pause();
      nodeAnim.pause();
      motionAnims.forEach((a) => a.pause());
    };
  }, []);

  const highlightedCorridor = corridors.find((c) => c.id === activeId) || corridors[0];

  return (
    <div className="rounded-xl bg-[#0D1822] border border-slate-800/80 overflow-hidden">
      <div className="px-4 py-2.5 bg-[#121F2C] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-200 font-medium">
          {highlightedCorridor
            ? `${highlightedCorridor.fromCode} → ${highlightedCorridor.toCode} · ${highlightedCorridor.duration}`
            : 'International Trunk Corridors'}
        </span>
        <span className="text-slate-400">Hover or select any arc to fill your route</span>
      </div>
      <div className="relative px-2 py-3 sm:px-4">
        <svg
          ref={svgRef}
          viewBox="0 0 1000 260"
          role="img"
          aria-label="Interactive trunk flight corridors connecting New York, London, Istanbul, Jeddah, Dubai, Kuala Lumpur, Singapore, Tokyo, and Sydney"
          className="w-full h-44 sm:h-52 select-none"
        >
          <defs>
            <linearGradient id="pw-corridor-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#DFC17B" />
              <stop offset="100%" stopColor="#DEC17E" />
            </linearGradient>
            <radialGradient id="pw-map-glow" cx="55%" cy="48%" r="55%">
              <stop offset="0%" stopColor="#1E3246" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#0D1822" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="1000" height="260" fill="url(#pw-map-glow)" />

          {/* Subtle latitude / longitude gridlines */}
          {[55, 110, 165, 220].map((y) => (
            <line
              key={`lat-${y}`}
              x1="36"
              y1={y}
              x2="964"
              y2={y}
              stroke="rgba(255,255,255,0.05)"
              strokeDasharray="3 6"
            />
          ))}
          {[160, 320, 480, 640, 800].map((x) => (
            <line
              key={`lng-${x}`}
              x1={x}
              y1="16"
              x2={x}
              y2="244"
              stroke="rgba(255,255,255,0.05)"
              strokeDasharray="3 6"
            />
          ))}

          {/* Route arcs */}
          {corridors.map((corridor) => {
            const d = buildArcPath(corridor.fromCode, corridor.toCode);
            const isActive = activeId ? activeId === corridor.id : false;
            const isDimmed = Boolean(activeId && activeId !== corridor.id);
            return (
              <g
                key={corridor.id}
                className="cursor-pointer"
                onMouseEnter={() => onHover(corridor.id)}
                onMouseLeave={() => onHover(null)}
                onClick={() => onSelect(corridor)}
              >
                <path d={d} fill="none" stroke="transparent" strokeWidth="16" />
                <path
                  d={d}
                  fill="none"
                  stroke="rgba(222,193,126,0.14)"
                  strokeWidth="1.25"
                />
                <path
                  className="corridor-arc-line transition-opacity duration-200"
                  d={d}
                  fill="none"
                  stroke="url(#pw-corridor-grad)"
                  strokeWidth={isActive ? 3 : 1.9}
                  strokeLinecap="round"
                  opacity={isDimmed ? 0.28 : 0.92}
                />
                <circle
                  className="corridor-beacon"
                  r={isActive ? 4.2 : 2.8}
                  fill={isActive ? '#DEC17E' : '#DFC17B'}
                  opacity={isDimmed ? 0.25 : 0.95}
                />
              </g>
            );
          })}

          {/* Hub pins */}
          {Object.values(HUB_POINTS).map((hub) => {
            const isEndpoint =
              highlightedCorridor &&
              (highlightedCorridor.fromCode === hub.code || highlightedCorridor.toCode === hub.code);
            return (
              <g key={hub.code} className="corridor-hub-dot">
                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r={isEndpoint ? 8 : 5.5}
                  fill={isEndpoint ? 'rgba(222,193,126,0.22)' : 'rgba(222,193,126,0.16)'}
                />
                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r={isEndpoint ? 3.8 : 2.8}
                  fill={isEndpoint ? '#DEC17E' : '#FFFFFF'}
                />
                <text
                  x={hub.x}
                  y={hub.y + (hub.labelDy ?? -11)}
                  textAnchor="middle"
                  fill={isEndpoint ? '#DEC17E' : '#CBD5E1'}
                  fontSize="11"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fontWeight={isEndpoint ? '700' : '600'}
                >
                  {hub.code}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
