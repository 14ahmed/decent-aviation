import React from 'react';

/**
 * Lightweight GPU-composited SVG confirmation beacon visually matching the orbital Lottie badge
 * without bundling the ~290 KB lottie-web runtime on initial page load.
 */
export const LottieFlightBadge = React.memo(function LottieFlightBadge({
  className = 'w-12 h-12 shrink-0',
}: {
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={className}>
      <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
        <circle
          cx="60"
          cy="60"
          r="44"
          stroke="rgba(22, 163, 74, 0.85)"
          strokeWidth="4"
          strokeDasharray="12 8"
          strokeLinecap="round"
          className="pwt-orbit-ring"
        />
        <g className="pwt-beacon-core">
          <circle cx="60" cy="60" r="21" fill="rgba(22, 163, 74, 0.15)" />
          <circle cx="60" cy="60" r="9" fill="rgb(22, 163, 74)" />
        </g>
      </svg>
    </div>
  );
});
