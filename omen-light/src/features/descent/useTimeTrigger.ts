// ─────────────────────────────────────────────────────────────
//  OMEN — The Descent Engine  |  Active-Time Trigger Hook
//  Tracks actual active-tab time (not wall-clock).
//  Pauses when the tab is hidden; resumes when visible again.
// ─────────────────────────────────────────────────────────────
import { useEffect, useRef, useState } from 'react';
import { DESCENT_CONFIG } from './descent.config';

const { time: T } = DESCENT_CONFIG;

export function useTimeTrigger() {
  const [timeProgress, setTimeProgress] = useState(0);
  const activeMs = useRef(0);
  const lastTick = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const peakProgress = useRef(0);

  useEffect(() => {
    const start = () => {
      if (lastTick.current !== null) return; // already running
      lastTick.current = Date.now();
    };
    const pause = () => {
      if (lastTick.current === null) return;
      activeMs.current += Date.now() - lastTick.current;
      lastTick.current = null;
    };

    const handleVisibility = () => {
      if (document.hidden) pause(); else start();
    };

    // Tick every 500ms — lightweight
    intervalRef.current = setInterval(() => {
      if (lastTick.current === null) return; // paused
      const elapsed = activeMs.current + (Date.now() - lastTick.current);
      const usable = Math.max(0, elapsed - T.warmupDuration);
      const usableDuration = Math.max(1, T.totalDuration - T.warmupDuration);
      const raw = Math.min(usable / usableDuration, 1);
      peakProgress.current = Math.max(peakProgress.current, raw);
      setTimeProgress(peakProgress.current);
    }, 500);

    document.addEventListener('visibilitychange', handleVisibility);
    if (!document.hidden) start();

    return () => {
      pause();
      document.removeEventListener('visibilitychange', handleVisibility);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return { timeProgress };
}

