import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useScreenShareHandler } from './useScreenShareHandler.js';
import type { LocalParticipant } from 'livekit-client';

describe('useScreenShareHandler (Lifecycle Synchronization & Fallback)', () => {
  it('UT-SCR-01: starts screen share and stops via hook stopScreenShare()', async () => {
    const mockMediaTrack = { onended: null as (() => void) | null };
    const mockPublication = {
      track: { mediaStreamTrack: mockMediaTrack },
    };

    const mockParticipant = {
      setScreenShareEnabled: vi.fn().mockResolvedValue(mockPublication),
    } as unknown as LocalParticipant;

    const { result } = renderHook(() => useScreenShareHandler(mockParticipant));

    expect(result.current.isSharing).toBe(false);

    await act(async () => {
      await result.current.startScreenShare(true);
    });

    expect(mockParticipant.setScreenShareEnabled).toHaveBeenCalledWith(true, { audio: true });
    expect(result.current.isSharing).toBe(true);
    expect(typeof mockMediaTrack.onended).toBe('function');

    await act(async () => {
      await result.current.stopScreenShare();
    });

    expect(mockParticipant.setScreenShareEnabled).toHaveBeenCalledWith(false);
    expect(result.current.isSharing).toBe(false);
  });

  it('UT-SCR-02: handles native browser UI stop event (onended) without lockup', async () => {
    let nativeOnEndedCallback: (() => void) | null = null;
    const mockMediaTrack = {
      set onended(cb: (() => void) | null) {
        nativeOnEndedCallback = cb;
      },
      get onended() {
        return nativeOnEndedCallback;
      },
    };

    const mockPublication = {
      track: { mediaStreamTrack: mockMediaTrack },
    };

    const mockParticipant = {
      setScreenShareEnabled: vi.fn().mockResolvedValue(mockPublication),
    } as unknown as LocalParticipant;

    const { result } = renderHook(() => useScreenShareHandler(mockParticipant));

    await act(async () => {
      await result.current.startScreenShare(false);
    });

    expect(result.current.isSharing).toBe(true);
    expect(nativeOnEndedCallback).not.toBeNull();

    // Simulate user clicking native browser "Stop sharing" floating bar
    await act(async () => {
      nativeOnEndedCallback!();
    });

    expect(mockParticipant.setScreenShareEnabled).toHaveBeenCalledWith(false);
    expect(result.current.isSharing).toBe(false);
  });

  it('UT-SCR-03: guards against rapid concurrent start/stop calls', async () => {
    let resolveFirstCall: (val: unknown) => void;
    const deferredPromise = new Promise((res) => {
      resolveFirstCall = res;
    });

    const mockParticipant = {
      setScreenShareEnabled: vi.fn().mockReturnValue(deferredPromise),
    } as unknown as LocalParticipant;

    const { result } = renderHook(() => useScreenShareHandler(mockParticipant));

    // Rapid concurrent trigger
    act(() => {
      result.current.startScreenShare(true);
      result.current.startScreenShare(true);
    });

    // Only one call should be dispatched
    expect(mockParticipant.setScreenShareEnabled).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveFirstCall!({ track: { mediaStreamTrack: { onended: null } } });
    });
  });

  it('UT-SCR-04: gracefully falls back to video-only if audio capture fails or is unsupported', async () => {
    const mockMediaTrack = { onended: null };
    const mockPublication = {
      track: { mediaStreamTrack: mockMediaTrack },
    };

    const setScreenShareEnabled = vi.fn().mockImplementation((enable, options) => {
      if (enable && options?.audio === true) {
        return Promise.reject(new Error('Audio capture unsupported on this display'));
      }
      return Promise.resolve(mockPublication);
    });

    const mockParticipant = {
      setScreenShareEnabled,
    } as unknown as LocalParticipant;

    const { result } = renderHook(() => useScreenShareHandler(mockParticipant));

    await act(async () => {
      await result.current.startScreenShare(true);
    });

    // First tried with audio: true, then automatically retried with audio: false
    expect(setScreenShareEnabled).toHaveBeenCalledWith(true, { audio: true });
    expect(setScreenShareEnabled).toHaveBeenCalledWith(true, { audio: false });
    expect(result.current.isSharing).toBe(true);
  });

  it('UT-SCR-05: ignores user cancellation in browser picker (NotAllowedError) without error', async () => {
    const notAllowedError = new Error('Permission denied');
    notAllowedError.name = 'NotAllowedError';

    const mockParticipant = {
      setScreenShareEnabled: vi.fn().mockRejectedValue(notAllowedError),
    } as unknown as LocalParticipant;

    const { result } = renderHook(() => useScreenShareHandler(mockParticipant));

    await act(async () => {
      await result.current.startScreenShare(false);
    });

    expect(result.current.isSharing).toBe(false);
  });
});

