import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  HorrorAudioManager,
  MAX_CONCURRENT_SFX,
  MAX_DECODED_BYTES,
} from './horrorAudioManager';

describe('HorrorAudioManager (Web Audio Engine)', () => {
  let createdSources: Array<{
    buffer: AudioBuffer | null;
    loop: boolean;
    onended: (() => void) | null;
    connect: ReturnType<typeof vi.fn>;
    start: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }>;
  let createdGains: Array<{
    gain: { value: number };
    connect: ReturnType<typeof vi.fn>;
    disconnect: ReturnType<typeof vi.fn>;
  }>;
  let mockContextState: AudioContextState;
  let mockResume: ReturnType<typeof vi.fn>;
  let mockClose: ReturnType<typeof vi.fn>;

  const makeMockBuffer = (byteLength = 4096): AudioBuffer =>
    ({
      length: byteLength / 8,
      numberOfChannels: 2, // length * 2 * 4 = byteLength
      sampleRate: 44100,
      duration: 1,
    }) as unknown as AudioBuffer;

  beforeEach(() => {
    vi.useFakeTimers();
    createdSources = [];
    createdGains = [];
    mockContextState = 'running';
    mockResume = vi.fn().mockImplementation(async () => {
      mockContextState = 'running';
    });
    mockClose = vi.fn().mockResolvedValue(undefined);

    class MockAudioContext {
      destination = {};
      get state() {
        return mockContextState;
      }
      resume = mockResume;
      close = mockClose;
      createGain = vi.fn(() => {
        const g = {
          gain: { value: 1 },
          connect: vi.fn(),
          disconnect: vi.fn(),
        };
        createdGains.push(g);
        return g;
      });
      createBufferSource = vi.fn(() => {
        const s = {
          buffer: null,
          loop: false,
          onended: null,
          connect: vi.fn(),
          start: vi.fn(),
          stop: vi.fn(),
          disconnect: vi.fn(),
        };
        createdSources.push(s);
        return s;
      });
      decodeAudioData = vi.fn(async (ab: ArrayBuffer) => makeMockBuffer(ab.byteLength || 4096));
    }

    vi.stubGlobal('AudioContext', MockAudioContext);
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: { get: () => 'audio/mpeg' },
        arrayBuffer: async () => new ArrayBuffer(4096),
      })
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('rejects unknown soundIds without fetching or creating audio nodes', async () => {
    const manager = new HorrorAudioManager();
    const res = await manager.play('https://evil.com/hack.mp3', 'remote');
    expect(res).toEqual({ ok: false, reason: 'unknown_sound' });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('fails gracefully on missing/404 audio asset and marks soundId unavailable', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 404,
      headers: { get: () => 'text/plain' },
    } as unknown as Response);

    const manager = new HorrorAudioManager();
    const res = await manager.play('ghost-whisper', 'broadcast');

    expect(res).toEqual({ ok: false, reason: 'asset_unavailable' });
    expect(manager.getState().unavailableSoundIds).toContain('ghost-whisper');
  });

  it('detects suspended AudioContext on remote playback and unlocks on user gesture', async () => {
    mockContextState = 'suspended';
    const manager = new HorrorAudioManager();

    const blocked = await manager.play('ghost-whisper', 'remote');
    expect(blocked).toEqual({ ok: false, reason: 'autoplay_blocked' });
    expect(manager.getState().autoplayBlocked).toBe(true);

    const unlocked = await manager.unlockAudio();
    expect(unlocked).toBe(true);
    expect(mockResume).toHaveBeenCalledTimes(1);
    expect(manager.getState().autoplayBlocked).toBe(false);
  });

  it('enforces decoded audio memory budget alongside LRU cache', async () => {
    // Each buffer = 8 MB decoded -> max 24 MB holds at most 3 buffers
    vi.mocked(fetch).mockImplementation(async () => ({
      ok: true,
      status: 200,
      headers: { get: () => 'audio/mpeg' },
      arrayBuffer: async () => new ArrayBuffer(8 * 1024 * 1024),
    }) as unknown as Response);

    const manager = new HorrorAudioManager();
    await manager.play('ghost-whisper', 'preview');
    await manager.play('ghost-voices', 'preview');
    await manager.play('creature-zombie-growl', 'preview');
    await manager.play('creature-demonic-laugh', 'preview');

    const state = manager.getState();
    expect(state.cachedBytes).toBeLessThanOrEqual(MAX_DECODED_BYTES);
    expect(state.cachedBufferCount).toBe(3);
  });

  it('enforces max 4 concurrent SFX via FIFO eviction and replaces active ambience', async () => {
    const manager = new HorrorAudioManager();
    const sfxIds = [
      'ghost-whisper',
      'ghost-voices',
      'creature-zombie-growl',
      'creature-demonic-laugh',
      'house-door-creak',
    ];

    for (const id of sfxIds) {
      await manager.play(id, 'preview');
    }

    // 5th SFX evicted 1st -> 4 active SFX remain
    const activeSfx = manager.getState().activeSounds.filter((s) => s.kind === 'sfx');
    expect(activeSfx.length).toBe(MAX_CONCURRENT_SFX);
    expect(createdSources[0].stop).toHaveBeenCalledTimes(1);
    expect(createdSources[0].disconnect).toHaveBeenCalledTimes(1);

    // Ambience replaces existing ambience without stopping SFX
    await manager.play('atmosphere-thunderstorm', 'preview');
    await manager.play('suspense-heartbeat', 'preview');
    const activeAmbience = manager.getState().activeSounds.filter((s) => s.kind === 'ambience');
    expect(activeAmbience.length).toBe(1);
    expect(activeAmbience[0].soundId).toBe('suspense-heartbeat');
  });

  it('cleans up AudioBufferSourceNode and GainNode on completion and dispose()', async () => {
    const manager = new HorrorAudioManager(0.7, false);
    await manager.play('ghost-whisper', 'broadcast');

    expect(manager.getState().activeSounds.length).toBe(1);
    // masterGain + 1 instanceGain
    expect(createdGains.length).toBe(2);

    // Simulate natural completion
    createdSources[0].onended?.();
    expect(manager.getState().activeSounds.length).toBe(0);
    expect(createdSources[0].disconnect).toHaveBeenCalledTimes(1);
    expect(createdGains[1].disconnect).toHaveBeenCalledTimes(1);

    // Play another and dispose on room teardown
    await manager.play('atmosphere-thunderstorm', 'remote');
    manager.dispose();
    expect(mockClose).toHaveBeenCalledTimes(1);
    expect(createdGains[0].disconnect).toHaveBeenCalledTimes(1); // masterGain disconnected
  });

  it('respects independent local mute for remote sounds', async () => {
    const manager = new HorrorAudioManager(0.8, true);
    const res = await manager.play('ghost-whisper', 'remote');
    expect(res).toEqual({ ok: false, reason: 'muted_remote' });
    expect(createdSources.length).toBe(0);
  });
});

