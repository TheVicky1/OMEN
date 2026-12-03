import { useState, useEffect, useCallback } from 'react';
import { setUiAudioPreferences } from '../services/uiAudio.js';

export type HorrorIntensity = 'full' | 'reduced';

export interface HorrorPreferences {
  enabled: boolean;
  intensity: HorrorIntensity;
}

export interface UseHorrorPreferencesReturn extends HorrorPreferences {
  prefersReducedMotion: boolean;
  effectiveIntensity: HorrorIntensity;
  setEnabled: (enabled: boolean) => void;
  setIntensity: (intensity: HorrorIntensity) => void;
}

const STORAGE_KEY = 'omen:horror-preferences';

const DEFAULT_PREFERENCES: HorrorPreferences = {
  enabled: true,
  intensity: 'full',
};

function readStoredPreferences(): HorrorPreferences {
  if (typeof window === 'undefined' || !window.localStorage) {
    return DEFAULT_PREFERENCES;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<HorrorPreferences>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      intensity: parsed.intensity === 'reduced' ? 'reduced' : 'full',
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function writeStoredPreferences(prefs: HorrorPreferences): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / private browsing errors
  }
}

function getSystemReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Manages user-controlled horror visual preferences (enable/disable, intensity)
 * and automatically respects OS-level prefers-reduced-motion accessibility settings.
 */
export function useHorrorPreferences(): UseHorrorPreferencesReturn {
  const [preferences, setPreferences] = useState<HorrorPreferences>(readStoredPreferences);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(getSystemReducedMotion);

  useEffect(() => {
    setUiAudioPreferences({ horrorEnabled: preferences.enabled });
  }, [preferences.enabled]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  const setEnabled = useCallback((enabled: boolean) => {
    setPreferences((prev) => {
      const next = { ...prev, enabled };
      writeStoredPreferences(next);
      return next;
    });
  }, []);

  const setIntensity = useCallback((intensity: HorrorIntensity) => {
    setPreferences((prev) => {
      const next = { ...prev, intensity };
      writeStoredPreferences(next);
      return next;
    });
  }, []);

  const effectiveIntensity: HorrorIntensity = prefersReducedMotion
    ? 'reduced'
    : preferences.intensity;

  return {
    enabled: preferences.enabled,
    intensity: preferences.intensity,
    prefersReducedMotion,
    effectiveIntensity,
    setEnabled,
    setIntensity,
  };
}

