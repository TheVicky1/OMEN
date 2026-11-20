import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MediaCleanupCoordinator, createMediaCleanupCoordinator, type CleanupResources } from './mediaCleanup.js';

describe('MediaCleanupCoordinator (Centralized & Idempotent Cleanup)', () => {
  let coordinator: MediaCleanupCoordinator;

  beforeEach(() => {
    coordinator = new MediaCleanupCoordinator();
  });

  it('UT-CLN-01: asynchronously disposes preview tracks, coordinates unpublishing, and closes audio contexts', async () => {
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

    const stopPublishedTrack = vi.fn();
    const mockTrack = { stop: stopPublishedTrack };
    const unpublishTrack = vi.fn().mockResolvedValue(undefined);
    const disconnectRoom = vi.fn();

    const mockRoom = {
      localParticipant: {
        trackPublications: new Map([
          ['track1', { track: mockTrack }],
        ]),
        unpublishTrack,
      },
      disconnect: disconnectRoom,
    } as unknown as import('livekit-client').Room;

    const unregisterListener = vi.fn();

    const resources: CleanupResources = {
      previewStream: mockStream,
      analyserNode: mockAnalyser,
      audioContext: mockAudioContext,
      room: mockRoom,
      listeners: [unregisterListener],
    };

    await coordinator.disconnectAndCleanup(resources);

    expect(stopTrack1).toHaveBeenCalledTimes(1);
    expect(stopTrack2).toHaveBeenCalledTimes(1);
    expect(mockAnalyser.disconnect).toHaveBeenCalledTimes(1);
    expect(mockAudioContext.close).toHaveBeenCalledTimes(1);
    expect(stopPublishedTrack).toHaveBeenCalledTimes(1);
    expect(unpublishTrack).toHaveBeenCalledTimes(1);
    expect(disconnectRoom).toHaveBeenCalledTimes(1);
    expect(unregisterListener).toHaveBeenCalledTimes(1);
    expect(coordinator.getDisposedState()).toBe(true);
  });

  it('UT-CLN-02: calling disconnectAndCleanup multiple times executes only once (idempotent)', async () => {
    const stopTrack = vi.fn();
    const mockStream = {
      getTracks: () => [{ stop: stopTrack }],
    } as unknown as MediaStream;

    const resources: CleanupResources = {
      previewStream: mockStream,
    };

    // First call
    await coordinator.disconnectAndCleanup(resources);
    expect(stopTrack).toHaveBeenCalledTimes(1);

    // Second and third calls must be ignored
    await coordinator.disconnectAndCleanup(resources);
    await coordinator.disconnectAndCleanup(resources);

    expect(stopTrack).toHaveBeenCalledTimes(1);
  });

  it('UT-CLN-03: handles empty or null resources gracefully without throwing', async () => {
    await expect(coordinator.disconnectAndCleanup({})).resolves.not.toThrow();

    await expect(
      coordinator.disconnectAndCleanup({
        previewStream: null,
        room: null,
        audioContext: null,
      })
    ).resolves.not.toThrow();
  });

  it('UT-CLN-04: emergencySyncCleanup stops tracks synchronously for beforeunload', () => {
    const stopPreview = vi.fn();
    const stopPublished = vi.fn();
    const disconnectRoom = vi.fn();

    const resources: CleanupResources = {
      previewStream: { getTracks: () => [{ stop: stopPreview }] } as unknown as MediaStream,
      room: {
        localParticipant: {
          trackPublications: new Map([['t', { track: { stop: stopPublished } }]]),
        },
        disconnect: disconnectRoom,
      } as unknown as import('livekit-client').Room,
    };

    coordinator.emergencySyncCleanup(resources);

    expect(stopPreview).toHaveBeenCalledTimes(1);
    expect(stopPublished).toHaveBeenCalledTimes(1);
    expect(disconnectRoom).toHaveBeenCalledTimes(1);
    expect(coordinator.getDisposedState()).toBe(true);
  });

  it('UT-CLN-05: createMediaCleanupCoordinator creates isolated session instances', () => {
    const session1 = createMediaCleanupCoordinator();
    const session2 = createMediaCleanupCoordinator();

    session1.emergencySyncCleanup({});
    expect(session1.getDisposedState()).toBe(true);
    expect(session2.getDisposedState()).toBe(false);
  });

  it('UT-CLN-06: supports consecutive meeting sessions using reset() on same coordinator instance', async () => {
    const stopTrack1 = vi.fn();
    await coordinator.disconnectAndCleanup({
      previewStream: { getTracks: () => [{ stop: stopTrack1 }] } as unknown as MediaStream,
    });
    expect(stopTrack1).toHaveBeenCalledTimes(1);
    expect(coordinator.getDisposedState()).toBe(true);

    // Reset coordinator for session 2
    coordinator.reset();
    expect(coordinator.getDisposedState()).toBe(false);

    const stopTrack2 = vi.fn();
    await coordinator.disconnectAndCleanup({
      previewStream: { getTracks: () => [{ stop: stopTrack2 }] } as unknown as MediaStream,
    });
    expect(stopTrack2).toHaveBeenCalledTimes(1);
    expect(coordinator.getDisposedState()).toBe(true);
  });

  it('UT-CLN-07: handles asynchronous unpublishing and close rejections without halting room disconnect', async () => {
    const unpublishTrack = vi.fn().mockRejectedValue(new Error('LiveKit WebRTC unpublish error'));
    const closeAudio = vi.fn().mockRejectedValue(new Error('AudioContext close error'));
    const disconnectRoom = vi.fn();
    const unregisterListener = vi.fn();

    const resources: CleanupResources = {
      audioContext: { state: 'running', close: closeAudio } as unknown as AudioContext,
      room: {
        localParticipant: {
          trackPublications: new Map([['track1', { track: { stop: vi.fn() } }]]),
          unpublishTrack,
        },
        disconnect: disconnectRoom,
      } as unknown as import('livekit-client').Room,
      listeners: [unregisterListener],
    };

    await expect(coordinator.disconnectAndCleanup(resources)).resolves.not.toThrow();
    expect(unpublishTrack).toHaveBeenCalledTimes(1);
    expect(disconnectRoom).toHaveBeenCalledTimes(1);
    expect(unregisterListener).toHaveBeenCalledTimes(1);
  });
});
