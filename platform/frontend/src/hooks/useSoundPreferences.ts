import { useState, useCallback, useEffect } from 'react';
import { setUiAudioPreferences } from '../services/uiAudio.js';

export interface SoundPreferences {
  masterVolume: number; // 0.0 - 1.0
  muted: boolean;
}

export interface UseSoundPreferencesReturn extends SoundPreferences {
  setMasterVolume: (volume: number) => void;
  setMuted: (muted: boolean) => void;
  toggleMute: () => void;
}

const STORAGE_KEY = 'omen:sound-preferences';

const DEFAULT_SOUND_PREFERENCES: SoundPreferences = {
  masterVolume: 0.8,
  muted: false,
};

function clampVolume(v: number): number {
  if (!Number.isFinite(v)) return DEFAULT_SOUND_PREFERENCES.masterVolume;
  return Math.max(0, Math.min(1, v));
}

function readStoredSoundPreferences(): SoundPreferences {
  if (typeof window === 'undefined' || !window.localStorage) {
    return DEFAULT_SOUND_PREFERENCES;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SOUND_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<SoundPreferences>;
    return {
      masterVolume:
        typeof parsed.masterVolume === 'number'
          ? clampVolume(parsed.masterVolume)
          : DEFAULT_SOUND_PREFERENCES.masterVolume,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
    };
  } catch {
    return DEFAULT_SOUND_PREFERENCES;
  }
}

function writeStoredSoundPreferences(prefs: SoundPreferences): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore private browsing / quota errors
  }
}

/**
 * Manages participant-local OMEN Sound Bar preferences (master volume & mute).
 * Strictly isolated from LiveKit microphone and meeting speaker settings.
 */
export function useSoundPreferences(): UseSoundPreferencesReturn {
  const [prefs, setPrefs] = useState<SoundPreferences>(readStoredSoundPreferences);

  useEffect(() => {
    setUiAudioPreferences({ muted: prefs.muted, masterVolume: prefs.masterVolume });
  }, [prefs.muted, prefs.masterVolume]);

  const setMasterVolume = useCallback((volume: number) => {
    const clamped = clampVolume(volume);
    setPrefs((prev) => {
      const next = { ...prev, masterVolume: clamped };
      writeStoredSoundPreferences(next);
      return next;
    });
  }, []);

  const setMuted = useCallback((muted: boolean) => {
    setPrefs((prev) => {
      const next = { ...prev, muted };
      writeStoredSoundPreferences(next);
      return next;
    });
  }, []);

  const toggleMute = useCallback(() => {
    setPrefs((prev) => {
      const next = { ...prev, muted: !prev.muted };
      writeStoredSoundPreferences(next);
      return next;
    });
  }, []);

  return {
    masterVolume: prefs.masterVolume,
    muted: prefs.muted,
    setMasterVolume,
    setMuted,
    toggleMute,
  };
}

