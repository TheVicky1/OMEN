import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { Activity, Radio, RotateCcw, ScanLine, ShieldAlert } from "lucide-react";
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

    const syllables = [0.12, 0.45, 0.78, 1.15, 1.62, 1.95, 2.3];
    syllables.forEach((st) => {
      gain.gain.linearRampToValueAtTime(0.38, t + st);
      gain.gain.exponentialRampToValueAtTime(0.02, t + st + 0.22);
    });
    gain.gain.linearRampToValueAtTime(0.0001, t + 2.75);

    const pan = c.createStereoPanner();
    pan.pan.setValueAtTime(-0.65, t);
    pan.pan.linearRampToValueAtTime(0.35, t + 2.6);

    src.connect(f1).connect(gain);
    src.connect(f2).connect(gain);
    gain.connect(pan).connect(c.destination);

    src.start(t);
    src.stop(t + 2.8);
  }

  playEntityVoice() {
    if (!isAmbienceOn() || fx.calm) return;
    const c = this.getContext();
    if (!c) return;
    const t = c.currentTime;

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
    gain.gain.linearRampToValueAtTime(0.42, t + 0.2);
    gain.gain.linearRampToValueAtTime(0.35, t + 1.4);
    gain.gain.linearRampToValueAtTime(0.0001, t + 2.5);

    osc.connect(filter).connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + 2.6);
  }

  playCloseWhisper() {
    if (!isAmbienceOn() || fx.calm) return;
    const c = this.getContext();
    if (!c) return;
    const t = c.currentTime;

    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(95, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 1.8);

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.45, t);
    gain.gain.linearRampToValueAtTime(0.001, t + 1.9);

    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + 2.0);
  }
}

const audio = new ScannerAudioEngine();

// ── Photorealistic Surveillance Camera Viewport ───────────────────────────────

function SurveillanceMonitor({ phase }: { phase: Phase }) {
  return (
    <div className="relative w-full h-full min-h-[380px] lg:min-h-[460px] flex-1 overflow-hidden rounded-2xl border border-white/10 bg-black/40 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.95)] backdrop-blur-xl">
      {/* Background CCTV Corridor Footage */}
      <img
        src="/backgrounds/omen-bg-scanner.jpg"
        alt="Surveillance Feed"
        className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${
          phase === "anomaly-2"
            ? "brightness-75 contrast-130 saturate-50"
            : phase === "final-event"
            ? "brightness-40 contrast-160 saturate-0"
            : "brightness-90 contrast-110"
        }`}
      />

      {/* ── Progressive Entity Manifestation ── */}
      {/* Phase 3: Distant shadowy silhouette in doorway */}
      <AnimatePresence>
        {phase === "anomaly-1" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 0.85, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="pointer-events-none absolute left-[49%] top-[34%] h-[75px] w-[30px] -translate-x-1/2 z-10"
          >
            <svg viewBox="0 0 60 140" className="h-full w-full filter drop-shadow-[0_0_12px_rgba(0,0,0,0.95)]">
              <circle cx="30" cy="20" r="10" fill="#000" />
              <path d="M 14 140 C 16 65, 20 48, 30 48 C 40 48, 44 65, 46 140 Z" fill="#000" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase 4: Mid-distance apparition with glowing red pupils */}
      <AnimatePresence>
        {phase === "anomaly-2" && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 0.95, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="pointer-events-none absolute left-[46%] top-[22%] h-[160px] w-[65px] -translate-x-1/2 z-10"
          >
            <svg viewBox="0 0 60 140" className="h-full w-full filter drop-shadow-[0_0_20px_rgba(181,43,60,0.85)]">
              <circle cx="30" cy="22" r="11" fill="#000" />
              <path d="M 10 140 C 14 60, 18 46, 30 46 C 42 46, 46 60, 50 140 Z" fill="#000" />
              <circle cx="27" cy="22" r="1.5" fill="#ff122f" className="animate-pulse" />
              <circle cx="33" cy="22" r="1.5" fill="#ff122f" className="animate-pulse" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase 5: Full OMEN confrontation at lens boundary */}
      <AnimatePresence>
        {phase === "final-event" && (
          <motion.div
            initial={{ opacity: 0, scale: 1.15 }}
            animate={{ opacity: 0.96, scale: 1.02 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden bg-black/40"
          >
            <img
              src="/simulator/omen-entity.jpg"
              alt="Entity at lens"
              className="h-full w-full object-cover brightness-105 contrast-140 filter drop-shadow-[0_0_40px_rgba(255,18,47,0.9)]"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="absolute left-[45.2%] top-[40.5%] h-2.5 w-2.5 rounded-full bg-[#ff122f] shadow-[0_0_15px_#ff122f] animate-ping" />
              <span className="absolute right-[45.2%] top-[40.5%] h-2.5 w-2.5 rounded-full bg-[#ff122f] shadow-[0_0_15px_#ff122f] animate-ping" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Moving CCTV Scanline */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#ff122f]/70 to-transparent shadow-[0_0_12px_#ff122f]"
        animate={{ top: ["0%", "100%"] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "linear" }}
      />

      {/* CRT Scanlines & Static Noise */}
      <div className="static-noise pointer-events-none absolute inset-0 opacity-[0.14]" />
      <div className="scanlines pointer-events-none absolute inset-0 opacity-40" />

      {/* Camera HUD Header */}
      <div className="absolute left-3 top-3 right-3 flex items-center justify-between text-[11px] font-ibm z-30">
        <div className="flex items-center gap-2 rounded-full bg-black/70 px-2.5 py-1 backdrop-blur border border-white/10">
          <span className="h-2 w-2 rounded-full bg-[#ff122f] animate-pulse" />
          <span className="text-bone tracking-wide">CAM 04 // NORTH SUB-BASEMENT</span>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-black/70 px-2.5 py-1 text-bone-dim backdrop-blur border border-white/10 font-semibold">
          <Radio size={12} className="text-blood-glow animate-pulse" />
          <span>LIVE FEED</span>
        </div>
      </div>

      {/* Camera HUD Footer */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between font-ibm text-[10px] text-bone-mute z-30">
        <span className="rounded bg-black/75 px-2 py-0.5 border border-white/10 backdrop-blur">
          SIGNAL: OPUS 48kHz
        </span>
        <span className="rounded bg-black/75 px-2 py-0.5 border border-white/10 backdrop-blur">
          OPTICAL: ISO 12800 // 60 FPS
        </span>
      </div>
    </div>
  );
}

// ── Main Section Component ────────────────────────────────────────────────────

export function Scanner() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
      audio.stopAmbience();
    };
  }, []);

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

  const startScan = () => {
    clearTimers();
    setLogs([]);
    setPhase("initializing");
    audio.startAmbience();
    playCue("static");

    addLog("INITIALIZING PARANORMAL FREQUENCY CALIBRATION...");

    timers.current.push(
      window.setTimeout(() => {
        addLog("LOCKING SURVEILLANCE SENSOR AT 28.4 Hz...");
      }, 700)
    );

    timers.current.push(
      window.setTimeout(() => {
        addLog("SURVEILLANCE OPTICS CALIBRATED. ACTIVE SCANNING...");
        setPhase("scanning");
      }, 1800)
    );

    timers.current.push(
      window.setTimeout(() => {
        addLog("BACKGROUND THERMAL ANOMALY IN SECTOR 4.", true);
      }, 3600)
    );

    timers.current.push(
      window.setTimeout(() => {
        setPhase("anomaly-1");
        audio.playDistantWhisper();
        addLog("WARNING: UNREGISTERED SHADOW REGISTERED.", false, true);
        addLog("MOTIONLESS FIGURE DETECTED IN DOORWAY.");
      }, 5800)
    );

    timers.current.push(
      window.setTimeout(() => {
        setPhase("anomaly-2");
        audio.playEntityVoice();
        addLog("ALERT: SUBJECT CHANGED POSITION INSTANTLY.", true, true);
        addLog("SUBJECT IS MOVING DIRECTLY TOWARD OPTICS.", true);
      }, 8600)
    );

    timers.current.push(
      window.setTimeout(() => {
        setPhase("final-event");
        audio.playCloseWhisper();
        addLog("CRITICAL: BREACH AT LENS PERIMETER.", true, true);
      }, 11600)
    );

    timers.current.push(
      window.setTimeout(() => {
        setPhase("complete");
        audio.stopAmbience();
        addLog("SCAN TERMINATED. ENTITY MANIFESTATION RECORDED.", true);
        addLog("WARNING: IT KNOWS YOU ARE WATCHING.", true, true);
      }, 13800)
    );
  };

  const resetScan = () => {
    clearTimers();
    audio.stopAmbience();
    setPhase("idle");
    setLogs([]);
  };

  return (
    <section id="scanner" className="relative scroll-mt-24 py-16 md:py-24 overflow-hidden">
      <div className="container-x relative z-10">
        {/* ── Section Header ── */}
        <div className="mb-10 text-center select-none flex flex-col items-center justify-center mx-auto">
          <div className="mb-3 inline-flex items-center justify-center gap-3 mx-auto">
            <span className="h-px w-9 bg-gradient-to-r from-transparent to-[#8F1D2C]" />
            <span className="font-ibm text-[11px] uppercase tracking-[0.25em] text-blood-glow font-bold">
              PARANORMAL CALIBRATION
            </span>
            <span className="h-px w-9 bg-gradient-to-l from-transparent to-[#8F1D2C]" />
          </div>

          <h2 className="text-center font-cormorant text-4xl sm:text-5xl md:text-6xl font-normal leading-[1.05] tracking-tight text-[#E8DFD4]">
            SCAN YOUR STREAM FOR{" "}
            <span className="font-horror-display text-[#B52B3C] text-5xl sm:text-6xl md:text-7xl block sm:inline drop-shadow-[0_4px_28px_rgba(181,43,60,0.55)]">
              ANOMALIES.
            </span>
          </h2>
        </div>

        {/* ── Perfectly Sized & Aligned 2-Column Grid (Identical Height & Glass Finish) ── */}
        <div className="mx-auto grid max-w-5xl grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Column: Surveillance Feed (7 cols on lg, stretches to full row height) */}
          <div className="lg:col-span-7 min-w-0 w-full h-full flex flex-col">
            <SurveillanceMonitor phase={phase} />
          </div>

          {/* Right Column: Glassy Translucent Diagnostic Console (5 cols on lg, identical height) */}
          <div className="lg:col-span-5 min-w-0 w-full h-full min-h-[380px] lg:min-h-[460px] flex flex-col justify-between rounded-2xl border border-white/15 bg-black/45 p-5 sm:p-6 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.95),0_0_30px_rgba(181,43,60,0.12)] backdrop-blur-2xl">
            <div>
              {/* Console Header */}
              <div className="mb-4 flex items-center justify-between border-b border-white/[0.08] pb-3">
                <span className="font-ibm text-xs font-bold uppercase tracking-[0.20em] text-blood-glow flex items-center gap-2">
                  <Activity size={14} className="animate-pulse" />
                  DIAGNOSTIC LOG
                </span>
                <span className={`font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded border ${
                  phase === "final-event"
                    ? "border-[#ff122f] text-[#ff122f] bg-[#ff122f]/10 animate-ping"
                    : phase !== "idle" && phase !== "complete"
                    ? "border-amber-500/50 text-amber-400 bg-amber-500/10"
                    : "border-white/10 text-bone-mute bg-white/[0.03]"
                }`}>
                  PHASE: {phase.toUpperCase()}
                </span>
              </div>

              {/* Real-time Frequency Spectrum Bars */}
              <div className="mb-4 flex items-center gap-1.5 h-6 bg-black/40 px-3 py-1 rounded-lg border border-white/[0.06]">
                <span className="font-mono text-[9px] uppercase tracking-wider text-bone-mute mr-2">
                  28.4 Hz
                </span>
                {Array.from({ length: 18 }).map((_, i) => {
                  const isScanning = phase !== "idle" && phase !== "complete";
                  const h = isScanning
                    ? Math.sin((i + Date.now() * 0.003) * 0.8) * 10 + 12
                    : 4;
                  return (
                    <motion.span
                      key={i}
                      className={`w-1 rounded-full transition-all duration-200 ${
                        phase === "final-event"
                          ? "bg-blood-glow shadow-[0_0_6px_#ff122f]"
                          : isScanning
                          ? "bg-amber-400/80"
                          : "bg-white/15"
                      }`}
                      style={{ height: `${Math.max(3, h)}px` }}
                    />
                  );
                })}
              </div>

              {/* Log Stream Container */}
              <div
                className="min-h-[190px] max-h-[230px] space-y-2 overflow-y-auto pr-1 font-mono text-[11px] leading-relaxed"
                aria-live="polite"
              >
                {logs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center text-bone-mute/60">
                    <ShieldAlert size={28} className="mb-2 opacity-40 text-bone-mute" />
                    <p className="text-xs italic">Terminal idle. Awaiting user scan calibration…</p>
                  </div>
                ) : (
                  logs.map((entry) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex items-start gap-2 ${
                        entry.crit
                          ? "text-blood-glow font-bold drop-shadow-[0_0_8px_rgba(255,18,47,0.5)]"
                          : entry.warn
                          ? "text-amber-400 font-medium"
                          : "text-bone-dim"
                      }`}
                    >
                      <span className="text-bone-mute/50 select-none">[{entry.time}]</span>
                      <span>› {entry.text}</span>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Scan Action Trigger Button */}
            <div className="mt-5 border-t border-white/[0.08] pt-4">
              {phase === "idle" && (
                <button
                  type="button"
                  onClick={startScan}
                  className="flex w-full items-center justify-center gap-2.5 rounded-full bg-bone px-6 py-3 font-omen text-xs font-bold uppercase tracking-[0.16em] text-void transition hover:bg-white hover:shadow-[0_0_24px_rgba(255,255,255,0.4)] active:scale-95"
                >
                  <ScanLine size={15} />
                  <span>Scan for anomalies</span>
                </button>
              )}

              {phase !== "idle" && phase !== "complete" && (
                <button
                  type="button"
                  disabled
                  className="flex w-full items-center justify-center gap-2.5 rounded-full border border-blood-glow/40 bg-blood/20 px-6 py-3 font-omen text-xs font-bold uppercase tracking-[0.16em] text-bone-dim opacity-90 cursor-wait shadow-[0_0_20px_rgba(211,18,47,0.35)]"
                >
                  <span className="h-2 w-2 rounded-full bg-blood-glow animate-ping" />
                  <span>Scanning stream…</span>
                </button>
              )}

              {phase === "complete" && (
                <button
                  type="button"
                  onClick={resetScan}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-6 py-3 font-omen text-xs font-semibold uppercase tracking-[0.16em] text-bone transition hover:border-blood-glow/60 hover:bg-blood/20 hover:text-white active:scale-95"
                >
                  <RotateCcw size={14} />
                  <span>Run new scan</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
