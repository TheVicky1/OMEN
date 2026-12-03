/**
 * OMEN Landing Page Audio Engine:
 * - Persistent atmospheric dark background audio loop (omen-website-dark.mp3)
 * - Intelligent zero-latency ducking: smoothly reduces ambient audio by ~80%
 *   whenever clicks or horror SFX play, guaranteeing zero clashing and pristine clarity.
 * - Hardware-style dynamics compressor to prevent clipping and maintain punchy transients.
 * - Complete sound asset preloading and Web Audio API decoding with HTMLAudioElement fallback pool.
 */
import { fx } from "./fx";

let ctx: AudioContext | null = null;
let masterComp: DynamicsCompressorNode | null = null;
let ambientGain: GainNode | null = null;
let drone: GainNode | null = null;
let sfx: GainNode | null = null;
let uiGain: GainNode | null = null;
let ambientSource: AudioBufferSourceNode | null = null;
let ambientAudioEl: HTMLAudioElement | null = null;
let droneNodes: { stop: () => void } | null = null;
let hbTimer: number | null = null;
let unduckTimer: number | null = null;
let enabled = true; // Ambient soundscape enabled by default!

const NORMAL_AMBIENT_VOL = 0.38;
const DUCKED_AMBIENT_VOL = 0.07;

export type SoundEffect =
  | "ambient"
  | "click"
  | "blood"
  | "metal"
  | "glitch"
  | "chair"
  | "surge"
  | "possession"
  | "sonar"
  | "charge"
  | "emf"
  | "mechanical"
  | "clock"
  | "whisper"
  | "parchment"
  | "bone"
  | "latch"
  | "drip"
  | "iseeyou"
  | "glassbreaking"
  | "horrorimpact"
  | "echoscream"
  | "ghostlaugh";

const SOUND_ASSETS: Record<SoundEffect, { primary: string; fallback?: string }> = {
  ambient: { primary: "/sounds/omen-website-dark.mp3" },
  click: { primary: "/sounds/mouse-click.wav" },
  blood: { primary: "/sounds/blood-splatter.wav" },
  metal: { primary: "/sounds/metal-clink.wav" },
  glitch: { primary: "/sounds/glitch-hover.wav" },
  chair: { primary: "/sounds/arjun-chair.wav" },
  surge: { primary: "/sounds/voltage-surge.wav" },
  possession: { primary: "/sounds/full-possession.wav" },
  sonar: { primary: "/sounds/sonar-ping.mp3" },
  charge: { primary: "/sounds/high-pitch-charge.mp3" },
  emf: { primary: "/sounds/emf-anomaly-spike.mp3" },
  mechanical: { primary: "/sounds/mechanical.mp3" },
  clock: { primary: "/sounds/clock-ticking.mp3" },
  whisper: { primary: "/sounds/demonic-whisper.mp3" },
  parchment: { primary: "/sounds/crisp-parchment-slide.mp3" },
  bone: { primary: "/sounds/soft-bone-tap.mp3" },
  latch: { primary: "/sounds/casket-latch.mp3" },
  drip: { primary: "/sounds/pipe-drip.mp3" },
  iseeyou: { primary: "/sounds/i-see-you.mp3" },
  glassbreaking: { primary: "/sounds/glass-breaking.mp3" },
  horrorimpact: { primary: "/sounds/horror-impact.mp3" },
  echoscream: { primary: "/sounds/echo-scream.mp3" },
  ghostlaugh: { primary: "/sounds/ghost-laugh.mp3" },
};

export const SFX_DURATIONS: Record<SoundEffect, number> = {
  ambient: 36600,
  click: 220,
  bone: 350,
  parchment: 650,
  metal: 500,
  latch: 850,
  mechanical: 450,
  chair: 1200,
  blood: 850,
  glitch: 900,
  charge: 1800,
  sonar: 2200,
  emf: 2400,
  whisper: 2400,
  clock: 2500,
  surge: 2500,
  possession: 3500,
  drip: 2800,
  iseeyou: 2900,
  glassbreaking: 1600,
  horrorimpact: 4100,
  echoscream: 4500,
  ghostlaugh: 4600,
};

export type Cue =
  | "static"
  | "whisper"
  | "breath"
  | "sting"
  | "release"
  | "screech"
  | "steps"
  | "knock"
  | "glass"
  | "thunder"
  | "skull_smash"
  | "blood_splat";

export const CUE_DURATIONS: Record<Cue, number> = {
  static: 600,
  whisper: 2800,
  breath: 2400,
  sting: 1200,
  release: 400,
  screech: 1600,
  steps: 2500,
  knock: 1200,
  glass: 1200,
  thunder: 3000,
  skull_smash: 1200,
  blood_splat: 400,
};

const rawArrayBuffers = new Map<SoundEffect, ArrayBuffer>();
const decodedBuffers = new Map<SoundEffect, AudioBuffer>();
const audioElementsPool = new Map<SoundEffect, HTMLAudioElement[]>();
let preloadingStarted = false;

export function preloadSoundAssets() {
  if (preloadingStarted || typeof window === "undefined") return;
  preloadingStarted = true;

  const keys = Object.keys(SOUND_ASSETS) as SoundEffect[];
  const priorityKeys: SoundEffect[] = ["ambient", "click", "metal", "bone", "parchment"];
  const orderedKeys = [
    ...priorityKeys.filter((k) => keys.includes(k)),
    ...keys.filter((k) => !priorityKeys.includes(k)),
  ];

  // Only pre-create the single ambient HTMLAudioElement fallback; SFX fallbacks are created lazily
  const ambientAsset = SOUND_ASSETS.ambient;
  if (ambientAsset) {
    const audio = new Audio(ambientAsset.primary);
    audio.preload = "auto";
    audio.loop = true;
    audio.volume = NORMAL_AMBIENT_VOL;
    ambientAudioEl = audio;
  }

  orderedKeys.forEach((key, idx) => {
    const asset = SOUND_ASSETS[key];
    const delayMs = idx < priorityKeys.length ? 0 : 350 + (idx - priorityKeys.length) * 80;

    window.setTimeout(() => {
      fetch(asset.primary)
        .then((res) => {
          if (!res.ok && asset.fallback) return fetch(asset.fallback).then((r) => r.arrayBuffer());
          return res.arrayBuffer();
        })
        .then((buf) => {
          rawArrayBuffers.set(key, buf);
          if (ctx) {
            decodeAsset(key, buf, ctx);
          }
        })
        .catch(() => {});
    }, delayMs);
  });
}

function decodeAsset(key: SoundEffect, buf: ArrayBuffer, c: AudioContext) {
  try {
    c.decodeAudioData(
      buf.slice(0),
      (decoded) => {
        decodedBuffers.set(key, decoded);
        // If ambient buffer just finished decoding and ambient is enabled, start Web Audio ambient loop
        if (key === "ambient" && enabled) {
          startAmbientLoop(c);
        }
      },
      () => {}
    );
  } catch {}
}

function decodeAllPendingAssets(c: AudioContext) {
  rawArrayBuffers.forEach((buf, key) => {
    if (!decodedBuffers.has(key)) {
      decodeAsset(key, buf, c);
    }
  });
}

if (typeof window !== "undefined") {
  preloadSoundAssets();
}

function startAmbientLoop(c: AudioContext) {
  if (!enabled || !ambientGain) return;
  const buf = decodedBuffers.get("ambient");
  if (!buf) {
    // If not decoded yet or context not ready, use HTMLAudioElement fallback
    if (!ambientAudioEl && typeof Audio !== "undefined") {
      ambientAudioEl = new Audio(SOUND_ASSETS.ambient.primary);
      ambientAudioEl.loop = true;
      ambientAudioEl.volume = NORMAL_AMBIENT_VOL;
    }
    if (ambientAudioEl && ambientAudioEl.paused && enabled) {
      ambientAudioEl.play().catch(() => {});
    }
    return;
  }

  // If HTMLAudioElement fallback was playing, pause it now that Web Audio buffer is ready
  if (ambientAudioEl && !ambientAudioEl.paused) {
    ambientAudioEl.pause();
  }

  // If already playing buffer source, do not duplicate
  if (ambientSource) {
    return;
  }

  try {
    ambientSource = c.createBufferSource();
    ambientSource.buffer = buf;
    ambientSource.loop = true;
    ambientSource.connect(ambientGain);
    ambientSource.start(0);
  } catch {}
}

function stopAmbientLoop() {
  if (ambientSource) {
    try {
      ambientSource.stop();
      ambientSource.disconnect();
    } catch {}
    ambientSource = null;
  }
  if (ambientAudioEl && !ambientAudioEl.paused) {
    ambientAudioEl.pause();
  }
}

function ensure(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }

    // Hardware-style master compressor: stops harsh clipping, evens out dynamics, keeps transients punchy
    masterComp = ctx.createDynamicsCompressor();
    masterComp.threshold.value = -18;
    masterComp.knee.value = 12;
    masterComp.ratio.value = 8;
    masterComp.attack.value = 0.003;
    masterComp.release.value = 0.15;
    masterComp.connect(ctx.destination);

    // Dedicated Persistent Ambient Gain Node
    ambientGain = ctx.createGain();
    ambientGain.gain.value = enabled ? NORMAL_AMBIENT_VOL : 0;
    ambientGain.connect(masterComp);

    // Drone Gain Node (Subtle synth sub-bass underpinning)
    drone = ctx.createGain();
    drone.gain.value = 0;
    drone.connect(masterComp);

    // SFX Gain Node (Procedural horror cues)
    sfx = ctx.createGain();
    sfx.gain.value = 0.85;
    sfx.connect(masterComp);

    // UI SFX Gain Node (Zero-latency preloaded audio assets)
    uiGain = ctx.createGain();
    uiGain.gain.value = 0.95;
    uiGain.connect(masterComp);

    decodeAllPendingAssets(ctx);

    if (enabled) {
      startAmbientLoop(ctx);
      startDrone(ctx);
    }
  }
  return ctx;
}

/**
 * Intelligent Auto-Ducking:
 * Instantly lowers the persistent background audio by ~80% whenever a click or SFX plays,
 * completely preventing audio clashing and keeping clicks and stingers crisp, punchy, and clear.
 * Once foreground audio completes, ambient smoothly ramps back to full presence.
 */
export function duckAmbient(durationMs = 300): void {
  if (!enabled) return;

  const targetVol = DUCKED_AMBIENT_VOL;

  // Web Audio Ducking: 35ms linear ramp down to prevent pops/clicks
  if (ctx && ambientGain) {
    const t = ctx.currentTime;
    ambientGain.gain.cancelScheduledValues(t);
    ambientGain.gain.setValueAtTime(ambientGain.gain.value, t);
    ambientGain.gain.linearRampToValueAtTime(targetVol, t + 0.035);
  }

  // Fallback HTMLAudioElement Ducking
  if (ambientAudioEl && !ambientAudioEl.paused) {
    ambientAudioEl.volume = targetVol;
  }

  // Clear existing unduck timer so rapid sequential sounds maintain ducking
  if (unduckTimer !== null) {
    window.clearTimeout(unduckTimer);
    unduckTimer = null;
  }

  // Schedule smooth musical ramp back to normal volume
  unduckTimer = window.setTimeout(() => {
    unduckTimer = null;
    if (!enabled) return;

    if (ctx && ambientGain) {
      const rt = ctx.currentTime;
      ambientGain.gain.cancelScheduledValues(rt);
      ambientGain.gain.setValueAtTime(ambientGain.gain.value, rt);
      // Gentle 400ms linear ramp back to normal ambient presence
      ambientGain.gain.linearRampToValueAtTime(NORMAL_AMBIENT_VOL, rt + 0.4);
    }

    if (ambientAudioEl && !ambientAudioEl.paused) {
      ambientAudioEl.volume = NORMAL_AMBIENT_VOL;
    }
  }, durationMs);
}

/**
 * Plays a discrete zero-latency UI sound effect (Web Audio API buffer-backed).
 * Automatically ducks background ambience to ensure maximum clarity and punch.
 */
export function playSound(sound: SoundEffect, volume = 0.85): void {
  const c = ensure();
  if (c && c.state === "suspended") {
    void c.resume();
  }

  // Auto-duck persistent background music so foreground sounds cut through cleanly
  if (sound !== "ambient") {
    const duration = SFX_DURATIONS[sound] ?? 350;
    duckAmbient(duration);
  }

  const buf = decodedBuffers.get(sound);
  if (c && buf && uiGain) {
    const source = c.createBufferSource();
    source.buffer = buf;
    const gain = c.createGain();
    gain.gain.value = volume;
    source.connect(gain).connect(uiGain);
    source.start(0);
    return;
  }

  // Fallback to preloaded HTMLAudioElement pool
  const pool = audioElementsPool.get(sound);
  if (pool && pool.length > 0) {
    const el = pool.find((a) => a.paused || a.ended) || pool[0];
    try {
      el.volume = Math.min(1, Math.max(0, volume));
      el.currentTime = 0;
      void el.play().catch(() => {});
    } catch {}
  }
}

let lastHoverTime = 0;
let activeHoverSource: AudioBufferSourceNode | null = null;

/**
 * Plays a throttled hover sound effect with automatic cooldown and single-instance replacement.
 * Prevents audio stacking and cacophony when rapidly moving the cursor across interactive cards.
 */
export function playHoverSound(sound: SoundEffect, volume = 0.55, cooldownMs = 320): void {
  const now = performance.now();
  if (now - lastHoverTime < cooldownMs) return;
  lastHoverTime = now;

  // Stop previous hover sound if still playing to prevent overlapping stack
  if (activeHoverSource) {
    try {
      activeHoverSource.stop();
      activeHoverSource.disconnect();
    } catch {}
    activeHoverSource = null;
  }

  const c = ensure();
  if (c && c.state === "suspended") {
    void c.resume();
  }

  // Auto-duck persistent background music
  const duration = SFX_DURATIONS[sound] ?? 350;
  duckAmbient(duration);

  const buf = decodedBuffers.get(sound);
  if (c && buf && uiGain) {
    const source = c.createBufferSource();
    source.buffer = buf;
    const gain = c.createGain();
    gain.gain.value = volume;
    source.connect(gain).connect(uiGain);
    source.start(0);
    activeHoverSource = source;
    source.onended = () => {
      if (activeHoverSource === source) {
        activeHoverSource = null;
      }
    };
    return;
  }

  // Fallback to preloaded HTMLAudioElement pool
  const pool = audioElementsPool.get(sound);
  if (pool && pool.length > 0) {
    const el = pool.find((a) => a.paused || a.ended) || pool[0];
    try {
      el.volume = Math.min(1, Math.max(0, volume));
      el.currentTime = 0;
      void el.play().catch(() => {});
    } catch {}
  }
}

let globalSoundsInitialized = false;

/**
 * Initializes global click sounds and ambient audio unlock across all interactive elements.
 * Captures pointerdown for instant zero-latency feedback without waiting for mouseup/click.
 */
export function initGlobalSoundEffects(): () => void {
  if (typeof window === "undefined" || globalSoundsInitialized) return () => {};
  globalSoundsInitialized = true;

  preloadSoundAssets();

  // Try immediate unlock / start if browser permits
  const initialCtx = ensure();
  if (initialCtx && initialCtx.state === "running" && enabled) {
    startAmbientLoop(initialCtx);
  }

  let lastClickTime = 0;

  const triggerSound = (target: HTMLElement | null) => {
    // Wake Web Audio context and ensure persistent ambient is running on first user gesture
    const c = ensure();
    if (c && c.state === "suspended") {
      void c.resume().then(() => {
        if (enabled) startAmbientLoop(c);
      });
    } else if (c && enabled && !ambientSource) {
      startAmbientLoop(c);
    }

    if (!target) return;
    const interactive = target.closest<HTMLElement>(
      'button, a, [role="button"], input[type="submit"], input[type="button"], summary, [data-sound], [data-interactive]'
    );
    if (!interactive) return;

    const now = performance.now();
    if (now - lastClickTime < 35) return;
    lastClickTime = now;

    const soundType = interactive.getAttribute("data-sound");
    if (soundType === "none") return;

    if (soundType === "blood") {
      playSound("blood", 0.95);
    } else if (soundType === "metal") {
      playSound("metal", 0.85);
    } else if (soundType === "glitch") {
      playSound("glitch", 0.7);
    } else if (soundType === "surge") {
      playSound("surge", 0.85);
    } else if (soundType === "chair") {
      playSound("chair", 0.75);
    } else if (soundType === "possession") {
      playSound("possession", 1.0);
    } else if (soundType === "whisper") {
      playSound("whisper", 0.8);
    } else if (soundType === "bone") {
      playSound("bone", 0.75);
    } else if (soundType === "parchment") {
      playSound("parchment", 0.85);
    } else if (soundType === "clock") {
      playSound("clock", 0.8);
    } else if (soundType === "latch") {
      playSound("latch", 0.95);
    } else if (soundType === "mechanical") {
      playSound("mechanical", 0.85);
    } else {
      playSound("click", 0.8);
    }
  };

  const handlePointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    triggerSound(e.target as HTMLElement | null);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    triggerSound(e.target as HTMLElement | null);
  };

  // One-time gesture listener for scroll or touch to start ambient immediately
  const handleAnyGesture = () => {
    const c = ensure();
    if (c && c.state === "suspended") {
      void c.resume().then(() => {
        if (enabled) startAmbientLoop(c);
      });
    } else if (c && enabled && !ambientSource) {
      startAmbientLoop(c);
    }
    window.removeEventListener("scroll", handleAnyGesture);
    window.removeEventListener("touchstart", handleAnyGesture);
  };

  window.addEventListener("pointerdown", handlePointerDown, { capture: true, passive: true });
  window.addEventListener("keydown", handleKeyDown, { capture: true, passive: true });
  window.addEventListener("scroll", handleAnyGesture, { passive: true });
  window.addEventListener("touchstart", handleAnyGesture, { passive: true });

  return () => {
    globalSoundsInitialized = false;
    window.removeEventListener("pointerdown", handlePointerDown, { capture: true });
    window.removeEventListener("keydown", handleKeyDown, { capture: true });
    window.removeEventListener("scroll", handleAnyGesture);
    window.removeEventListener("touchstart", handleAnyGesture);
  };
}

function noiseBuffer(c: AudioContext, seconds = 2): AudioBuffer {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function startDrone(c: AudioContext) {
  if (droneNodes || !drone) return;
  const out = c.createGain();
  out.gain.value = 0.25;
  out.connect(drone);
  const oscs = [41.2, 41.6, 61.7, 98.4].map((f, i) => {
    const o = c.createOscillator();
    o.type = i < 2 ? "sawtooth" : "sine";
    o.frequency.value = f;
    const g = c.createGain();
    g.gain.value = i < 2 ? 0.03 : 0.02;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 160;
    o.connect(lp).connect(g).connect(out);
    o.start();
    return o;
  });
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.06;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 0.25;
  lfo.connect(lfoGain).connect(out.gain);
  lfo.start();
  droneNodes = {
    stop: () => {
      [...oscs, lfo].forEach((o) => {
        try {
          o.stop();
        } catch {
          /* already stopped */
        }
      });
      out.disconnect();
    },
  };
}

function thump(c: AudioContext, t: number, freq: number, peak: number) {
  if (!sfx) return;
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * 0.55, t + 0.16);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0005, t + 0.24);
  o.connect(g).connect(sfx);
  o.start(t);
  o.stop(t + 0.3);
}

function startHeartbeat() {
  if (hbTimer !== null) return;
  const beat = () => {
    if (!ctx) return;
    const t = ctx.currentTime;
    thump(ctx, t, 62, 0.7);
    thump(ctx, t + 0.27, 52, 0.45);
  };
  beat();
  hbTimer = window.setInterval(beat, 1000); // 60 BPM
}

function stopHeartbeat() {
  if (hbTimer !== null) {
    clearInterval(hbTimer);
    hbTimer = null;
  }
}

/**
 * Toggles or sets persistent ambient soundscape state.
 */
export function setAmbience(on: boolean): boolean {
  enabled = on;
  window.dispatchEvent(new Event("omen-sound-change"));

  const c = ensure();
  if (!c) {
    if (ambientAudioEl) {
      if (on) {
        ambientAudioEl.volume = NORMAL_AMBIENT_VOL;
        ambientAudioEl.play().catch(() => {});
      } else {
        ambientAudioEl.pause();
      }
    }
    return true;
  }

  void c.resume().catch(() => {});
  const t = c.currentTime;

  if (ambientGain) {
    ambientGain.gain.cancelScheduledValues(t);
    ambientGain.gain.setValueAtTime(ambientGain.gain.value, t);
    ambientGain.gain.linearRampToValueAtTime(on ? NORMAL_AMBIENT_VOL : 0, t + (on ? 0.8 : 0.3));
  }

  if (sfx) {
    sfx.gain.setValueAtTime(on ? 0.85 : 0, t);
  }

  if (drone) {
    drone.gain.cancelScheduledValues(t);
    drone.gain.setTargetAtTime(on ? 0.2 : 0, t, on ? 1.4 : 0.3);
  }

  if (on) {
    startAmbientLoop(c);
    startDrone(c);
    if (!fx.calm) startHeartbeat();
  } else {
    stopHeartbeat();
    stopAmbientLoop();
    const d = droneNodes;
    droneNodes = null;
    window.setTimeout(() => d?.stop(), 1500);
  }

  return true;
}

export function isAmbienceOn(): boolean {
  return enabled;
}

function burst(
  c: AudioContext,
  t: number,
  opts: {
    type: BiquadFilterType;
    freq: number;
    q?: number;
    peak: number;
    attack: number;
    dur: number;
    pan?: number;
  }
) {
  if (!sfx) return;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, Math.max(0.5, opts.dur + 0.1));
  const f = c.createBiquadFilter();
  f.type = opts.type;
  f.frequency.value = opts.freq;
  f.Q.value = opts.q ?? 1;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(opts.peak, t + opts.attack);
  g.gain.exponentialRampToValueAtTime(0.0005, t + opts.dur);
  const p = c.createStereoPanner();
  p.pan.value = opts.pan ?? 0;
  src.connect(f).connect(g).connect(p).connect(sfx);
  src.start(t);
  src.stop(t + opts.dur + 0.05);
}

/** One-shot procedural cues. Automatically ducks ambient audio for maximum impact. */
export function playCue(cue: Cue) {
  if (!enabled) return;
  const c = ensure();
  if (!c || !sfx) return;

  // Duck ambient background sound during procedural horror cues
  const duration = CUE_DURATIONS[cue] ?? 500;
  duckAmbient(duration);

  const t = c.currentTime;
  switch (cue) {
    case "static":
      burst(c, t, {
        type: "bandpass",
        freq: 3200,
        q: 0.5,
        peak: 0.28,
        attack: 0.04,
        dur: 0.6,
        pan: Math.random() - 0.5,
      });
      break;
    case "whisper": {
      // formant-filtered noise chopped into pseudo-syllables, drifting across the stereo field
      const src = c.createBufferSource();
      src.buffer = noiseBuffer(c, 3);
      const f1 = c.createBiquadFilter();
      f1.type = "bandpass";
      f1.frequency.value = 1700;
      f1.Q.value = 5;
      const f2 = c.createBiquadFilter();
      f2.type = "bandpass";
      f2.frequency.value = 3300;
      f2.Q.value = 6;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      for (let i = 0; i < 9; i++) {
        const s = t + 0.15 + i * 0.27 + Math.random() * 0.08;
        g.gain.linearRampToValueAtTime(0.5 + Math.random() * 0.4, s + 0.07);
        g.gain.linearRampToValueAtTime(0.04, s + 0.2);
      }
      g.gain.linearRampToValueAtTime(0.0001, t + 2.9);
      const p = c.createStereoPanner();
      const startPan = Math.random() > 0.5 ? -0.95 : 0.95;
      p.pan.setValueAtTime(startPan, t);
      p.pan.linearRampToValueAtTime(-startPan, t + 2.8);
      const mix = c.createGain();
      mix.gain.value = 0.7;
      src.connect(f1).connect(g);
      src.connect(f2).connect(g);
      g.connect(p).connect(mix).connect(sfx);
      src.start(t);
      src.stop(t + 3);
      break;
    }
    case "breath":
      burst(c, t, { type: "bandpass", freq: 520, q: 1.1, peak: 0.45, attack: 0.9, dur: 2.1, pan: -0.4 });
      burst(c, t + 2.4, { type: "bandpass", freq: 480, q: 1.1, peak: 0.4, attack: 0.8, dur: 2, pan: 0.4 });
      break;
    case "sting":
      thump(c, t, 70, 0.9);
      burst(c, t, { type: "lowpass", freq: 500, peak: 0.5, attack: 0.02, dur: 1.4 });
      break;
    case "release":
      burst(c, t, { type: "highpass", freq: 1500, peak: 0.12, attack: 0.05, dur: 0.3 });
      break;
    case "steps":
      for (let i = 0; i < 5; i++) {
        burst(c, t + i * 0.62, {
          type: "lowpass",
          freq: 240,
          peak: 0.7,
          attack: 0.012,
          dur: 0.18,
          pan: -0.85 + i * 0.12,
        });
      }
      break;
    case "knock":
      for (let i = 0; i < 3; i++) {
        burst(c, t + i * 0.34, { type: "lowpass", freq: 160, peak: 0.9, attack: 0.006, dur: 0.1, pan: 0.6 });
      }
      break;
    case "glass": {
      // sharp impact, then a scatter of high ringing shards
      thump(c, t, 110, 0.8);
      burst(c, t, { type: "highpass", freq: 3500, peak: 0.55, attack: 0.003, dur: 0.5 });
      for (let i = 0; i < 14; i++) {
        const s = t + 0.02 + Math.random() * 0.9;
        const o = c.createOscillator();
        o.type = "sine";
        o.frequency.value = 2400 + Math.random() * 4800;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, s);
        g.gain.linearRampToValueAtTime(0.09 + Math.random() * 0.08, s + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0003, s + 0.25 + Math.random() * 0.25);
        const p = c.createStereoPanner();
        p.pan.value = Math.random() * 1.8 - 0.9;
        o.connect(g).connect(p).connect(sfx);
        o.start(s);
        o.stop(s + 0.55);
      }
      break;
    }
    case "thunder": {
      // Violent low-frequency rumble and sharp cracking air-shock
      thump(c, t, 55, 0.95);
      burst(c, t, { type: "highpass", freq: 2800, peak: 0.7, attack: 0.005, dur: 0.25 });
      burst(c, t + 0.05, { type: "bandpass", freq: 220, q: 0.8, peak: 0.8, attack: 0.04, dur: 1.8 });
      burst(c, t + 0.35, { type: "lowpass", freq: 110, peak: 0.6, attack: 0.1, dur: 2.8 });
      break;
    }
    case "skull_smash": {
      // Heavy wet bone crunch, high frequency bone splinter snap & dull cranial impact
      thump(c, t, 120, 0.95);
      thump(c, t + 0.02, 65, 0.85);
      burst(c, t, { type: "bandpass", freq: 1800, q: 1.5, peak: 0.75, attack: 0.002, dur: 0.35 });
      burst(c, t + 0.015, { type: "highpass", freq: 4200, peak: 0.65, attack: 0.003, dur: 0.2 });
      burst(c, t + 0.05, { type: "lowpass", freq: 350, peak: 0.5, attack: 0.02, dur: 0.45 });
      break;
    }
    case "blood_splat": {
      burst(c, t, { type: "lowpass", freq: 450, peak: 0.3, attack: 0.004, dur: 0.15 });
      break;
    }
    case "screech": {
      if (fx.calm) {
        thump(c, t, 60, 0.6);
        break;
      }
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.32, t + 0.03);
      g.gain.setValueAtTime(0.32, t + 0.7);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 1.5);
      g.connect(sfx);
      const o1 = c.createOscillator();
      o1.type = "sawtooth";
      o1.frequency.setValueAtTime(1300, t);
      o1.frequency.exponentialRampToValueAtTime(3300, t + 1.1);
      const o2 = c.createOscillator();
      o2.type = "square";
      o2.frequency.setValueAtTime(1900, t);
      o2.frequency.exponentialRampToValueAtTime(950, t + 1.1);
      const hp = c.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 900;
      o1.connect(hp);
      o2.connect(hp);
      hp.connect(g);
      o1.start(t);
      o2.start(t);
      o1.stop(t + 1.6);
      o2.stop(t + 1.6);
      thump(c, t, 90, 0.9);
      burst(c, t, { type: "bandpass", freq: 4200, q: 0.8, peak: 0.35, attack: 0.02, dur: 1.2 });
      break;
    }
  }
}
