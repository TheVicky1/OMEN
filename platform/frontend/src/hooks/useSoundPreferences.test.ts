import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSoundPreferences } from './useSoundPreferences';

describe('useSoundPreferences', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('defaults to masterVolume=0.8 and muted=false', () => {
    const { result } = renderHook(() => useSoundPreferences());
    expect(result.current.masterVolume).toBe(0.8);
    expect(result.current.muted).toBe(false);
  });

  it('clamps masterVolume to [0, 1] and persists to localStorage', () => {
    const { result } = renderHook(() => useSoundPreferences());

    act(() => {
      result.current.setMasterVolume(1.5);
    });
    expect(result.current.masterVolume).toBe(1);

    act(() => {
      result.current.setMasterVolume(-0.2);
    });
    expect(result.current.masterVolume).toBe(0);

    act(() => {
      result.current.setMasterVolume(0.45);
      result.current.toggleMute();
    });

    const { result: rehydrated } = renderHook(() => useSoundPreferences());
    expect(rehydrated.current.masterVolume).toBe(0.45);
    expect(rehydrated.current.muted).toBe(true);
  });
});

