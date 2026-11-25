// ─────────────────────────────────────────────────────────────
//  OMEN — The Descent Engine  |  Descent Provider (The Brain)
//  Combines scroll + time + inactivity into one unified
//  darkness intensity (0–1). Never decreases. Triggers takeover
//  exactly once when intensity reaches the configured threshold.
// ─────────────────────────────────────────────────────────────
import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DescentContextValue, DescentPhase } from './descent.types';
import { useScrollTrigger } from './useScrollTrigger';
import { useTimeTrigger } from './useTimeTrigger';
import { useInactivityTrigger } from './useInactivityTrigger';
import { DarknessOverlay } from './DarknessOverlay';
import { TakeoverSequence } from './TakeoverSequence';

/** Derive the named phase from the intensity value */
function toPhase(intensity: number, taken: boolean): DescentPhase {
  if (taken) return 'complete';
  if (intensity >= 0.99) return 'takeover';
  if (intensity >= 0.65) return 'imminent';
  if (intensity >= 0.30) return 'descending';
  if (intensity >= 0.08) return 'awakening';
  return 'dormant';
}

export const DescentContext = createContext<DescentContextValue>({
  scrollProgress: 0,
  activeTimeProgress: 0,
  inactivityProgress: 0,
  isIdleDisturbed: false,
  darknessIntensity: 0,
  descentPhase: 'dormant',
  takeoverTriggered: false,
  triggerTakeover: () => {},
});

interface Props {
  children: React.ReactNode;
}

export function DescentProvider({ children }: Props) {
  const { scrollProgress, scrollDarkness }         = useScrollTrigger();
  const { timeProgress }                           = useTimeTrigger();
  const { inactivityProgress, isIdleDisturbed }    = useInactivityTrigger();

  // The ratcheted (never-decreasing) darkness intensity
  const peakIntensity = useRef(0);
  const [darknessIntensity, setDarknessIntensity] = useState(0);
  const [takeoverTriggered, setTakeoverTriggered] = useState(false);
  const [showTakeover, setShowTakeover]           = useState(false);

  // ── Combine triggers every time any changes ──────────────
  useEffect(() => {
    if (takeoverTriggered) return; // already done

    // Primary driver is whichever of scroll or active-time has progressed furthest,
    // reinforced by the secondary trigger and inactivity acceleration so no single
    // trigger caps the others below 1.0.
    const primary = Math.max(scrollDarkness, timeProgress);
    const secondaryBoost = Math.min(scrollDarkness, timeProgress) * 0.25;
    const inactivityBoost = inactivityProgress * 0.6;
    const combined = primary + secondaryBoost + inactivityBoost;

    const clamped = Math.min(combined, 1);

    // Ratchet: never go below what we've already reached
    peakIntensity.current = Math.max(peakIntensity.current, clamped);
    setDarknessIntensity(peakIntensity.current);
    document.documentElement.style.setProperty(
      '--descent-intensity',
      peakIntensity.current.toFixed(3),
    );

    // Trigger takeover threshold (only right at ~100% descent)
    if (peakIntensity.current >= 0.99 && !takeoverTriggered) {
      setTakeoverTriggered(true);
      setShowTakeover(true);
    }
  }, [scrollDarkness, timeProgress, inactivityProgress, takeoverTriggered]);

  const triggerTakeover = useCallback(() => {
    if (takeoverTriggered) return;
    setTakeoverTriggered(true);
    setShowTakeover(true);
  }, [takeoverTriggered]);

  const descentPhase = toPhase(darknessIntensity, takeoverTriggered && !showTakeover);

  const value = useMemo<DescentContextValue>(() => ({
    scrollProgress,
    activeTimeProgress: timeProgress,
    inactivityProgress,
    isIdleDisturbed,
    darknessIntensity,
    descentPhase,
    takeoverTriggered,
    triggerTakeover,
  }), [
    scrollProgress, timeProgress, inactivityProgress, isIdleDisturbed,
    darknessIntensity, descentPhase, takeoverTriggered, triggerTakeover,
  ]);

  return (
    <DescentContext.Provider value={value}>
      {children}

      {/* ── The visual vignette layer (always present once awakened) ── */}
      <DarknessOverlay />

      {/* ── The final cinematic takeover sequence ── */}
      {showTakeover && <TakeoverSequence />}
    </DescentContext.Provider>
  );
}

