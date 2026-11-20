import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MediaCleanupCoordinator, type CleanupResources } from './mediaCleanup.js';

describe('MediaCleanupCoordinator (Centralized & Idempotent Cleanup)', () => {
  let coordinator: MediaCleanupCoordinator;

  beforeEach(() => {
    coordinator = new MediaCleanupCoordinator();
  });

  it('UT-CLN-01: cleanly disposes preview tracks, audio contexts, and listeners', () => {
    const stopTrack1 = vi.fn();
    const stopTrack2 = vi.fn();
    const mockStream = {
      getTracks: () => [
        { stop: stopTrack1 },
        { stop: stopTrack2 },
      ],
    } as unknown as MediaStream;

    const mockAnalyser = {
      disconnect: vi.fn(),
    } as unknown as AnalyserNode;

    const mockAudioContext = {
      state: 'running',
      close: vi.fn().mockResolvedValue(undefined),
    } as unknown as AudioContext;

    const unregisterListener = vi.fn();

    const resources: CleanupResources = {
      previewStream: mockStream,
      analyserNode: mockAnalyser,
      audioContext: mockAudioContext,
      listeners: [unregisterListener],
    };

    coordinator.disconnectAndCleanup(resources);

    expect(stopTrack1).toHaveBeenCalledTimes(1);
    expect(stopTrack2).toHaveBeenCalledTimes(1);
    expect(mockAnalyser.disconnect).toHaveBeenCalledTimes(1);
    expect(mockAudioContext.close).toHaveBeenCalledTimes(1);
    expect(unregisterListener).toHaveBeenCalledTimes(1);
    expect(coordinator.getDisposedState()).toBe(true);
  });

  it('UT-CLN-02: calling disconnectAndCleanup multiple times executes only once (idempotent)', () => {
    const stopTrack = vi.fn();
    const mockStream = {
      getTracks: () => [{ stop: stopTrack }],
    } as unknown as MediaStream;

    const resources: CleanupResources = {
      previewStream: mockStream,
    };

    // First call
    coordinator.disconnectAndCleanup(resources);
    expect(stopTrack).toHaveBeenCalledTimes(1);

    // Second and third calls must be ignored
    coordinator.disconnectAndCleanup(resources);
    coordinator.disconnectAndCleanup(resources);

    expect(stopTrack).toHaveBeenCalledTimes(1);
  });

  it('UT-CLN-03: handles empty or null resources gracefully without throwing', () => {
    expect(() => {
      coordinator.disconnectAndCleanup({});
    }).not.toThrow();

    expect(() => {
      coordinator.disconnectAndCleanup({
        previewStream: null,
        room: null,
        audioContext: null,
      });
    }).not.toThrow();
  });

  it('UT-CLN-04: reset() allows re-using coordinator for subsequent meetings', () => {
    coordinator.disconnectAndCleanup({});
    expect(coordinator.getDisposedState()).toBe(true);

    coordinator.reset();
    expect(coordinator.getDisposedState()).toBe(false);

    const stopTrack = vi.fn();
    coordinator.disconnectAndCleanup({
      previewStream: { getTracks: () => [{ stop: stopTrack }] } as unknown as MediaStream,
    });
    expect(stopTrack).toHaveBeenCalledTimes(1);
  });
});
