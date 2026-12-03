import { useState, useCallback, useRef, useEffect } from 'react';
import type { HorrorIntensity } from './useHorrorPreferences.js';
import { playUiSound } from '../services/uiAudio.js';

export type VisualEffectType =
  | 'flicker'
  | 'flash'
  | 'dark_atmosphere'
  | 'glitch'
  | 'vignette_pulse';

export interface ActiveVisualEffect {
  id: string;
  type: VisualEffectType;
  intensity: HorrorIntensity;
  durationMs: number;
  count: number;
  startedAt: number;
}

export interface TriggerVisualEffectOptions {
  type: VisualEffectType;
  durationMs?: number;
  count?: number;
  intensity?: HorrorIntensity;
}

export interface UseVisualEffectsOptions {
  horrorEnabled: boolean;
  effectiveIntensity: HorrorIntensity;
}

export function useVisualEffects({
  horrorEnabled,
  effectiveIntensity,
}: UseVisualEffectsOptions) {
  const [activeEffects, setActiveEffects] = useState<ActiveVisualEffect[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const clearAllVisualEffects = useCallback(() => {
    for (const timer of timersRef.current.values()) {
      clearTimeout(timer);
    }
    timersRef.current.clear();
    setActiveEffects([]);
  }, []);

  const stopVisualEffectByType = useCallback((type: VisualEffectType) => {
    setActiveEffects((prev) => {
      const remaining: ActiveVisualEffect[] = [];
      for (const eff of prev) {
        if (eff.type === type) {
          const t = timersRef.current.get(eff.id);
          if (t) {
            clearTimeout(t);
            timersRef.current.delete(eff.id);
          }
        } else {
          remaining.push(eff);
        }
      }
      return remaining;
    });
  }, []);

  const triggerVisualEffect = useCallback(
    ({
      type,
      durationMs = type === 'dark_atmosphere' ? 12000 : 2200,
      count = type === 'flicker' ? 3 : 1,
      intensity,
    }: TriggerVisualEffectOptions): { ok: boolean; reason?: string; effectId?: string } => {
      if (!horrorEnabled) {
        return {
          ok: false,
          reason: 'Visual horror effects are disabled in your Device Settings.',
        };
      }

      const clampedDuration = Math.max(400, Math.min(durationMs, 30000));
      const clampedCount = Math.max(1, Math.min(count, 8));
      const resolvedIntensity: HorrorIntensity =
        effectiveIntensity === 'reduced' ? 'reduced' : intensity ?? 'full';

      const id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      const effect: ActiveVisualEffect = {
        id,
        type,
        intensity: resolvedIntensity,
        durationMs: clampedDuration,
        count: clampedCount,
        startedAt: Date.now(),
      };

      setActiveEffects((prev) => [
        ...prev.filter((e) => e.type !== type),
        effect,
      ]);

      const existingTimer = timersRef.current.get(id);
      if (existingTimer) clearTimeout(existingTimer);

      const timer = setTimeout(() => {
        timersRef.current.delete(id);
        setActiveEffects((prev) => prev.filter((e) => e.id !== id));
      }, clampedDuration);
      timersRef.current.set(id, timer);

      if (type === 'flash') {
        playUiSound('fxFlash', 0.78, 400);
      } else if (type === 'glitch' || type === 'flicker') {
        playUiSound('fxGlitch', 0.68, 400);
      } else {
        playUiSound('fxHeartbeat', 0.72, 1000);
      }

      return { ok: true, effectId: id };
    },
    [horrorEnabled, effectiveIntensity]
  );

  useEffect(() => {
    if (!horrorEnabled) {
      clearAllVisualEffects();
    }
  }, [horrorEnabled, clearAllVisualEffects]);

  useEffect(() => {
    return () => {
      clearAllVisualEffects();
    };
  }, [clearAllVisualEffects]);

  return {
    activeEffects,
    triggerVisualEffect,
    stopVisualEffectByType,
    clearAllVisualEffects,
  };
}

