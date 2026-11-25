/**
 * Landing-page ambience and horror stings, fully synthesised with Web Audio
 * (no audio assets). Created lazily after a user gesture. All sound routes
 * through a compressor so peaks stay bounded.
 */
import { fx } from "./fx";

let ctx: AudioContext | null = null;
let drone: GainNode | null = null;
let sfx: GainNode | null = null;
let uiGain: GainNode | null = null;
let droneNodes: { stop: () => void } | null = null;
let hbTimer: number | null = null;
let enabled = false;

export type SoundEffect =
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
  | "drip";

const SOUND_ASSETS: Record<SoundEffect, { primary: string; fallback: string }> = {
  click: {
    primary: "/sounds/mouse-click.wav",
    fallback: "/sounds/mouse click.mp3",
  },
  blood: {
    primary: "/sounds/blood-splatter.wav",
    fallback: "/sounds/blood splater.mp3",
  },
  metal: {
    primary: "/sounds/metal-clink.wav",
    fallback: "/sounds/metal clink.mp3",
  },
  glitch: {
    primary: "/sounds/glitch-hover.wav",
    fallback: "/sounds/Gltiching video title hover.mp3",
  },
  chair: {
    primary: "/sounds/arjun-chair.wav",
    fallback: "/sounds/arjun rocking chair.mp3",
  },
  surge: {
    primary: "/sounds/voltage-surge.wav",
    fallback: "/sounds/high voltage surge.mp3",
  },
  possession: {
    primary: "/sounds/full-possession.wav",
    fallback: "/sounds/full possession.mp3",
  },
  sonar: {
    primary: "/sounds/sonar-ping.mp3",
    fallback: "/sounds/sonar ping.mp3",
  },
  charge: {
    primary: "/sounds/high-pitch-charge.mp3",
    fallback: "/sounds/high pitch charge.mp3",
  },
  emf: {
    primary: "/sounds/emf-anomaly-spike.mp3",
    fallback: "/sounds/emf anomoly spike.mp3",
  },
  mechanical: {
    primary: "/sounds/mechanical.mp3",
    fallback: "/sounds/mechanical.mp3",
  },
  clock: {
    primary: "/sounds/clock-ticking.mp3",
    fallback: "/sounds/clock ticking.mp3",
  },
  whisper: {
    primary: "/sounds/demonic-whisper.mp3",
    fallback: "/sounds/demonic whisper.mp3",
  },
  parchment: {
    primary: "/sounds/crisp-parchment-slide.mp3",
    fallback: "/sounds/crisp dry parchment slide.mp3",
  },
  bone: {
    primary: "/sounds/soft-bone-tap.mp3",
    fallback: "/sounds/soft bone tap.mp3",
  },
  latch: {
    primary: "/sounds/casket-latch.mp3",
    fallback: "/sounds/casket latch.mp3",
  },
  drip: {
    primary: "/sounds/pipe-drip.mp3",
    fallback: "/sounds/pipe drip.mp3",
  },
};

const rawArrayBuffers = new Map<SoundEffect, ArrayBuffer>();
const decodedBuffers = new Map<SoundEffect, AudioBuffer>();
const audioElementsPool = new Map<SoundEffect, HTMLAudioElement[]>();
let preloadingStarted = false;

export function preloadSoundAssets() {
  if (preloadingStarted || typeof window === "undefined") return;
  preloadingStarted = true;

  (Object.keys(SOUND_ASSETS) as SoundEffect[]).forEach((key) => {
    const asset = SOUND_ASSETS[key];

    // Pre-create HTMLAudioElement fallback pool
    const pool: HTMLAudioElement[] = [];
    for (let i = 0; i < 3; i++) {
      const audio = new Audio(asset.primary);
      audio.preload = "auto";
      pool.push(audio);
    }
    audioElementsPool.set(key, pool);

    // Fetch array buffer for Web Audio decoding
    fetch(asset.primary)
      .then((res) => {
        if (!res.ok) return fetch(asset.fallback).then((r) => r.arrayBuffer());
        return res.arrayBuffer();
      })
      .then((buf) => {
        rawArrayBuffers.set(key, buf);
        if (ctx) {
          decodeAsset(key, buf, ctx);
        }
      })
      .catch(() => {});
  });
}

function decodeAsset(key: SoundEffect, buf: ArrayBuffer, c: AudioContext) {
  try {
    c.decodeAudioData(
      buf.slice(0),
      (decoded) => decodedBuffers.set(key, decoded),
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

function ensure(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try { ctx = new Ctor(); } catch { return null; }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 8;
    comp.connect(ctx.destination);
    drone = ctx.createGain();
    drone.gain.value = 0;
    drone.connect(comp);
    sfx = ctx.createGain();
    sfx.gain.value = 0.85;
    sfx.connect(comp);
    uiGain = ctx.createGain();
    uiGain.gain.value = 0.95;
    uiGain.connect(comp);

    decodeAllPendingAssets(ctx);
  }
  return ctx;
}

/**
 * Plays a discrete zero-latency UI sound effect (Web Audio API buffer-backed).
 */
export function playSound(sound: SoundEffect, volume = 0.85): void {
  const c = ensure();
  if (c && c.state === "suspended") {
    void c.resume();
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

let globalSoundsInitialized = false;

/**
 * Initializes global click sounds across all interactive elements on the website.
 * Captures pointerdown for instant zero-latency feedback without waiting for mouseup/click.
 */
export function initGlobalSoundEffects(): () => void {
  if (typeof window === "undefined" || globalSoundsInitialized) return () => {};
  globalSoundsInitialized = true;

  preloadSoundAssets();

  let lastClickTime = 0;

  const triggerSound = (target: HTMLElement | null) => {
    if (!target) return;
    const interactive = target.closest<HTMLElement>(
      'button, a, [role="button"], input[type="submit"], input[type="button"], summary, [data-sound], [data-interactive]'
    );
    if (!interactive) return;

    const now = performance.now();
    if (now - lastClickTime < 35) return;
    lastClickTime = now;

    // Wake Web Audio context
    const c = ensure();
    if (c && c.state === "suspended") {
      void c.resume();
    }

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

  window.addEventListener("pointerdown", handlePointerDown, { capture: true, passive: true });
  window.addEventListener("keydown", handleKeyDown, { capture: true, passive: true });

  return () => {
    globalSoundsInitialized = false;
    window.removeEventListener("pointerdown", handlePointerDown, { capture: true });
    window.removeEventListener("keydown", handleKeyDown, { capture: true });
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
  out.gain.value = 0.6;
  out.connect(drone);
  const oscs = [41.2, 41.6, 61.7, 98.4].map((f, i) => {
    const o = c.createOscillator();
    o.type = i < 2 ? "sawtooth" : "sine";
    o.frequency.value = f;
    const g = c.createGain();
    g.gain.value = i < 2 ? 0.05 : 0.035;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 180;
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
        try { o.stop(); } catch { /* already stopped */ }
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

export function setAmbience(on: boolean): boolean {
  if (!on && !ctx) return true;
  const c = ensure();
  if (!c || !drone) return false;
  enabled = on;
  if (sfx) sfx.gain.setValueAtTime(on ? 0.85 : 0, c.currentTime);
  window.dispatchEvent(new Event("omen-sound-change"));
  void c.resume().catch(() => {});
  const t = c.currentTime;
  drone.gain.cancelScheduledValues(t);
  drone.gain.setTargetAtTime(on ? 0.3 : 0, t, on ? 1.4 : 0.3);
  if (on) {
    startDrone(c);
    if (!fx.calm) startHeartbeat();
  } else {
    stopHeartbeat();
    const d = droneNodes;
    droneNodes = null;
    window.setTimeout(() => d?.stop(), 1500);
  }
  return true;
}

export function isAmbienceOn() {
  return enabled;
}

export type Cue = "static" | "whisper" | "breath" | "sting" | "release" | "screech" | "steps" | "knock" | "glass" | "thunder" | "skull_smash" | "blood_splat";

function burst(c: AudioContext, t: number, opts: { type: BiquadFilterType; freq: number; q?: number; peak: number; attack: number; dur: number; pan?: number }) {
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

/** One-shot cues. Only play if the visitor enabled sound. */
export function playCue(cue: Cue) {
  if (!enabled) return;
  const c = ensure();
  if (!c || !sfx) return;
  const t = c.currentTime;
  switch (cue) {
    case "static":
      burst(c, t, { type: "bandpass", freq: 3200, q: 0.5, peak: 0.28, attack: 0.04, dur: 0.6, pan: Math.random() - 0.5 });
      break;
    case "whisper": {
      // formant-filtered noise chopped into pseudo-syllables, drifting across the stereo field
      const src = c.createBufferSource();
      src.buffer = noiseBuffer(c, 3);
      const f1 = c.createBiquadFilter(); f1.type = "bandpass"; f1.frequency.value = 1700; f1.Q.value = 5;
      const f2 = c.createBiquadFilter(); f2.type = "bandpass"; f2.frequency.value = 3300; f2.Q.value = 6;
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
      const mix = c.createGain(); mix.gain.value = 0.7;
      src.connect(f1).connect(g); src.connect(f2).connect(g);
      g.connect(p).connect(mix).connect(sfx);
      src.start(t); src.stop(t + 3);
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
        burst(c, t + i * 0.62, { type: "lowpass", freq: 240, peak: 0.7, attack: 0.012, dur: 0.18, pan: -0.85 + i * 0.12 });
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
      const o1 = c.createOscillator(); o1.type = "sawtooth";
      o1.frequency.setValueAtTime(1300, t); o1.frequency.exponentialRampToValueAtTime(3300, t + 1.1);
      const o2 = c.createOscillator(); o2.type = "square";
      o2.frequency.setValueAtTime(1900, t); o2.frequency.exponentialRampToValueAtTime(950, t + 1.1);
      const hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 900;
      o1.connect(hp); o2.connect(hp); hp.connect(g);
      o1.start(t); o2.start(t); o1.stop(t + 1.6); o2.stop(t + 1.6);
      thump(c, t, 90, 0.9);
      burst(c, t, { type: "bandpass", freq: 4200, q: 0.8, peak: 0.35, attack: 0.02, dur: 1.2 });
      break;
    }
  }
}
