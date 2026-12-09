import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue, useSpring } from 'motion/react';
import { cn } from '../../shared/lib/utils.ts';

interface NumberTickerProps {
  value: number;
  suffix?: string;
  className?: string;
}

export function NumberTicker({ value, suffix = '', className }: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-20px' });
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, { stiffness: 100, damping: 24 });
  const [display, setDisplay] = useState(value.toLocaleString());

  useEffect(() => {
    const unsub = spring.on('change', (latest) => {
      setDisplay(Math.round(latest).toLocaleString());
    });
    return () => unsub();
  }, [spring]);

  useEffect(() => {
    if (!inView) return;
    const ctrl = animate(motionVal, value, { duration: 0.9, ease: [0.16, 1, 0.3, 1] });
    return () => ctrl.stop();
  }, [inView, motionVal, value]);

  return (
    <span ref={ref} className={cn('font-mono tabular-nums', className)}>
      {display}
      {suffix}
    </span>
  );
}

/**
 * Border-only animated conic highlight using CSS mask exclusion
 * so card interiors and interactive controls remain unobstructed.
 */
export function BorderBeam({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 rounded-[inherit] p-[1.5px] overflow-hidden',
        className
      )}
      style={{
        WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        maskComposite: 'exclude',
      }}
    >
      <motion.div
        className="absolute -inset-1/2 opacity-65"
        style={{
          background:
            'conic-gradient(from 0deg, transparent 0deg, transparent 275deg, #DFC17B 320deg, #DEC17E 352deg, transparent 360deg)',
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  );
}

interface MarqueeProps {
  children: React.ReactNode;
  className?: string;
  durationSeconds?: number;
  pauseOnHover?: boolean;
}

export function Marquee({
  children,
  className,
  durationSeconds = 30,
  pauseOnHover = true,
}: MarqueeProps) {
  return (
    <div
      className={cn('group relative flex overflow-hidden gap-4 select-none', className)}
      style={{ '--marquee-duration': `${durationSeconds}s` } as React.CSSProperties}
    >
      {[0, 1].map((copyIdx) => (
        <div
          key={copyIdx}
          aria-hidden={copyIdx === 1}
          className={cn(
            'flex shrink-0 items-center gap-4 animate-marquee',
            pauseOnHover && 'animate-marquee-pause'
          )}
        >
          {children}
        </div>
      ))}
    </div>
  );
}

export function BlurFade({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-24px' }}
      transition={{ duration: 0.35, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
