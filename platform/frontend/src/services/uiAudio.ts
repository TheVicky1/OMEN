/**
 * OMEN Platform UI Audio Engine:
 * - Lowest-latency interactive Web Audio API context (`latencyHint: 'interactive'`)
 * - Automatic leading-silence / MP3-padding onset detection (`source.start(now, onsetSec)`)
 *   so transients hit on the exact millisecond of user interaction
 * - Priority-tiered preloading with `import.meta.env.BASE_URL` path resolution
 * - DynamicsCompressor mastering stage for crisp transients and zero clipping
 * - Sample-accurate duration capping + smooth fade-out envelopes
 * - Respects user `muted`, `masterVolume`, and `horrorEnabled` preferences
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

export type UiSoundCategory = 'ui' | 'horror';

interface UiSoundConfig {
  file: string;
  defaultVolume: number;
  /** Maximum playback duration in ms (prevents overly long raw files from lingering) */
  maxDurationMs: number;
  /** Smooth fade-out tail in ms before stopping */
  fadeOutMs: number;
  /** Tier 1 = small/instant UI sounds decoded immediately; Tier 2 = deferred atmospheric/FX */
  priority: 1 | 2;
  /** 'horror' sounds are suppressed when horrorEnabled is false */
  category: UiSoundCategory;
}

export function resolveSoundUrl(file: string): string {
  const rawBase =
    typeof import.meta !== 'undefined' && import.meta.env && typeof import.meta.env.BASE_URL === 'string'
      ? import.meta.env.BASE_URL
      : '/';
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const cleanFile = file.replace(/^\/+/, '');
  return `${normalizedBase}sounds/${cleanFile}`;
}

const UI_SOUND_CONFIG: Record<PlatformUiSound, UiSoundConfig> = {
  click: {
    file: 'ui-click.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 280,
    fadeOutMs: 80,
    priority: 1,
    category: 'ui',
  },
  hover: {
    file: 'ui-hover.mp3',
    defaultVolume: 0.34,
    maxDurationMs: 320,
    fadeOutMs: 120,
    priority: 1,
    category: 'ui',
  },
  latch: {
    file: 'model-latch.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 680,
    fadeOutMs: 120,
    priority: 1,
    category: 'ui',
  },
  error: {
    file: 'ui-error.mp3',
    defaultVolume: 0.78,
    maxDurationMs: 1200,
    fadeOutMs: 300,
    priority: 1,
    category: 'ui',
  },
  ctaHoverSurge: {
    file: 'cta-hover-surge.mp3',
    defaultVolume: 0.55,
    maxDurationMs: 1100,
    fadeOutMs: 350,
    priority: 1,
    category: 'horror',
  },
  scheduleOpen: {
    file: 'schedule-open.mp3',
    defaultVolume: 0.75,
    maxDurationMs: 750,
    fadeOutMs: 180,
    priority: 1,
    category: 'ui',
  },
  joinLock: {
    file: 'join-room-lock.mp3',
    defaultVolume: 0.82,
    maxDurationMs: 1100,
    fadeOutMs: 250,
    priority: 1,
    category: 'ui',
  },
  invalidStatic: {
    file: 'invalid-link-static.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 1400,
    fadeOutMs: 350,
    priority: 1,
    category: 'ui',
  },
  deviceSwitch: {
    file: 'device-switch.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 550,
    fadeOutMs: 150,
    priority: 1,
    category: 'ui',
  },
  micToggle: {
    file: 'mic-toggle.mp3',
    defaultVolume: 0.78,
    maxDurationMs: 480,
    fadeOutMs: 120,
    priority: 1,
    category: 'ui',
  },
  camToggle: {
    file: 'cam-toggle.mp3',
    defaultVolume: 0.78,
    maxDurationMs: 480,
    fadeOutMs: 120,
    priority: 1,
    category: 'ui',
  },
  copyLinkPing: {
    file: 'open-link-ping.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 750,
    fadeOutMs: 200,
    priority: 1,
    category: 'ui',
  },
  pickerOpen: {
    file: 'picker-open.mp3',
    defaultVolume: 0.68,
    maxDurationMs: 650,
    fadeOutMs: 180,
    priority: 1,
    category: 'ui',
  },
  reconnectingPing: {
    file: 'connect-ping.mp3',
    defaultVolume: 0.65,
    maxDurationMs: 1100,
    fadeOutMs: 280,
    priority: 1,
    category: 'ui',
  },
  tabSwitch: {
    file: 'tab-switch.mp3',
    defaultVolume: 0.68,
    maxDurationMs: 380,
    fadeOutMs: 100,
    priority: 1,
    category: 'ui',
  },
  chatSend: {
    file: 'chat-send.mp3',
    defaultVolume: 0.74,
    maxDurationMs: 360,
    fadeOutMs: 80,
    priority: 1,
    category: 'ui',
  },
  fxGlitch: {
    file: 'fx-glitch.mp3',
    defaultVolume: 0.68,
    maxDurationMs: 1400,
    fadeOutMs: 320,
    priority: 1,
    category: 'horror',
  },
  calendarTick: {
    file: 'calendar-tick.mp3',
    defaultVolume: 0.65,
    maxDurationMs: 380,
    fadeOutMs: 100,
    priority: 1,
    category: 'ui',
  },
  inviteConfirm: {
    file: 'invite-confirm.mp3',
    defaultVolume: 0.78,
    maxDurationMs: 950,
    fadeOutMs: 250,
    priority: 1,
    category: 'ui',
  },
  agentSummon: {
    file: 'agent-summon.mp3',
    defaultVolume: 0.78,
    maxDurationMs: 1800,
    fadeOutMs: 450,
    priority: 1,
    category: 'horror',
  },
  startImpact: {
    file: 'start-meeting-impact.mp3',
    defaultVolume: 0.85,
    maxDurationMs: 1800,
    fadeOutMs: 450,
    priority: 2,
    category: 'horror',
  },
  spiderScurry: {
    file: 'spider-scurry.mp3',
    defaultVolume: 0.45,
    maxDurationMs: 1200,
    fadeOutMs: 350,
    priority: 2,
    category: 'horror',
  },
  cctvCameraOn: {
    file: 'cctv-camera-on.mp3',
    defaultVolume: 0.62,
    maxDurationMs: 1400,
    fadeOutMs: 350,
    priority: 2,
    category: 'ui',
  },
  enterRealmSwell: {
    file: 'enter-realm-swell.mp3',
    defaultVolume: 0.85,
    maxDurationMs: 6500,
    fadeOutMs: 1800,
    priority: 2,
    category: 'horror',
  },
  screenshareToggle: {
    file: 'screenshare-toggle.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 950,
    fadeOutMs: 250,
    priority: 2,
    category: 'ui',
  },
  leaveCall: {
    file: 'leave-call.mp3',
    defaultVolume: 0.82,
    maxDurationMs: 1300,
    fadeOutMs: 350,
    priority: 2,
    category: 'ui',
  },
  disconnectedTone: {
    file: 'disconnected-tone.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 1600,
    fadeOutMs: 450,
    priority: 2,
    category: 'ui',
  },
  chatReceive: {
    file: 'chat-receive.mp3',
    defaultVolume: 0.68,
    maxDurationMs: 750,
    fadeOutMs: 200,
    priority: 2,
    category: 'ui',
  },
  participantJoin: {
    file: 'participant-join.mp3',
    defaultVolume: 0.65,
    maxDurationMs: 1100,
    fadeOutMs: 280,
    priority: 2,
    category: 'ui',
  },
  fxFlash: {
    file: 'fx-flash.mp3',
    defaultVolume: 0.78,
    maxDurationMs: 1100,
    fadeOutMs: 320,
    priority: 2,
    category: 'horror',
  },
  fxHeartbeat: {
    file: 'fx-heartbeat.mp3',
    defaultVolume: 0.72,
    maxDurationMs: 2400,
    fadeOutMs: 550,
    priority: 2,
    category: 'horror',
  },
};

interface DecodedEntry {
  buffer: AudioBuffer;
  /** Leading silence offset in seconds so playback starts right at the audio transient */
  onsetSec: number;
}

export interface UiAudioPreferences {
  muted: boolean;
  masterVolume: number;
  horrorEnabled: boolean;
}

const SOUND_PREFS_KEY = 'omen:sound-preferences';
const HORROR_PREFS_KEY = 'omen:horror-preferences';

function readInitialPreferences(): UiAudioPreferences {
  const defaults: UiAudioPreferences = {
    muted: false,
    masterVolume: 0.8,
    horrorEnabled: true,
  };
  if (typeof window === 'undefined' || !window.localStorage) return defaults;
  try {
    const soundRaw = window.localStorage.getItem(SOUND_PREFS_KEY);
    if (soundRaw) {
      const parsed = JSON.parse(soundRaw) as { muted?: unknown; masterVolume?: unknown };
      if (typeof parsed.muted === 'boolean') defaults.muted = parsed.muted;
      if (typeof parsed.masterVolume === 'number' && Number.isFinite(parsed.masterVolume)) {
        defaults.masterVolume = Math.max(0, Math.min(1, parsed.masterVolume));
      }
    }
    const horrorRaw = window.localStorage.getItem(HORROR_PREFS_KEY);
    if (horrorRaw) {
      const parsed = JSON.parse(horrorRaw) as { enabled?: unknown };
      if (typeof parsed.enabled === 'boolean') defaults.horrorEnabled = parsed.enabled;
    }
  } catch {
    // Ignore storage read errors
  }
  return defaults;
}

let currentPreferences: UiAudioPreferences = readInitialPreferences();

export function setUiAudioPreferences(partial: Partial<UiAudioPreferences>): void {
  currentPreferences = {
    muted: typeof partial.muted === 'boolean' ? partial.muted : currentPreferences.muted,
    masterVolume:
      typeof partial.masterVolume === 'number' && Number.isFinite(partial.masterVolume)
        ? Math.max(0, Math.min(1, partial.masterVolume))
        : currentPreferences.masterVolume,
    horrorEnabled:
      typeof partial.horrorEnabled === 'boolean' ? partial.horrorEnabled : currentPreferences.horrorEnabled,
  };
}

export function getUiAudioPreferences(): UiAudioPreferences {
  return { ...currentPreferences };
}

function isSoundAllowed(sound: PlatformUiSound): boolean {
  if (currentPreferences.muted || currentPreferences.masterVolume <= 0) return false;
  if (UI_SOUND_CONFIG[sound].category === 'horror' && !currentPreferences.horrorEnabled) {
    return false;
  }
  return true;
}

let ctx: AudioContext | null = null;
let masterComp: DynamicsCompressorNode | null = null;
let uiGain: GainNode | null = null;

const decodedBuffers = new Map<PlatformUiSound, DecodedEntry>();
const audioElementsPool = new Map<PlatformUiSound, HTMLAudioElement[]>();
const activeSoundInstances = new Map<PlatformUiSound, Set<{ source: AudioBufferSourceNode; gain: GainNode }>>();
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
export function findOnsetOffsetSec(buffer: AudioBuffer): number {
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
  const url = resolveSoundUrl(UI_SOUND_CONFIG[key].file);

  fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.arrayBuffer();
    })
    .then((buf) => {
      if (!audioCtx) return;
      return audioCtx.decodeAudioData(buf);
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
    }, 600 + idx * 120);
  });
}

function playFallbackElement(sound: PlatformUiSound, volume: number, maxDurationMs: number): void {
  let pool = audioElementsPool.get(sound);
  if (!pool) {
    const el = new Audio(resolveSoundUrl(UI_SOUND_CONFIG[sound].file));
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
  sound: PlatformUiSound,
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
  const targetVol = Math.min(1.5, Math.max(0.0001, volume));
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

  const instance = { source, gain };
  let set = activeSoundInstances.get(sound);
  if (!set) {
    set = new Set();
    activeSoundInstances.set(sound, set);
  }
  set.add(instance);
  source.onended = () => {
    set?.delete(instance);
  };

  // Start right at the detected transient onset so leading silence never causes delay
  source.start(now, entry.onsetSec, cappedDurationSec + 0.01);

  return instance;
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
  if (!isSoundAllowed(sound)) return;

  if (cooldownMs > 0) {
    const nowMs = performance.now();
    const prev = lastPlayedAt.get(sound) ?? 0;
    if (nowMs - prev < cooldownMs) return;
    lastPlayedAt.set(sound, nowMs);
  } else {
    lastPlayedAt.set(sound, performance.now());
  }

  const config = UI_SOUND_CONFIG[sound];
  const baseVol = volumeOverride ?? config.defaultVolume;
  const scaledVol = baseVol * currentPreferences.masterVolume;

  const audioCtx = ensureContext();
  if (audioCtx && audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }

  const entry = decodedBuffers.get(sound);
  if (audioCtx && entry && uiGain) {
    scheduleBufferWithEnvelope(
      sound,
      audioCtx,
      entry,
      uiGain,
      scaledVol,
      config.maxDurationMs,
      config.fadeOutMs
    );
    return;
  }

  playFallbackElement(sound, scaledVol, config.maxDurationMs);
}

/**
 * Cleanly fades out and stops any active playback instances of a specific sound.
 */
export function stopUiSound(sound: PlatformUiSound, fadeOutMs = 500): void {
  const instances = activeSoundInstances.get(sound);
  if (instances && ctx) {
    const now = ctx.currentTime;
    const fadeSec = Math.max(0.05, fadeOutMs / 1000);
    instances.forEach(({ source, gain }) => {
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
        source.stop(now + fadeSec + 0.01);
      } catch {
        // Already stopped
      }
    });
    instances.clear();
  }

  const pool = audioElementsPool.get(sound);
  if (pool) {
    pool.forEach((el) => {
      try {
        el.pause();
        el.currentTime = 0;
      } catch {
        // Ignore
      }
    });
  }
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
  if (!isSoundAllowed(sound)) return;

  const audioCtx = ensureContext();
  if (!audioCtx || audioCtx.state === 'suspended') {
    return;
  }

  const nowMs = performance.now();
  if (nowMs - lastHoverTime < cooldownMs) return;
  lastHoverTime = nowMs;

  stopUiHoverSound();

  const config = UI_SOUND_CONFIG[sound];
  const baseVol = volumeOverride ?? config.defaultVolume;
  const scaledVol = baseVol * currentPreferences.masterVolume;
  const entry = decodedBuffers.get(sound);
  if (entry && uiGain) {
    const { source, gain } = scheduleBufferWithEnvelope(
      sound,
      audioCtx,
      entry,
      uiGain,
      scaledVol,
      config.maxDurationMs,
      config.fadeOutMs
    );
    activeHoverSource = source;
    activeHoverGain = gain;
    const prevOnEnded = source.onended;
    source.onended = (ev) => {
      prevOnEnded?.call(source, ev);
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

  const onStorage = (e: StorageEvent) => {
    if (e.key === SOUND_PREFS_KEY || e.key === HORROR_PREFS_KEY) {
      setUiAudioPreferences(readInitialPreferences());
    }
  };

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
  window.addEventListener('storage', onStorage);

  return () => {
    window.removeEventListener('pointerdown', onPointerDown, { capture: true });
    document.removeEventListener('mouseover', onMouseOver);
    window.removeEventListener('storage', onStorage);
    initialized = false;
  };
}

/**
 * Test-only helpers for deterministic unit testing.
 */
export function _resetUiAudioForTests(options?: {
  ctx?: AudioContext | null;
  uiGain?: GainNode | null;
  decoded?: Map<PlatformUiSound, { buffer: AudioBuffer; onsetSec: number }>;
}): void {
  initialized = false;
  preloaded = false;
  lastHoverTime = 0;
  activeHoverSource = null;
  activeHoverGain = null;
  lastPlayedAt.clear();
  activeSoundInstances.clear();
  decodedBuffers.clear();
  audioElementsPool.clear();
  currentPreferences = { muted: false, masterVolume: 0.8, horrorEnabled: true };
  if (options?.ctx !== undefined) ctx = options.ctx;
  if (options?.uiGain !== undefined) uiGain = options.uiGain;
  if (options?.decoded) {
    options.decoded.forEach((v, k) => decodedBuffers.set(k, v));
  }
}
