/**
 * OMEN Platform UI Audio Engine:
 * - Lowest-latency interactive Web Audio API context (`latencyHint: 'interactive'`)
 * - Automatic leading-silence / MP3-padding onset detection (`source.start(now, onsetSec)`)
 *   so transients hit on the exact millisecond of user interaction
 * - Priority-tiered preloading: small crisp UI sounds decode before large multi-second FX
 * - DynamicsCompressor mastering stage for crisp transients and zero clipping
 * - Sample-accurate duration capping + smooth fade-out envelopes
 * - Single-instance hover replacement with cooldown to prevent audio stacking
 */

export type PlatformUiSound =
  | 'click'
  | 'hover'
  | 'latch'
  | 'error'
  | 'ctaHoverSurge'
  | 'startImpact'
  | 'scheduleOpen'
  | 'joinLock'
  | 'invalidStatic'
  | 'spiderScurry'
  | 'cctvCameraOn'
  | 'deviceSwitch'
  | 'enterRealmSwell'
  | 'micToggle'
  | 'camToggle'
  | 'screenshareToggle'
  | 'copyLinkPing'
  | 'pickerOpen'
  | 'leaveCall'
  | 'reconnectingPing'
  | 'disconnectedTone'
  | 'tabSwitch'
  | 'chatSend'
  | 'chatReceive'
  | 'participantJoin'
  | 'agentSummon'
  | 'fxFlash'
  | 'fxGlitch'
  | 'fxHeartbeat'
  | 'calendarTick'
  | 'inviteConfirm';

interface UiSoundConfig {
  src: string;
  defaultVolume: number;
  /** Maximum playback duration in ms (prevents overly long raw files from lingering) */
  maxDurationMs: number;
  /** Smooth fade-out tail in ms before stopping */
  fadeOutMs: number;
  /** Tier 1 = small/instant UI sounds decoded immediately; Tier 2 = deferred large files */
  priority: 1 | 2;
}

const UI_SOUND_CONFIG: Record<PlatformUiSound, UiSoundConfig> = {
  click: {
    src: '/sounds/ui-click.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 280,
    fadeOutMs: 80,
    priority: 1,
  },
  hover: {
    src: '/sounds/ui-hover.mp3',
    defaultVolume: 0.34,
    maxDurationMs: 320,
    fadeOutMs: 120,
    priority: 1,
  },
  latch: {
    src: '/sounds/model-latch.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 680,
    fadeOutMs: 120,
    priority: 1,
  },
  error: {
    src: '/sounds/ui-error.mp3',
    defaultVolume: 0.78,
    maxDurationMs: 1200,
    fadeOutMs: 300,
    priority: 1,
  },
  ctaHoverSurge: {
    src: '/sounds/cta-hover-surge.mp3',
    defaultVolume: 0.55,
    maxDurationMs: 1100,
    fadeOutMs: 350,
    priority: 1,
  },
  scheduleOpen: {
    src: '/sounds/schedule-open.mp3',
    defaultVolume: 0.75,
    maxDurationMs: 750,
    fadeOutMs: 180,
    priority: 1,
  },
  joinLock: {
    src: '/sounds/join-room-lock.mp3',
    defaultVolume: 0.82,
    maxDurationMs: 1100,
    fadeOutMs: 250,
    priority: 1,
  },
  invalidStatic: {
    src: '/sounds/invalid-link-static.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 1400,
    fadeOutMs: 350,
    priority: 1,
  },
  deviceSwitch: {
    src: '/sounds/device-switch.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 550,
    fadeOutMs: 150,
    priority: 1,
  },
  micToggle: {
    src: '/sounds/mic-toggle.mp3',
    defaultVolume: 0.78,
    maxDurationMs: 480,
    fadeOutMs: 120,
    priority: 1,
  },
  camToggle: {
    src: '/sounds/cam-toggle.mp3',
    defaultVolume: 0.78,
    maxDurationMs: 480,
    fadeOutMs: 120,
    priority: 1,
  },
  copyLinkPing: {
    src: '/sounds/open-link-ping.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 750,
    fadeOutMs: 200,
    priority: 1,
  },
  pickerOpen: {
    src: '/sounds/picker-open.mp3',
    defaultVolume: 0.68,
    maxDurationMs: 650,
    fadeOutMs: 180,
    priority: 1,
  },
  reconnectingPing: {
    src: '/sounds/connect-ping.mp3',
    defaultVolume: 0.65,
    maxDurationMs: 1100,
    fadeOutMs: 280,
    priority: 1,
  },
  tabSwitch: {
    src: '/sounds/tab-switch.mp3',
    defaultVolume: 0.68,
    maxDurationMs: 380,
    fadeOutMs: 100,
    priority: 1,
  },
  chatSend: {
    src: '/sounds/chat-send.mp3',
    defaultVolume: 0.74,
    maxDurationMs: 360,
    fadeOutMs: 80,
    priority: 1,
  },
  fxGlitch: {
    src: '/sounds/fx-glitch.mp3',
    defaultVolume: 0.68,
    maxDurationMs: 1400,
    fadeOutMs: 320,
    priority: 1,
  },
  calendarTick: {
    src: '/sounds/calendar-tick.mp3',
    defaultVolume: 0.65,
    maxDurationMs: 380,
    fadeOutMs: 100,
    priority: 1,
  },
  inviteConfirm: {
    src: '/sounds/invite-confirm.mp3',
    defaultVolume: 0.78,
    maxDurationMs: 950,
    fadeOutMs: 250,
    priority: 1,
  },
  agentSummon: {
    src: '/sounds/agent-summon.mp3',
    defaultVolume: 0.78,
    maxDurationMs: 1800,
    fadeOutMs: 450,
    priority: 1,
  },
  // Tier 2: Larger multi-second files deferred slightly so Tier 1 UI sounds decode instantaneously
  startImpact: {
    src: '/sounds/start-meeting-impact.mp3',
    defaultVolume: 0.85,
    maxDurationMs: 1800,
    fadeOutMs: 450,
    priority: 2,
  },
  spiderScurry: {
    src: '/sounds/spider-scurry.mp3',
    defaultVolume: 0.45,
    maxDurationMs: 1200,
    fadeOutMs: 350,
    priority: 2,
  },
  cctvCameraOn: {
    src: '/sounds/cctv-camera-on.mp3',
    defaultVolume: 0.62,
    maxDurationMs: 1400,
    fadeOutMs: 350,
    priority: 2,
  },
  enterRealmSwell: {
    src: '/sounds/enter-realm-swell.mp3',
    defaultVolume: 0.85,
    maxDurationMs: 6500,
    fadeOutMs: 1800,
    priority: 2,
  },
  screenshareToggle: {
    src: '/sounds/screenshare-toggle.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 950,
    fadeOutMs: 250,
    priority: 2,
  },
  leaveCall: {
    src: '/sounds/leave-call.mp3',
    defaultVolume: 0.82,
    maxDurationMs: 1300,
    fadeOutMs: 350,
    priority: 2,
  },
  disconnectedTone: {
    src: '/sounds/disconnected-tone.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 1600,
    fadeOutMs: 450,
    priority: 2,
  },
  chatReceive: {
    src: '/sounds/chat-receive.mp3',
    defaultVolume: 0.68,
    maxDurationMs: 750,
    fadeOutMs: 200,
    priority: 2,
  },
  participantJoin: {
    src: '/sounds/participant-join.mp3',
    defaultVolume: 0.65,
    maxDurationMs: 1100,
    fadeOutMs: 280,
    priority: 2,
  },
  fxFlash: {
    src: '/sounds/fx-flash.mp3',
    defaultVolume: 0.78,
    maxDurationMs: 1100,
    fadeOutMs: 320,
    priority: 2,
  },
  fxHeartbeat: {
    src: '/sounds/fx-heartbeat.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 2400,
    fadeOutMs: 550,
    priority: 2,
  },
};

interface DecodedEntry {
  buffer: AudioBuffer;
  /** Leading silence offset in seconds so playback starts right at the audio transient */
  onsetSec: number;
}

let ctx: AudioContext | null = null;
let masterComp: DynamicsCompressorNode | null = null;
let uiGain: GainNode | null = null;

const decodedBuffers = new Map<PlatformUiSound, DecodedEntry>();
const audioElementsPool = new Map<PlatformUiSound, HTMLAudioElement[]>();
let preloaded = false;
let initialized = false;

let lastHoverTime = 0;
let activeHoverSource: AudioBufferSourceNode | null = null;
let activeHoverGain: GainNode | null = null;

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    // Request lowest-latency interactive audio buffer from the OS mixer
    ctx = new AudioCtx({ latencyHint: 'interactive' });

    // Mastering compressor for crisp, punchy UI transients without clipping
    masterComp = ctx.createDynamicsCompressor();
    masterComp.threshold.value = -14;
    masterComp.knee.value = 16;
    masterComp.ratio.value = 4;
    masterComp.attack.value = 0.002;
    masterComp.release.value = 0.12;
    masterComp.connect(ctx.destination);

    uiGain = ctx.createGain();
    uiGain.gain.value = 0.92;
    uiGain.connect(masterComp);
  }
  return ctx;
}

/**
 * Scans PCM samples to skip leading MP3 encoder padding and silence,
 * returning an onset offset in seconds (backed off 2ms for a click-free attack).
 */
function findOnsetOffsetSec(buffer: AudioBuffer): number {
  const threshold = 0.008; // ~ -42 dBFS
  const sampleRate = buffer.sampleRate || 44100;
  const maxScanSamples = Math.min(buffer.length, Math.floor(sampleRate * 1.5));
  const ch0 = buffer.getChannelData(0);

  for (let i = 0; i < maxScanSamples; i++) {
    if (Math.abs(ch0[i]) >= threshold) {
      const backoffSamples = Math.floor(sampleRate * 0.002);
      const onsetSample = Math.max(0, i - backoffSamples);
      return onsetSample / sampleRate;
    }
  }
  return 0;
}

function decodeSoundAsset(key: PlatformUiSound, audioCtx: AudioContext | null): void {
  const { src, priority } = UI_SOUND_CONFIG[key];

  fetch(src)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.arrayBuffer();
    })
    .then((buf) => {
      if (!audioCtx) return;
      // For large multi-second Tier 2 files, only decode the first 160 KB (~5-8s of audio,
      // or 320 KB for enterRealmSwell) so the browser never stalls decoding 200+ seconds of unused tail PCM.
      const maxSliceBytes = key === 'enterRealmSwell' ? 327680 : 163840;
      const slice = priority === 2 && buf.byteLength > maxSliceBytes ? buf.slice(0, maxSliceBytes) : buf;
      return audioCtx.decodeAudioData(slice);
    })
    .then((decoded) => {
      if (decoded) {
        decodedBuffers.set(key, {
          buffer: decoded,
          onsetSec: findOnsetOffsetSec(decoded),
        });
      }
    })
    .catch(() => {
      // Fallback element created lazily on demand if needed
    });
}

export function preloadPlatformUiAudio(): void {
  if (typeof window === 'undefined' || preloaded) return;
  preloaded = true;

  const audioCtx = ensureContext();
  const keys = Object.keys(UI_SOUND_CONFIG) as PlatformUiSound[];

  // Decode Tier 1 small UI sounds immediately so clicks/hovers are 0ms
  keys
    .filter((k) => UI_SOUND_CONFIG[k].priority === 1)
    .forEach((k) => decodeSoundAsset(k, audioCtx));

  // Stagger Tier 2 files one-by-one after initial render so the main/audio thread never hangs
  const tier2Keys = keys.filter((k) => UI_SOUND_CONFIG[k].priority === 2);
  tier2Keys.forEach((k, idx) => {
    window.setTimeout(() => {
      decodeSoundAsset(k, audioCtx);
    }, 1000 + idx * 180);
  });
}

function playFallbackElement(sound: PlatformUiSound, volume: number, maxDurationMs: number): void {
  let pool = audioElementsPool.get(sound);
  if (!pool) {
    const el = new Audio(UI_SOUND_CONFIG[sound].src);
    el.preload = 'none';
    pool = [el];
    audioElementsPool.set(sound, pool);
  }
  const el = pool.find((a) => a.paused || a.ended) || pool[0];
  try {
    el.volume = Math.min(1, Math.max(0, volume));
    el.currentTime = 0;
    void el.play().catch(() => {});
    window.setTimeout(() => {
      try {
        el.pause();
        el.currentTime = 0;
      } catch {
        // Ignore
      }
    }, maxDurationMs);
  } catch {
    // Ignore autoplay blocks
  }
}

function scheduleBufferWithEnvelope(
  audioCtx: AudioContext,
  entry: DecodedEntry,
  dest: AudioNode,
  volume: number,
  maxDurationMs: number,
  fadeOutMs: number
): { source: AudioBufferSourceNode; gain: GainNode } {
  const source = audioCtx.createBufferSource();
  source.buffer = entry.buffer;

  const gain = audioCtx.createGain();
  const targetVol = Math.min(1.5, Math.max(0, volume));
  const now = audioCtx.currentTime;

  const remainingDurationSec = Math.max(0.05, entry.buffer.duration - entry.onsetSec);
  const cappedDurationSec = Math.min(remainingDurationSec, maxDurationMs / 1000);
  const fadeSec = Math.min(fadeOutMs / 1000, cappedDurationSec * 0.45);
  const fadeStart = Math.max(now, now + cappedDurationSec - fadeSec);
  const stopTime = now + cappedDurationSec;

  gain.gain.setValueAtTime(targetVol, now);
  gain.gain.setValueAtTime(targetVol, fadeStart);
  gain.gain.exponentialRampToValueAtTime(0.0001, stopTime);

  source.connect(gain).connect(dest);
  // Start right at the detected transient onset so leading silence never causes delay
  source.start(now, entry.onsetSec, cappedDurationSec + 0.01);

  return { source, gain };
}

const lastPlayedAt = new Map<PlatformUiSound, number>();

/**
 * Plays a crisp, zero-latency platform UI sound effect with onset trimming,
 * duration cap, and smooth fade-out.
 */
export function playUiSound(
  sound: PlatformUiSound,
  volumeOverride?: number,
  cooldownMs = 0
): void {
  if (cooldownMs > 0) {
    const nowMs = performance.now();
    const prev = lastPlayedAt.get(sound) ?? 0;
    if (nowMs - prev < cooldownMs) return;
    lastPlayedAt.set(sound, nowMs);
  } else {
    lastPlayedAt.set(sound, performance.now());
  }

  const config = UI_SOUND_CONFIG[sound];
  const volume = volumeOverride ?? config.defaultVolume;

  const audioCtx = ensureContext();
  if (audioCtx && audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }

  const entry = decodedBuffers.get(sound);
  if (audioCtx && entry && uiGain) {
    scheduleBufferWithEnvelope(audioCtx, entry, uiGain, volume, config.maxDurationMs, config.fadeOutMs);
    return;
  }

  playFallbackElement(sound, volume, config.maxDurationMs);
}

/**
 * Stops any currently playing hover sound cleanly.
 */
export function stopUiHoverSound(): void {
  if (activeHoverGain && ctx) {
    try {
      const now = ctx.currentTime;
      activeHoverGain.gain.cancelScheduledValues(now);
      activeHoverGain.gain.setValueAtTime(Math.max(0.0001, activeHoverGain.gain.value), now);
      activeHoverGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    } catch {
      // Ignore
    }
  }
  if (activeHoverSource) {
    const srcToStop = activeHoverSource;
    activeHoverSource = null;
    activeHoverGain = null;
    try {
      srcToStop.stop((ctx?.currentTime ?? 0) + 0.07);
    } catch {
      // Already stopped
    }
  }
}

/**
 * Plays a throttled hover sound with single-instance replacement, onset trimming,
 * and duration cap so rapid cursor movement across buttons never stacks or lags.
 */
export function playUiHoverSound(
  sound: PlatformUiSound = 'hover',
  volumeOverride?: number,
  cooldownMs = 280
): void {
  const nowMs = performance.now();
  if (nowMs - lastHoverTime < cooldownMs) return;
  lastHoverTime = nowMs;

  stopUiHoverSound();

  const audioCtx = ensureContext();
  if (!audioCtx || audioCtx.state === 'suspended') {
    return;
  }

  const config = UI_SOUND_CONFIG[sound];
  const volume = volumeOverride ?? config.defaultVolume;
  const entry = decodedBuffers.get(sound);
  if (entry && uiGain) {
    const { source, gain } = scheduleBufferWithEnvelope(
      audioCtx,
      entry,
      uiGain,
      volume,
      config.maxDurationMs,
      config.fadeOutMs
    );
    activeHoverSource = source;
    activeHoverGain = gain;
    source.onended = () => {
      if (activeHoverSource === source) {
        activeHoverSource = null;
        activeHoverGain = null;
      }
    };
  }
}

const INTERACTIVE_SELECTOR =
  'button, a, [role="button"], [role="tab"], input[type="submit"], input[type="button"], select, .cursor-pointer';

function isElementDisabled(el: HTMLElement): boolean {
  if ('disabled' in el && (el as HTMLButtonElement).disabled) return true;
  if (el.getAttribute('aria-disabled') === 'true') return true;
  return false;
}

/**
 * Initializes global crisp click & hover sound effects across the entire platform.
 */
export function initPlatformUiAudio(): () => void {
  if (typeof window === 'undefined' || initialized) return () => {};
  initialized = true;

  preloadPlatformUiAudio();

  let lastClickTime = 0;
  let lastHoveredEl: HTMLElement | null = null;

  const onPointerDown = (e: PointerEvent) => {
    const audioCtx = ensureContext();
    if (audioCtx && audioCtx.state === 'suspended') {
      void audioCtx.resume().catch(() => {});
    }

    const now = performance.now();
    if (now - lastClickTime < 65) return;

    const target = e.target as HTMLElement | null;
    if (!target) return;

    const interactive = target.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
    if (!interactive || isElementDisabled(interactive)) return;

    const customSound = interactive.getAttribute('data-sound');
    if (customSound === 'none') return;

    lastClickTime = now;
    if (customSound && customSound in UI_SOUND_CONFIG) {
      playUiSound(customSound as PlatformUiSound);
    } else {
      playUiSound('click');
    }
  };

  const onMouseOver = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const interactive = target.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
    if (!interactive || isElementDisabled(interactive)) {
      lastHoveredEl = null;
      return;
    }

    if (interactive === lastHoveredEl) return;
    lastHoveredEl = interactive;

    const customHover = interactive.getAttribute('data-hover-sound');
    if (customHover === 'none' || interactive.getAttribute('data-sound') === 'none') return;

    if (customHover && customHover in UI_SOUND_CONFIG) {
      playUiHoverSound(customHover as PlatformUiSound);
    } else {
      playUiHoverSound('hover', undefined, 260);
    }
  };

  window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
  document.addEventListener('mouseover', onMouseOver, { passive: true });

  return () => {
    window.removeEventListener('pointerdown', onPointerDown, { capture: true });
    document.removeEventListener('mouseover', onMouseOver);
    initialized = false;
  };
}
