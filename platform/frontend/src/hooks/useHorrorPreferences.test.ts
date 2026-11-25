import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useHorrorPreferences } from './useHorrorPreferences';

describe('useHorrorPreferences', () => {
  let changeListeners: ((e: MediaQueryListEvent) => void)[];
  let currentReducedMotion = false;

  beforeEach(() => {
    window.localStorage.clear();
    changeListeners = [];
    currentReducedMotion = false;

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)' ? currentReducedMotion : false,
        media: query,
        onchange: null,
        addEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) => {
          changeListeners.push(cb);
        },
        removeEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) => {
          changeListeners = changeListeners.filter((fn) => fn !== cb);
        },
        dispatchEvent: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('defaults to enabled=true and intensity=full', () => {
    const { result } = renderHook(() => useHorrorPreferences());
    expect(result.current.enabled).toBe(true);
    expect(result.current.intensity).toBe('full');
    expect(result.current.effectiveIntensity).toBe('full');
    expect(result.current.prefersReducedMotion).toBe(false);
  });

  it('persists enabled and intensity changes to localStorage', () => {
    const { result } = renderHook(() => useHorrorPreferences());

    act(() => {
      result.current.setEnabled(false);
      result.current.setIntensity('reduced');
    });

    expect(result.current.enabled).toBe(false);
    expect(result.current.intensity).toBe('reduced');

    const { result: rehydrated } = renderHook(() => useHorrorPreferences());
    expect(rehydrated.current.enabled).toBe(false);
    expect(rehydrated.current.intensity).toBe('reduced');
  });

  it('enforces reduced effectiveIntensity when OS prefers-reduced-motion is active', () => {
    currentReducedMotion = true;
    const { result } = renderHook(() => useHorrorPreferences());

    expect(result.current.prefersReducedMotion).toBe(true);
    expect(result.current.intensity).toBe('full');
    expect(result.current.effectiveIntensity).toBe('reduced');
  });

  it('reactively updates effectiveIntensity when OS reduced-motion preference changes', () => {
    const { result } = renderHook(() => useHorrorPreferences());
    expect(result.current.effectiveIntensity).toBe('full');

    act(() => {
      changeListeners.forEach((cb) => cb({ matches: true } as MediaQueryListEvent));
    });

    expect(result.current.prefersReducedMotion).toBe(true);
    expect(result.current.effectiveIntensity).toBe('reduced');
  });
});

