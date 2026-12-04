import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  findOnsetOffsetSec,
  playUiHoverSound,
  playUiSound,
  stopUiSound,
  initPlatformUiAudio,
  setUiAudioPreferences,
  resolveSoundUrl,
  _resetUiAudioForTests,
  type PlatformUiSound,
} from './uiAudio';

function createMockAudioBuffer(samples: number[], sampleRate = 1000): AudioBuffer {
  const arr = new Float32Array(samples);
  return {
    sampleRate,
    length: arr.length,
    duration: arr.length / sampleRate,
    numberOfChannels: 1,
    getChannelData: () => arr,
    copyFromChannel: vi.fn(),
    copyToChannel: vi.fn(),
  } as unknown as AudioBuffer;
}

function createMockAudioContext(state: AudioContextState = 'running') {
  const sources: Array<{
    start: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
    connect: ReturnType<typeof vi.fn>;
    onended: (() => void) | null;
    buffer: AudioBuffer | null;
  }> = [];

  const gains: Array<{
    gain: {
      value: number;
      setValueAtTime: ReturnType<typeof vi.fn>;
      exponentialRampToValueAtTime: ReturnType<typeof vi.fn>;
      cancelScheduledValues: ReturnType<typeof vi.fn>;
    };
    connect: ReturnType<typeof vi.fn>;
  }> = [];

  const ctx = {
    state,
    currentTime: 1.0,
    destination: {},
    resume: vi.fn().mockResolvedValue(undefined),
    createBufferSource: vi.fn(() => {
      const src = {
        buffer: null as AudioBuffer | null,
        onended: null as (() => void) | null,
        connect: vi.fn((node: unknown) => node),
        disconnect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
      sources.push(src);
      return src;
    }),
    createGain: vi.fn(() => {
      const g = {
        gain: {
          value: 1,
          setValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
          cancelScheduledValues: vi.fn(),
        },
        connect: vi.fn((node: unknown) => node),
      };
      gains.push(g);
      return g;
    }),
    createDynamicsCompressor: vi.fn(() => ({
      threshold: { value: 0 },
      knee: { value: 0 },
      ratio: { value: 0 },
      attack: { value: 0 },
      release: { value: 0 },
      connect: vi.fn(),
    })),
    decodeAudioData: vi.fn(),
  } as unknown as AudioContext;

  const uiGain = { connect: vi.fn() } as unknown as GainNode;
  return { ctx, uiGain, sources, gains };
}

describe('uiAudio', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(0)),
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('findOnsetOffsetSec skips leading silence and backs off 2ms for clean attack', () => {
    // 1000 Hz sample rate => 1 sample = 1ms. Silence for 20ms, transient at index 20.
    const samples = Array.from({ length: 50 }, (_, i) => (i >= 20 ? 0.5 : 0.001));
    const buf = createMockAudioBuffer(samples, 1000);
    const onset = findOnsetOffsetSec(buf);
    // Expected: (20 - 2) / 1000 = 0.018s
    expect(onset).toBeCloseTo(0.018, 5);
  });

  it('findOnsetOffsetSec returns 0 when audio starts immediately or is silent', () => {
    const immediate = createMockAudioBuffer([0.4, 0.2, 0.1], 1000);
    expect(findOnsetOffsetSec(immediate)).toBe(0);

    const silent = createMockAudioBuffer([0, 0, 0, 0], 1000);
    expect(findOnsetOffsetSec(silent)).toBe(0);
  });

  it('resolveSoundUrl prefixes filenames with BASE_URL safely', () => {
    const url = resolveSoundUrl('ui-click.mp3');
    expect(url.endsWith('/sounds/ui-click.mp3')).toBe(true);
  });

  it('playUiHoverSound enforces cooldown throttling and single-instance replacement', () => {
    const { ctx, uiGain, sources } = createMockAudioContext('running');
    const buf = createMockAudioBuffer([0.5, 0.5, 0.5], 1000);
    const decoded = new Map<PlatformUiSound, { buffer: AudioBuffer; onsetSec: number }>([
      ['hover', { buffer: buf, onsetSec: 0 }],
    ]);
    _resetUiAudioForTests({ ctx, uiGain, decoded });

    let now = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => now);

    playUiHoverSound('hover', 0.4, 300);
    expect(sources).toHaveLength(1);

    // Within 300ms cooldown -> ignored
    now = 1150;
    playUiHoverSound('hover', 0.4, 300);
    expect(sources).toHaveLength(1);

    // Past 300ms cooldown -> stops previous and starts new
    now = 1350;
    playUiHoverSound('hover', 0.4, 300);
    expect(sources[0].stop).toHaveBeenCalled();
    expect(sources).toHaveLength(2);
  });

  it('playUiHoverSound does not update cooldown or stop previous when AudioContext is suspended', () => {
    const { ctx, uiGain, sources } = createMockAudioContext('suspended');
    const buf = createMockAudioBuffer([0.5, 0.5, 0.5], 1000);
    const decoded = new Map<PlatformUiSound, { buffer: AudioBuffer; onsetSec: number }>([
      ['hover', { buffer: buf, onsetSec: 0 }],
    ]);
    _resetUiAudioForTests({ ctx, uiGain, decoded });

    let now = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => now);

    // Suspended -> should be a no-op and NOT consume cooldown
    playUiHoverSound('hover', 0.4, 300);
    expect(sources).toHaveLength(0);

    // Now context resumes 10ms later -> should play immediately!
    (ctx as unknown as { state: AudioContextState }).state = 'running';
    now = 1010;
    playUiHoverSound('hover', 0.4, 300);
    expect(sources).toHaveLength(1);
  });

  it('respects muted, masterVolume, and horrorEnabled preferences', () => {
    const { ctx, uiGain, sources, gains } = createMockAudioContext('running');
    const buf = createMockAudioBuffer([0.5, 0.5, 0.5], 1000);
    const decoded = new Map<PlatformUiSound, { buffer: AudioBuffer; onsetSec: number }>([
      ['click', { buffer: buf, onsetSec: 0 }],
      ['fxFlash', { buffer: buf, onsetSec: 0 }],
    ]);
    _resetUiAudioForTests({ ctx, uiGain, decoded });

    // Muted suppresses everything
    setUiAudioPreferences({ muted: true, masterVolume: 0.8, horrorEnabled: true });
    playUiSound('click');
    playUiSound('fxFlash');
    expect(sources).toHaveLength(0);

    // Unmuted + horrorEnabled=false suppresses horror FX, allows neutral UI click
    setUiAudioPreferences({ muted: false, masterVolume: 0.5, horrorEnabled: false });
    playUiSound('fxFlash');
    expect(sources).toHaveLength(0);

    playUiSound('click', 0.8);
    expect(sources).toHaveLength(1);
    // Scaled gain: 0.8 * 0.5 = 0.4
    expect(gains[0].gain.setValueAtTime).toHaveBeenCalledWith(0.4, 1.0);
  });

  it('stopUiSound fades out and stops active instances cleanly', () => {
    const { ctx, uiGain, sources } = createMockAudioContext('running');
    const buf = createMockAudioBuffer([0.5, 0.5, 0.5], 1000);
    const decoded = new Map<PlatformUiSound, { buffer: AudioBuffer; onsetSec: number }>([
      ['enterRealmSwell', { buffer: buf, onsetSec: 0 }],
    ]);
    _resetUiAudioForTests({ ctx, uiGain, decoded });

    playUiSound('enterRealmSwell');
    expect(sources).toHaveLength(1);

    stopUiSound('enterRealmSwell', 600);
    expect(sources[0].stop).toHaveBeenCalled();
  });

  it('initPlatformUiAudio skips data-sound="none" and disabled elements', () => {
    const { ctx, uiGain, sources } = createMockAudioContext('running');
    const buf = createMockAudioBuffer([0.5, 0.5, 0.5], 1000);
    const decoded = new Map<PlatformUiSound, { buffer: AudioBuffer; onsetSec: number }>([
      ['click', { buffer: buf, onsetSec: 0 }],
      ['hover', { buffer: buf, onsetSec: 0 }],
    ]);
    _resetUiAudioForTests({ ctx, uiGain, decoded });

    const cleanup = initPlatformUiAudio();

    const suppressedBtn = document.createElement('button');
    suppressedBtn.setAttribute('data-sound', 'none');
    document.body.appendChild(suppressedBtn);

    const disabledBtn = document.createElement('button');
    disabledBtn.disabled = true;
    document.body.appendChild(disabledBtn);

    const ariaDisabledBtn = document.createElement('button');
    ariaDisabledBtn.setAttribute('aria-disabled', 'true');
    document.body.appendChild(ariaDisabledBtn);

    const activeBtn = document.createElement('button');
    document.body.appendChild(activeBtn);

    suppressedBtn.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    disabledBtn.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    ariaDisabledBtn.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(sources).toHaveLength(0);

    activeBtn.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(sources).toHaveLength(1);

    cleanup();
    suppressedBtn.remove();
    disabledBtn.remove();
    ariaDisabledBtn.remove();
    activeBtn.remove();
  });
});
