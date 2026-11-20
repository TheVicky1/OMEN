import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, ScanLine } from "lucide-react";
import { isAmbienceOn, playCue } from "../hooks/audio";
import { fx } from "../hooks/fx";

type Phase = "idle" | "initializing" | "scanning" | "anomaly-1" | "anomaly-2" | "final-event" | "complete";

interface LogEntry {
  id: string;
  time: string;
  text: string;
  warn?: boolean;
  crit?: boolean;
}

// ── Web Audio Horror Voice & Ambience Synthesizer ─────────────────────────────

class ScannerAudioEngine {
  private ctx: AudioContext | null = null;
  private droneGain: GainNode | null = null;
  private droneOscs: OscillatorNode[] = [];

  private getContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) {
        this.ctx = new Ctor();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  // Continuous subtle surveillance room drone & electrical hum
  startAmbience() {
    if (!isAmbienceOn() || fx.calm) return;
    const c = this.getContext();
    if (!c) return;

    this.stopAmbience();

    const master = c.createGain();
    master.gain.setValueAtTime(0.001, c.currentTime);
    master.gain.linearRampToValueAtTime(0.18, c.currentTime + 1.2);
    master.connect(c.destination);
    this.droneGain = master;

    // 58Hz electrical hum + 84Hz corridor drone
    [58, 84, 116].forEach((freq, idx) => {
      const osc = c.createOscillator();
      osc.type = idx === 0 ? "sawtooth" : "sine";
      osc.frequency.setValueAtTime(freq, c.currentTime);

      const filter = c.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(140, c.currentTime);

      const gain = c.createGain();
      gain.gain.value = idx === 0 ? 0.08 : 0.05;

      osc.connect(filter).connect(gain).connect(master);
      osc.start();
      this.droneOscs.push(osc);
    });
  }

  stopAmbience() {
    if (this.droneGain && this.ctx) {
      try {
        this.droneGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.6);
        setTimeout(() => {
          this.droneOscs.forEach((o) => {
            try { o.stop(); o.disconnect(); } catch {}
          });
          this.droneOscs = [];
          this.droneGain?.disconnect();
          this.droneGain = null;
        }, 700);
      } catch {
        this.droneOscs = [];
        this.droneGain = null;
      }
    }
  }

  // Voice 1: The Distant Whisper ("Did you see that? ... Don't look away.")
  playDistantWhisper() {
    if (!isAmbienceOn() || fx.calm) return;
    const c = this.getContext();
    if (!c) return;
    const t = c.currentTime;

    const buffer = c.createBuffer(1, Math.floor(c.sampleRate * 2.8), c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = c.createBufferSource();
    src.buffer = buffer;

    // Dual formant filters simulating distant whispered vocal tract
    const f1 = c.createBiquadFilter();
    f1.type = "bandpass";
    f1.frequency.setValueAtTime(1650, t);
    f1.Q.setValueAtTime(5.5, t);

    const f2 = c.createBiquadFilter();
    f2.type = "bandpass";
    f2.frequency.setValueAtTime(3200, t);
    f2.Q.setValueAtTime(6.0, t);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t);

    // Syllabic envelope: "Did... you... see... that... don't... look... a-way"
    const syllables = [0.12, 0.45, 0.78, 1.15, 1.62, 1.95, 2.3];
    syllables.forEach((st) => {
      gain.gain.linearRampToValueAtTime(0.38, t + st);
      gain.gain.exponentialRampToValueAtTime(0.02, t + st + 0.22);
    });
    gain.gain.linearRampToValueAtTime(0.0001, t + 2.75);

    // Reverberant stereo pan drifting from distance
    const pan = c.createStereoPanner();
    pan.pan.setValueAtTime(-0.65, t);
    pan.pan.linearRampToValueAtTime(0.35, t + 2.6);

    src.connect(f1).connect(gain);
    src.connect(f2).connect(gain);
    gain.connect(pan).connect(c.destination);

    src.start(t);
    src.stop(t + 2.8);
  }

  // Voice 2: The Entity ("You found me ... Why are you looking?")
  playEntityVoice() {
    if (!isAmbienceOn() || fx.calm) return;
    const c = this.getContext();
    if (!c) return;
    const t = c.currentTime;

    // Deep resonant male sub-fundamental
    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(54, t);
    osc.frequency.linearRampToValueAtTime(46, t + 1.2);
    osc.frequency.linearRampToValueAtTime(50, t + 2.4);

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(420, t);
    filter.Q.setValueAtTime(4.2, t);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.48, t + 0.15);
    gain.gain.setValueAtTime(0.42, t + 1.5);
    gain.gain.exponentialRampToValueAtTime(0.0005, t + 2.6);

    const pan = c.createStereoPanner();
    pan.pan.setValueAtTime(0.15, t);

    osc.connect(filter).connect(gain).connect(pan).connect(c.destination);
    osc.start(t);
    osc.stop(t + 2.7);

    // Subtle atmospheric sting accompaniment
    playCue("sting");
  }

  // Voice 4: The Close Whisper ("Behind you.")
  playCloseWhisper() {
    if (!isAmbienceOn() || fx.calm) return;
    const c = this.getContext();
    if (!c) return;
    const t = c.currentTime;

    const buffer = c.createBuffer(1, Math.floor(c.sampleRate * 1.5), c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = c.createBufferSource();
    src.buffer = buffer;

    // Close-mic dry intimate high-frequency bandpass
    const f1 = c.createBiquadFilter();
    f1.type = "bandpass";
    f1.frequency.setValueAtTime(2400, t);
    f1.Q.setValueAtTime(4.5, t);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    // Syllable 1: "Be-"
    gain.gain.linearRampToValueAtTime(0.65, t + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.08, t + 0.28);
    // Syllable 2: "-hind"
    gain.gain.linearRampToValueAtTime(0.85, t + 0.38);
    gain.gain.exponentialRampToValueAtTime(0.09, t + 0.72);
    // Syllable 3: "you."
    gain.gain.linearRampToValueAtTime(0.95, t + 0.85);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.35);

    // Binaural close-pan: sounds directly at right ear
    const pan = c.createStereoPanner();
    pan.pan.setValueAtTime(0.82, t);

    src.connect(f1).connect(gain).connect(pan).connect(c.destination);
    src.start(t);
    src.stop(t + 1.4);

    // Followed by sudden sub-bass visceral drop
    setTimeout(() => {
      playCue("static");
    }, 900);
  }
}

const audio = new ScannerAudioEngine();

// ── Photorealistic Abandoned Corridor Canvas Scene ────────────────────────────

function AbandonedCorridorScene({
  phase,
  flicker,
}: {
  phase: Phase;
  flicker: boolean;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#060508] select-none">
      {/* ── Realistic Institutional Corridor Architecture (Converging Perspective) ── */}
      <svg
        viewBox="0 0 640 360"
        className="absolute inset-0 h-full w-full object-cover"
        preserveAspectRatio="none"
        aria-hidden
      >
        <defs>
          {/* Peeling ceiling texture gradient */}
          <linearGradient id="corridor-ceiling" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0c0b0f" />
            <stop offset="85%" stopColor="#151216" />
            <stop offset="100%" stopColor="#080709" />
          </linearGradient>

          {/* Stained dirty concrete floor with wet reflections */}
          <linearGradient id="corridor-floor" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#070608" />
            <stop offset="65%" stopColor="#141116" />
            <stop offset="100%" stopColor="#050406" />
          </linearGradient>

          {/* Left wall with door recesses */}
          <linearGradient id="corridor-wall-left" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1a1418" />
            <stop offset="70%" stopColor="#0f0c10" />
            <stop offset="100%" stopColor="#060508" />
          </linearGradient>

          {/* Right wall with door recesses */}
          <linearGradient id="corridor-wall-right" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor="#1a1418" />
            <stop offset="70%" stopColor="#0f0c10" />
            <stop offset="100%" stopColor="#060508" />
          </linearGradient>

          {/* Distant flickering doorway light */}
          <radialGradient id="vanishing-light" cx="50%" cy="46%" r="35%">
            <stop offset="0%" stopColor="#6e242d" stopOpacity={flicker ? 0.45 : 0.22} />
            <stop offset="50%" stopColor="#281219" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#080709" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ceiling */}
        <polygon points="0,0 640,0 355,166 285,166" fill="url(#corridor-ceiling)" />
        {/* Overhead fluorescent tube fixtures in perspective */}
        <line x1="320" y1="20" x2="320" y2="155" stroke="#2a2024" strokeWidth="2.5" />
        <rect x="290" y="35" width="60" height="4" fill="#3d3238" opacity="0.6" />
        <rect x="305" y="85" width="30" height="3" fill="#3d3238" opacity="0.5" />
        <rect x="313" y="130" width="14" height="2" fill="#3d3238" opacity="0.4" />

        {/* Floor */}
        <polygon points="0,360 640,360 355,166 285,166" fill="url(#corridor-floor)" />
        {/* Floor reflection lines converging to center */}
        <line x1="180" y1="360" x2="305" y2="166" stroke="#251a20" strokeWidth="1" opacity="0.4" />
        <line x1="460" y1="360" x2="335" y2="166" stroke="#251a20" strokeWidth="1" opacity="0.4" />
        {/* Wet stained puddles */}
        <ellipse cx="320" cy="275" rx="75" ry="12" fill="#0d0a0f" opacity="0.75" />
        <ellipse cx="265" cy="225" rx="42" ry="7" fill="#0b080d" opacity="0.6" />

        {/* Left Wall */}
        <polygon points="0,0 285,166 285,166 0,360" fill="url(#corridor-wall-left)" />
        {/* Left Doors in perspective */}
        <polygon points="40,48 115,92 115,310 40,335" fill="#120e14" stroke="#261c22" strokeWidth="1" />
        <polygon points="150,112 195,138 195,278 150,296" fill="#0e0b10" stroke="#1f161c" strokeWidth="1" />
        <polygon points="220,145 245,158 245,248 220,258" fill="#0a080c" stroke="#181116" strokeWidth="0.8" />

        {/* Right Wall */}
        <polygon points="640,0 355,166 355,166 640,360" fill="url(#corridor-wall-right)" />
        {/* Right Doors in perspective */}
        <polygon points="600,48 525,92 525,310 600,335" fill="#120e14" stroke="#261c22" strokeWidth="1" />
        <polygon points="490,112 445,138 445,278 490,296" fill="#0e0b10" stroke="#1f161c" strokeWidth="1" />
        <polygon points="420,145 395,158 395,248 420,258" fill="#0a080c" stroke="#181116" strokeWidth="0.8" />

        {/* Distant End of Corridor / Open Abyss Doorway */}
        <rect x="285" y="148" width="70" height="38" fill="#000000" />
        <rect x="285" y="148" width="70" height="38" fill="url(#vanishing-light)" />
      </svg>

      {/* ── SUPERNATURAL FIGURE REVEAL (Controlled by progressive phases) ── */}
      {/* Phase 3: Figure motionless in distant doorway (z=far) */}
      <AnimatePresence>
        {phase === "anomaly-1" && (
          <motion.div
            key="fig-distant"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 0.88, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="pointer-events-none absolute left-[48%] top-[39%] h-[58px] w-[26px] -translate-x-1/2"
          >
            <svg viewBox="0 0 60 140" className="h-full w-full">
              <circle cx="30" cy="20" r="10" fill="#000" />
              <path d="M 14 140 C 16 65, 20 48, 30 48 C 40 48, 44 65, 46 140 Z" fill="#000" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase 4: Figure teleported CLOSER (mid-corridor, height ~45%) */}
      <AnimatePresence>
        {phase === "anomaly-2" && (
          <motion.div
            key="fig-mid"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 0.94, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="pointer-events-none absolute left-[45%] top-[24%] h-[155px] w-[62px] -translate-x-1/2"
          >
            <svg viewBox="0 0 60 140" className="h-full w-full filter drop-shadow-[0_0_16px_rgba(181,43,60,0.6)]">
              {/* Menacing head slightly tilted */}
              <circle cx="33" cy="22" r="11" fill="#000" />
              <path d="M 8 140 C 12 60, 18 46, 31 46 C 44 46, 50 60, 52 140 Z" fill="#000" />
              {/* Glowing red entity pupils */}
              <circle cx="29" cy="22" r="1.5" fill="#B52B3C" className="animate-pulse" />
              <circle cx="37" cy="21" r="1.5" fill="#B52B3C" className="animate-pulse" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase 5: Figure looming in FOREGROUND (height ~85%) right before static */}
      <AnimatePresence>
        {phase === "final-event" && (
          <motion.div
            key="fig-close"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 0.98, scale: 1.05 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none absolute left-[38%] top-[4%] h-[340px] w-[140px] -translate-x-1/2 z-20"
          >
            <svg viewBox="0 0 100 200" className="h-full w-full filter drop-shadow-[0_0_35px_rgba(181,43,60,0.9)]">
              <circle cx="50" cy="30" r="17" fill="#000" />
              <path d="M 12 200 C 16 85, 28 65, 50 65 C 72 65, 84 85, 88 200 Z" fill="#000" />
              {/* Terrifying glowing red stare right at user */}
              <circle cx="43" cy="28" r="2.5" fill="#ff122f" />
              <circle cx="57" cy="28" r="2.5" fill="#ff122f" />
              <circle cx="43" cy="28" r="1.1" fill="#fff" />
              <circle cx="57" cy="28" r="1.1" fill="#fff" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Analog CCTV Screen Overlays ── */}
      {/* Moving Horizontal Scanline */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#B52B3C]/80 to-transparent shadow-[0_0_12px_#B52B3C]"
        initial={{ top: "0%" }}
        animate={{ top: ["0%", "100%"] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: "linear" }}
      />

      {/* Static Noise & CRT Lines */}
      <div className="static-noise pointer-events-none absolute inset-0 opacity-[0.16]" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.45) 0px, rgba(0, 0, 0, 0.45) 1px, transparent 1px, transparent 3px)",
        }}
      />

      {/* VHS Tracking Jitter on Anomaly */}
      {(phase === "anomaly-1" || phase === "anomaly-2" || phase === "final-event") && (
        <div className="pointer-events-none absolute inset-0 bg-[#8F1D2C]/15 mix-blend-color-burn" />
      )}

      {/* Severe Static Cut on Final Event */}
      {phase === "final-event" && (
        <div className="pointer-events-none absolute inset-0 bg-white/20 mix-blend-difference static-noise opacity-90" />
      )}
    </div>
  );
}

// ── Main Section 2 Component ──────────────────────────────────────────────────

export function Scanner() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [flicker, setFlicker] = useState(false);
  const [clock, setClock] = useState("21:42:08");
  const timers = useRef<number[]>([]);

  // Real-time digital clock update
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, "0");
      const m = String(now.getMinutes()).padStart(2, "0");
      const s = String(now.getSeconds()).padStart(2, "0");
      setClock(`${h}:${m}:${s}`);
    };
    updateTime();
    const iv = setInterval(updateTime, 1000);
    return () => clearInterval(iv);
  }, []);

  // Ambient flickering light in corridor
  useEffect(() => {
    const iv = setInterval(() => {
      setFlicker((f) => !f);
    }, 1800 + Math.random() * 2400);
    return () => clearInterval(iv);
  }, []);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    audio.stopAmbience();
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const addLog = useCallback((text: string, warn = false, crit = false) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;

    setLogs((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, time: timeStr, text, warn, crit },
    ]);
  }, []);

  // ── Coordinated Paranormal Scan Sequence (14s Arc) ───────────────────────────
  const startScan = () => {
    clearTimers();
    setLogs([]);
    setPhase("initializing");
    audio.startAmbience();
    playCue("static");

    // Phase 1: Initializing (0 - 2s)
    addLog("INITIALIZING PARANORMAL SCAN...");
    timers.current.push(
      window.setTimeout(() => {
        addLog("ESTABLISHING SURVEILLANCE SIGNAL...");
      }, 700)
    );
    timers.current.push(
      window.setTimeout(() => {
        addLog("CAMERA FEED STABLE. OPTICS CALIBRATED.");
        setPhase("scanning");
      }, 1800)
    );

    // Phase 2: Scanning (2 - 5s)
    timers.current.push(
      window.setTimeout(() => {
        addLog("MOTION DETECTED.");
      }, 2900)
    );
    timers.current.push(
      window.setTimeout(() => {
        addLog("ANALYZING BACKGROUND DISTORTION...");
      }, 3800)
    );
    timers.current.push(
      window.setTimeout(() => {
        addLog("UNIDENTIFIED SHADOW DETECTED IN SECTOR 4.", true);
      }, 4800)
    );

    // Phase 3: First Anomaly (5 - 8s) - Distant silhouette appears + Voice 1
    timers.current.push(
      window.setTimeout(() => {
        setPhase("anomaly-1");
        audio.playDistantWhisper();
        addLog("WARNING: UNREGISTERED PRESENCE.", false, true);
        addLog("SUBJECT COUNT: 01. MOVEMENT: NOT DETECTED.");
      }, 5800)
    );

    // Phase 4: Second Anomaly (8 - 11s) - Figure steps closer + Voice 2
    timers.current.push(
      window.setTimeout(() => {
        setPhase("anomaly-2");
        audio.playEntityVoice();
        addLog("POSITION MISMATCH: SUBJECT LOCATION CHANGED.", true, true);
        addLog("CAMERA MOVEMENT: NONE. SUBJECT IS APPROACHING.", true);
      }, 8600)
    );

    // Phase 5: Final Event (11 - 14s) - Close-up confrontation + Voice 4 + Static cut
    timers.current.push(
      window.setTimeout(() => {
        setPhase("final-event");
        audio.playCloseWhisper();
        addLog("CRITICAL: SUBJECT AT LENS BOUNDARY.", true, true);
      }, 11600)
    );

    // Conclude to Complete (Empty corridor with eerie warning)
    timers.current.push(
      window.setTimeout(() => {
        setPhase("complete");
        audio.stopAmbience();
        addLog("SCAN TERMINATED. ANOMALY NOT RESOLVED.", true);
        addLog("WARNING: IT KNOWS YOU ARE WATCHING.", true, true);
      }, 13800)
    );
  };

  const resetScan = () => {
    clearTimers();
    setPhase("idle");
    setLogs([]);
  };

  return (
    <section
      id="scanner"
      className="relative scroll-mt-24 py-16 md:py-20 overflow-hidden bg-[#080709]"
      style={{
        backgroundColor: "#080709",
        backgroundImage: `
          radial-gradient(ellipse 85% 60% at 50% 35%, rgba(40, 18, 25, 0.65) 0%, rgba(8, 7, 9, 0.98) 75%),
          linear-gradient(to bottom, rgba(8, 7, 9, 0.8), transparent 40%, rgba(8, 7, 9, 0.95))
        `,
      }}
    >
      {/* Atmospheric Haze & Fine Noise */}
      <div className="static-noise pointer-events-none absolute inset-0 opacity-[0.04]" />
      <div
        aria-hidden
        className="vignette pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(8, 7, 9, 0.95) 100%)",
        }}
      />

      <div className="container-x relative z-10">
        {/* ── Section Header ── */}
        <div className="mb-9 text-center select-none flex flex-col items-center justify-center mx-auto">
          <div className="mb-3 inline-flex items-center justify-center gap-3 mx-auto">
            <span className="h-px w-9 bg-gradient-to-r from-transparent to-[#8F1D2C]" />
            <span className="font-ibm text-[11px] uppercase tracking-[0.22em] text-[#B6AAA3]">
              PARANORMAL CALIBRATION
            </span>
            <span className="h-px w-9 bg-gradient-to-l from-transparent to-[#8F1D2C]" />
          </div>

          {/* Editorial Three-Line Heading */}
          <div className="flex flex-col items-center justify-center text-center">
            <h2 className="text-center font-cormorant text-[clamp(36px,3.8vw,56px)] font-semibold leading-[0.92] tracking-[0.01em] text-[#E8DFD4]">
              SCAN YOUR STREAM FOR
            </h2>
            <div className="text-center font-horror-display text-[clamp(44px,4.6vw,70px)] font-normal leading-[0.88] tracking-[-0.02em] text-[#B52B3C] drop-shadow-[0_4px_28px_rgba(181,43,60,0.55)]">
              ANOMALIES.
            </div>
          </div>

          <p className="mx-auto mt-4 max-w-[640px] text-center font-dmsans text-[15px] leading-relaxed text-[#B6AAA3]">
            OMEN's forensic calibration monitors anomalous presences across live frequencies.
            <br className="hidden sm:inline" /> Run the diagnostic. You will not enjoy what it finds.
          </p>
        </div>

        {/* ── Surveillance Interface Grid (1.3fr / 1fr) ── */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto grid max-w-5xl gap-5 md:grid-cols-[1.35fr_1fr] items-stretch"
        >
          {/* ── Left Column: Analog CCTV Surveillance Monitor ── */}
          <div className="relative aspect-video overflow-hidden rounded-[16px] border border-[#8F1D2C]/40 bg-black shadow-[0_25px_70px_-15px_rgba(0,0,0,0.95),0_0_35px_-8px_rgba(181,43,60,0.35)]">
            {/* The Corridor Scene */}
            <AbandonedCorridorScene phase={phase} flicker={flicker} />

            {/* Camera Overlay HUD (Timestamp, Cam ID, Reticle) */}
            <div className="pointer-events-none absolute inset-0 p-4 flex flex-col justify-between z-30">
              {/* Top Row: Camera ID & Digital Clock */}
              <div className="flex items-center justify-between font-ibm text-[10.5px] uppercase tracking-wider text-[#E8DFD4]">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#B52B3C] rec-dot shadow-[0_0_8px_#B52B3C]" />
                  <span className="text-[#B6AAA3]">CAM 04 // NORTH CORRIDOR</span>
                </div>
                <div className="flex items-center gap-2 text-[#E8DFD4] font-semibold">
                  <span>[{clock}]</span>
                  <span className="text-[#B52B3C]">[REC •]</span>
                </div>
              </div>

              {/* Center Targeting Reticle (Muted Crimson) */}
              <div className="absolute inset-8 border border-[#8F1D2C]/25 pointer-events-none">
                <i className="absolute -left-px -top-px h-3 w-3 border-l-2 border-t-2 border-[#B52B3C]/70" />
                <i className="absolute -right-px -top-px h-3 w-3 border-r-2 border-t-2 border-[#B52B3C]/70" />
                <i className="absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-[#B52B3C]/70" />
                <i className="absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-[#B52B3C]/70" />
              </div>

              {/* Bottom Row: Stream Metadata */}
              <div className="flex items-center justify-between font-ibm text-[10px] uppercase tracking-widest text-[#B6AAA3]/80">
                <span>SIM FEED // NO SENSORS REQUIRED</span>
                <span>ISO 12800 // 59.94 Hz</span>
              </div>
            </div>
          </div>

          {/* ── Right Column: Diagnostic Scan Log & Action Terminal ── */}
          <div className="flex flex-col justify-between rounded-[16px] border border-[#8F1D2C]/38 bg-[#171116]/95 p-5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)] backdrop-blur-md">
            <div>
              {/* Terminal Header */}
              <div className="mb-3.5 flex items-center justify-between border-b border-white/[0.06] pb-2.5">
                <span className="font-ibm text-[11px] font-bold uppercase tracking-[0.20em] text-[#B52B3C]">
                  DIAGNOSTIC LOG
                </span>
                <span className="font-ibm text-[10px] uppercase tracking-widest text-[#B6AAA3]">
                  PHASE // {phase.toUpperCase()}
                </span>
              </div>

              {/* Staggered Diagnostic Messages Container */}
              <div
                className="min-h-[220px] max-h-[260px] space-y-2 overflow-y-auto pr-1 font-ibm text-[11px] leading-relaxed"
                aria-live="polite"
              >
                {logs.length === 0 ? (
                  <p className="text-[#B6AAA3]/60 italic font-dmsans">
                    Terminal idle. Awaiting user scan calibration…
                  </p>
                ) : (
                  logs.map((entry) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex items-start gap-2 ${
                        entry.crit
                          ? "text-[#B52B3C] font-bold drop-shadow-[0_0_8px_rgba(181,43,60,0.5)]"
                          : entry.warn
                          ? "text-[#E8DFD4] font-semibold"
                          : "text-[#B6AAA3]"
                      }`}
                    >
                      <span className="text-[#B6AAA3]/50 select-none">[{entry.time}]</span>
                      <span>› {entry.text}</span>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* ── Scan Actions: Warm Ivory Button ── */}
            <div className="mt-5 border-t border-white/[0.06] pt-4">
              {phase === "idle" && (
                <button
                  type="button"
                  onClick={startScan}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E8DFD4] px-6 py-3.5 font-dmsans text-xs font-bold uppercase tracking-[0.16em] text-[#080709] shadow-[0_0_24px_rgba(232,223,212,0.3)] transition hover:bg-white hover:shadow-[0_0_32px_rgba(232,223,212,0.55)] active:scale-95"
                >
                  <ScanLine size={15} />
                  <span>Scan for anomalies</span>
                </button>
              )}

              {(phase === "initializing" ||
                phase === "scanning" ||
                phase === "anomaly-1" ||
                phase === "anomaly-2" ||
                phase === "final-event") && (
                <button
                  type="button"
                  disabled
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-[#B52B3C]/50 bg-[#281219]/60 px-6 py-3.5 font-dmsans text-xs font-bold uppercase tracking-[0.16em] text-[#E8DFD4] opacity-80 cursor-wait shadow-[0_0_20px_rgba(181,43,60,0.4)]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#B52B3C] animate-ping" />
                  <span>Scanning stream…</span>
                </button>
              )}

              {phase === "complete" && (
                <button
                  type="button"
                  onClick={resetScan}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-6 py-3.5 font-dmsans text-xs font-bold uppercase tracking-[0.16em] text-[#E8DFD4] transition hover:border-[#B52B3C]/70 hover:bg-[#8F1D2C]/25 hover:text-white active:scale-95"
                >
                  <RotateCcw size={14} />
                  <span>Run new scan</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* ── Strict Fictional Privacy Disclaimer ── */}
        <p className="mt-6 text-center font-ibm text-[11px] text-[#B6AAA3]/70">
          Fiction. The calibration simulator never touches your camera, microphone or screen.
        </p>
      </div>
    </section>
  );
}
