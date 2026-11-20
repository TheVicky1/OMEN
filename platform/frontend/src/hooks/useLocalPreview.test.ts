import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLocalPreview } from './useLocalPreview.js';

describe('useLocalPreview (Hardware Classification, Effect Lifecycle & Rollback)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('UT-PRV-01: distinguishes camera permission denied from missing hardware', async () => {
    const permError = new Error('Permission denied');
    permError.name = 'NotAllowedError';

    // Mock getUserMedia rejecting with NotAllowedError for video
    const mockGetUserMedia = vi.fn().mockRejectedValue(permError);

    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: mockGetUserMedia,
        enumerateDevices: vi.fn().mockResolvedValue([
          { kind: 'videoinput', deviceId: 'cam1', label: 'FaceCam' },
          { kind: 'audioinput', deviceId: 'mic1', label: 'Built-in Mic' },
        ]),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
      writable: true,
      configurable: true,
    });

    const { result } = renderHook(() => useLocalPreview());

    // Wait for initial media acquisition
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(result.current.permissionDenied.camera).toBe(true);
    expect(result.current.hasHardware.camera).toBe(true);
  });

  it('UT-PRV-02: classifies missing camera hardware (NotFoundError) accurately', async () => {
    const notFoundError = new Error('No device found');
    notFoundError.name = 'NotFoundError';

    const mockGetUserMedia = vi.fn().mockRejectedValue(notFoundError);

    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: mockGetUserMedia,
        enumerateDevices: vi.fn().mockResolvedValue([]),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
      writable: true,
      configurable: true,
    });

    const { result } = renderHook(() => useLocalPreview());

    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(result.current.permissionDenied.camera).toBe(false);
    expect(result.current.hasHardware.camera).toBe(false);
  });

  it('UT-PRV-03: rolls back selectedCameraId when camera device switch fails', async () => {
    const mockTrack = { stop: vi.fn(), enabled: true };
    const mockStream = {
      getTracks: () => [mockTrack],
      getVideoTracks: () => [mockTrack],
      getAudioTracks: () => [],
    };

    let callCount = 0;
    const mockGetUserMedia = vi.fn().mockImplementation(() => {
      callCount++;
      if (callCount === 1) {
        return Promise.resolve(mockStream);
      }
      return Promise.reject(new Error('Hardware busy by another app'));
    });

    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: mockGetUserMedia,
        enumerateDevices: vi.fn().mockResolvedValue([
          { kind: 'videoinput', deviceId: 'cam-good', label: 'Cam 1' },
          { kind: 'videoinput', deviceId: 'cam-busy', label: 'Cam 2' },
        ]),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
      writable: true,
      configurable: true,
    });

    const { result } = renderHook(() => useLocalPreview());

    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    // Initial camera selected
    act(() => {
      result.current.setCameraDevice('cam-good');
    });

    // Try switching to a failing device
    await act(async () => {
      await result.current.setCameraDevice('cam-busy');
    });

    // Expected rollback to cam-good
    expect(result.current.selectedCameraId).toBe('cam-good');
  });

  it('UT-PRV-04: rolls back selectedMicrophoneId when microphone switch fails', async () => {
    const mockAudioTrack = { stop: vi.fn(), enabled: true };
    const mockStream = {
      getTracks: () => [mockAudioTrack],
      getVideoTracks: () => [],
      getAudioTracks: () => [mockAudioTrack],
    };

    let callCount = 0;
    const mockGetUserMedia = vi.fn().mockImplementation(() => {
      callCount++;
      if (callCount === 1) {
        return Promise.resolve(mockStream);
      }
      return Promise.reject(new Error('Mic unplugged'));
    });

    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: mockGetUserMedia,
        enumerateDevices: vi.fn().mockResolvedValue([
          { kind: 'audioinput', deviceId: 'mic-builtin', label: 'Mic 1' },
          { kind: 'audioinput', deviceId: 'mic-unplugged', label: 'Mic 2' },
        ]),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
      writable: true,
      configurable: true,
    });

    const { result } = renderHook(() => useLocalPreview());

    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    act(() => {
      result.current.setMicrophoneDevice('mic-builtin');
    });

    await act(async () => {
      await result.current.setMicrophoneDevice('mic-unplugged');
    });

    expect(result.current.selectedMicrophoneId).toBe('mic-builtin');
  });
});

