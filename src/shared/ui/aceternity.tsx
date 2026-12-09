import React from 'react';
import { cn } from '../../shared/lib/utils.ts';

const BEAM_PATHS = [
  'M -60 40 C 220 180 480 20 860 190 T 1480 120',
  'M -40 180 C 310 60 640 280 990 110 T 1500 240',
  'M 40 310 C 380 140 720 340 1100 180 T 1460 60',
] as const;

export const BackgroundBeams = React.memo(function BackgroundBeams({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <svg
        viewBox="0 0 1440 360"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-35"
      >
        <defs>
          <linearGradient id="aceternity-beam-sky" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DFC17B" stopOpacity="0" />
            <stop offset="50%" stopColor="#DFC17B" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#DEC17E" stopOpacity="0" />
          </linearGradient>
        </defs>
        {BEAM_PATHS.map((d, idx) => (
          <g key={d}>
            <path d={d} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
            <path
              d={d}
              fill="none"
              stroke="url(#aceternity-beam-sky)"
              strokeWidth="1.6"
              strokeDasharray="160 900"
              className="pwt-beam-path"
              style={
                {
                  '--beam-duration': `${6 + idx * 1.4}s`,
                  '--beam-delay': `${idx * 0.8}s`,
                } as React.CSSProperties
              }
            />
          </g>
        ))}
      </svg>
    </div>
  );
});

interface HoverBorderGradientProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  containerClassName?: string;
}

export function HoverBorderGradient({
  children,
  className,
  containerClassName,
  ...props
}: HoverBorderGradientProps) {
  return (
    <button
      className={cn(
        'group relative inline-flex rounded-xl p-[1.5px] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC17B]',
        containerClassName
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#DFC17B] via-[#DEC17E] to-[#DFC17B] opacity-70 group-hover:opacity-100 transition-opacity duration-200"
      />
      <span
        className={cn(
          'relative inline-flex items-center gap-2 rounded-[10.5px] bg-[#1E3246] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors group-hover:bg-[#0D2540] whitespace-nowrap',
          className
        )}
      >
        {children}
      </span>
    </button>
  );
}

export function BentoGrid({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('grid grid-cols-1 md:grid-cols-3 gap-4 max-w-7xl mx-auto', className)}>
      {children}
    </div>
  );
}

export function BentoGridItem({
  className,
  title,
  description,
  header,
  icon,
}: {
  className?: string;
  title: string;
  description: string;
  header?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'group rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 hover:border-[#DFC17B] transition-colors',
        className
      )}
    >
      {header && <div className="overflow-hidden rounded-xl border border-slate-100 bg-[#F4F8FC]">{header}</div>}
      <div className="space-y-1.5 transition-transform duration-200 group-hover:translate-x-0.5">
        <div className="flex items-center gap-2 text-sm font-bold text-[#1E3246]">
          {icon}
          <span>{title}</span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
