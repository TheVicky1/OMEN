import type { ActiveReaction } from '../../../hooks/useMeetingReactions';
import type { HorrorIntensity } from '../../../hooks/useHorrorPreferences';

export interface HorrorAnimationProps {
  reaction: ActiveReaction;
  intensity: HorrorIntensity;
  isLowPower: boolean;
  onTriggerStageShake?: () => void;
}

export function isLowPowerDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const isNarrow = window.innerWidth < 640;
  const lowCores = typeof navigator !== 'undefined' && (navigator.hardwareConcurrency ?? 4) <= 4;
  return isNarrow || lowCores;
}

