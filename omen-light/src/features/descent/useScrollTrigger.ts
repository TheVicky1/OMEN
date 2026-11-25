// ─────────────────────────────────────────────────────────────
//  OMEN — The Descent Engine  |  Scroll Trigger Hook
//  Tracks scroll progress (never decreasing) and maps it to
//  a darkness contribution using configurable thresholds.
// ─────────────────────────────────────────────────────────────
import { useEffect, useRef, useState } from 'react';
import { DESCENT_CONFIG } from './descent.config';

const { scroll: S } = DESCENT_CONFIG;

/** Map a scroll fraction (0–1) → darkness contribution (0–1) */
function scrollToDarkness(progress: number): number {
  if (progress <= S.noEffect)         return 0;
  if (progress <= S.subtleStart)      return mapRange(progress, S.noEffect, S.subtleStart, 0, 0.15);
  if (progress <= S.progressiveStart) return mapRange(progress, S.subtleStart, S.progressiveStart, 0.15, 0.35);
  if (progress <= S.strongStart)      return mapRange(progress, S.progressiveStart, S.strongStart, 0.35, 0.65);
  if (progress <= S.prepareStart)     return mapRange(progress, S.strongStart, S.prepareStart, 0.65, 0.90);
  return mapRange(progress, S.prepareStart, S.takeoverAt, 0.90, 1.0);
}

function mapRange(v: number, a: number, b: number, c: number, d: number): number {
  return c + ((v - a) / (b - a)) * (d - c);
}

export function useScrollTrigger() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollDarkness, setScrollDarkness] = useState(0);
  const peakDarkness = useRef(0);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    const getScrollMetrics = () => {
      const scrollY = Math.max(
        window.scrollY || 0,
        document.documentElement.scrollTop || 0,
        document.body.scrollTop || 0,
      );
      const scrollHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight,
      );
      const maxScroll = scrollHeight - window.innerHeight;
      return { scrollY, maxScroll };
    };

    const handleScroll = () => {
      if (rafId.current !== null) return; // already scheduled
      rafId.current = requestAnimationFrame(() => {
        rafId.current = null;
        const { scrollY, maxScroll } = getScrollMetrics();
        if (maxScroll <= 0) return; // page too short

        const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);
        setScrollProgress(progress);

        const rawDarkness = scrollToDarkness(progress);
        // Never decrease — ratchet up only
        peakDarkness.current = Math.max(peakDarkness.current, rawDarkness);
        setScrollDarkness(peakDarkness.current);
      });
    };

    // Capture-phase listener on document catches scroll whether html, body, or window scrolls
    document.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll(); // initialise on mount
    return () => {
      document.removeEventListener('scroll', handleScroll, { capture: true });
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }
    };
  }, []);

  return { scrollProgress, scrollDarkness };
}

