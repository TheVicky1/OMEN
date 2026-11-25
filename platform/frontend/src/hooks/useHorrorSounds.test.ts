import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { ConnectionState, RoomEvent } from 'livekit-client';
import { useHorrorSounds } from './useHorrorSounds';
import { PROTOCOL_VERSION, TOPIC_SOUND } from '../services/collaborationProtocol';
import { encodePayload } from '../services/collaborationTransport';

describe('useHorrorSounds Hook', () => {
  let mockPublishData: ReturnType<typeof vi.fn>;
  let listeners: Record<string, ((...args: any[]) => void)[]>;
  let mockRoom: any;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-25T16:00:00Z'));
    window.localStorage.clear();
    listeners = {};
    mockPublishData = vi.fn().mockResolvedValue(undefined);

    class MockAudioContext {
      state: AudioContextState = 'running';
      destination = {};
      resume = vi.fn().mockResolvedValue(undefined);
      close = vi.fn().mockResolvedValue(undefined);
      createGain = vi.fn(() => ({ gain: { value: 1 }, connect: vi.fn(), disconnect: vi.fn() }));
      createBufferSource = vi.fn(() => ({
        buffer: null,
        loop: false,
        onended: null,
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        disconnect: vi.fn(),
      }));
      decodeAudioData = vi.fn(async () => ({
        length: 1024,
        numberOfChannels: 2,
        sampleRate: 44100,
        duration: 1,
      }));
    }

    vi.stubGlobal('AudioContext', MockAudioContext);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: { get: () => 'audio/mpeg' },
        arrayBuffer: async () => new ArrayBuffer(2048),
      })
    );

    mockRoom = {
      state: ConnectionState.Connected,
      localParticipant: {
        identity: 'alice-id',
        name: 'Alice',
        publishData: mockPublishData,
      },
      on: vi.fn((event: string, cb: (...args: any[]) => void) => {
        listeners[event] = listeners[event] || [];
        listeners[event].push(cb);
      }),
      off: vi.fn((event: string, cb: (...args: any[]) => void) => {
        if (listeners[event]) {
          listeners[event] = listeners[event].filter((fn) => fn !== cb);
        }
      }),
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('plays Private Preview locally without publishing to LiveKit', async () => {
    const { result } = renderHook(() => useHorrorSounds({ room: mockRoom }));

    let ok = false;
    await act(async () => {
      ok = await result.current.previewSound('ghost-whisper');
    });

    expect(ok).toBe(true);
    expect(mockPublishData).not.toHaveBeenCalled();
    expect(result.current.activeSounds.length).toBe(1);
    expect(result.current.activeSounds[0].mode).toBe('preview');
  });

  it('never broadcasts when sender audio asset is unavailable (404) and surfaces error', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 404,
      headers: { get: () => 'text/html' },
    } as unknown as Response);

    const { result } = renderHook(() => useHorrorSounds({ room: mockRoom }));

    let ok = true;
    await act(async () => {
      ok = await result.current.broadcastSound('ghost-whisper');
    });

    expect(ok).toBe(false);
    expect(mockPublishData).not.toHaveBeenCalled();
    expect(result.current.unavailableSoundIds).toContain('ghost-whisper');
    expect(result.current.lastError).toContain('pending or unavailable');
  });

  it('broadcasts valid sound once, discards local echo, and enforces jump-scare cooldown', async () => {
    const { result } = renderHook(() => useHorrorSounds({ room: mockRoom }));

    await act(async () => {
      await result.current.broadcastSound('jumpscare-stinger'); // 4000ms cooldown
    });

    expect(mockPublishData).toHaveBeenCalledTimes(1);
    const [, options] = mockPublishData.mock.calls[0];
    expect(options).toEqual({ reliable: false, topic: TOPIC_SOUND });
    expect(result.current.isCooldownActive).toBe(true);

    // Spam click within 4s -> blocked
    await act(async () => {
      await result.current.broadcastSound('ghost-whisper');
    });
    expect(mockPublishData).toHaveBeenCalledTimes(1);

    // Local echo packet -> discarded
    act(() => {
      const dataListeners = listeners[RoomEvent.DataReceived] || [];
      dataListeners.forEach((fn) =>
        fn(
          encodePayload({
            version: PROTOCOL_VERSION,
            type: 'sound_effect',
            id: crypto.randomUUID(),
            soundId: 'jumpscare-stinger',
            action: 'play',
            timestamp: Date.now(),
          }),
          { identity: 'alice-id', name: 'Alice' },
          undefined,
          TOPIC_SOUND
        )
      );
    });
    expect(result.current.activeSounds.length).toBe(1);

    // Advance past 4000ms cooldown
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(result.current.isCooldownActive).toBe(false);
  });

  it('mutes incoming remote sounds independently without blocking local room audio', async () => {
    const { result } = renderHook(() => useHorrorSounds({ room: mockRoom }));

    act(() => {
      result.current.toggleMute();
    });
    expect(result.current.muted).toBe(true);

    await act(async () => {
      const dataListeners = listeners[RoomEvent.DataReceived] || [];
      dataListeners.forEach((fn) =>
        fn(
          encodePayload({
            version: PROTOCOL_VERSION,
            type: 'sound_effect',
            id: crypto.randomUUID(),
            soundId: 'house-knocking',
            action: 'play',
            timestamp: Date.now(),
          }),
          { identity: 'bob-id', name: 'Bob' },
          undefined,
          TOPIC_SOUND
        )
      );
    });

    expect(result.current.activeSounds.length).toBe(0);
  });
});

