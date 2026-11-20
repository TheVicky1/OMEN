import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  Eye,
  Ghost,
  Hand,
  MessageSquare,
  Mic,
  MonitorUp,
  PhoneOff,
  RotateCcw,
  Siren,
  Skull,
  Video,
  Zap,
} from "lucide-react";
import { playCue } from "../hooks/audio";
import { jumpscaresAllowed } from "../hooks/fx";

type Msg = { id: number; from: string; text: string; omen?: boolean };
type ArjunPhase = "live" | "static" | "chair";

// ── Cinematic Rocking Chair in Abandoned Room ─────────────────────────────────

function RockingChairVisual() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#070609]">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 85%, rgba(90, 80, 70, 0.22), transparent 70%)",
        }}
      />
      <div className="absolute inset-0 grid place-items-end justify-center pb-2">
        <svg viewBox="0 0 80 90" className="rocking h-[76%]" aria-hidden>
          <rect x="22" y="8" width="36" height="42" rx="3" fill="#151210" stroke="#322822" />
          <line x1="29" y1="12" x2="29" y2="46" stroke="#251d18" strokeWidth="1.5" />
          <line x1="40" y1="12" x2="40" y2="46" stroke="#251d18" strokeWidth="1.5" />
          <line x1="51" y1="12" x2="51" y2="46" stroke="#251d18" strokeWidth="1.5" />
          <rect x="18" y="50" width="44" height="9" rx="2" fill="#1c1613" stroke="#322822" />
          <rect x="22" y="59" width="4" height="25" fill="#151210" />
          <rect x="54" y="59" width="4" height="25" fill="#151210" />
          <path
            d="M 12 85 C 38 89, 42 89, 68 85"
            fill="none"
            stroke="#2e241e"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

// ── Participant Video Tile ───────────────────────────────────────────────────

type Kind = "host" | "target" | "arjun";

function Tile({
  kind,
  name,
  glitch,
  shadow,
  dim,
  breach,
  arjun,
  speaking,
}: {
  kind: Kind;
  name: string;
  glitch: boolean;
  shadow: boolean;
  dim: boolean;
  breach: boolean;
  arjun: ArjunPhase;
  speaking?: boolean;
}) {
  const showStatic = breach || (kind === "arjun" && arjun === "static");

  return (
    <div
      className={`relative aspect-video overflow-hidden rounded-[13px] border bg-[#0c0a0f] transition-[border-color,box-shadow] duration-500 ${
        kind === "target"
          ? "border-[#B52B3C]/60 shadow-[inset_0_0_20px_rgba(181,43,60,0.3),0_0_15px_rgba(181,43,60,0.35)]"
          : "border-[#8F1D2C]/45 shadow-[inset_0_0_20px_rgba(0,0,0,0.85),0_0_12px_rgba(143,29,44,0.25)]"
      } ${
        breach ? "!border-[#ff122f] shadow-[0_0_30px_rgba(255,18,47,0.7)]" : ""
      }`}
    >
      <div
        className={`absolute inset-0 transition-[filter,transform] duration-700 ${
          dim ? "brightness-[0.35] saturate-50 contrast-125" : ""
        }`}
      >
        {/* Devon (Host) Tile */}
        {kind === "host" && (
          <div className="relative h-full w-full overflow-hidden bg-[#09080c]">
            <img
              src="/simulator/vicky.jpg"
              alt="Devon (host)"
              className="h-full w-full object-cover brightness-95 contrast-110"
              loading="eager"
            />
            {/* Subtle monitor flicker on host */}
            <div
              className="flicker absolute inset-0 opacity-20 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 100%, rgba(120, 160, 220, 0.4), transparent 70%)",
              }}
            />
          </div>
        )}

        {/* Maya (Target) Tile with Independent Supernatural Silhouette Layer */}
        {kind === "target" && (
          <div className="relative h-full w-full overflow-hidden bg-[#0c090c]">
            {/* Base webcam feed */}
            <img
              src="/simulator/harshita.jpg"
              alt="Maya"
              className="h-full w-full object-cover brightness-95 contrast-110"
              loading="eager"
            />

            {/* ── SEPARATE SUPERNATURAL SILHOUETTE LAYER IN DOORWAY ── */}
            <motion.div
              className="pointer-events-none absolute right-[10%] top-[4%] bottom-[4%] w-[22%] overflow-hidden"
              initial={false}
              animate={{
                opacity: shadow ? 0.92 : 0.16,
                scale: shadow ? 1.14 : 1.0,
                x: shadow ? -4 : 0,
                filter: shadow
                  ? "drop-shadow(0 0 14px rgba(181, 43, 60, 0.8))"
                  : "drop-shadow(0 0 3px rgba(0, 0, 0, 0.95))",
              }}
              transition={{ duration: shadow ? 0.9 : 1.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <svg viewBox="0 0 60 120" className="h-full w-full" preserveAspectRatio="xMidYMax meet">
                <circle cx="30" cy="24" r="9" fill="#000" />
                <path d="M 10 120 C 14 55, 18 44, 30 44 C 42 44, 46 55, 50 120 Z" fill="#000" />
                {shadow && (
                  <>
                    <circle cx="27" cy="24" r="1.3" fill="#ff122f" className="animate-pulse" />
                    <circle cx="33" cy="24" r="1.3" fill="#ff122f" className="animate-pulse" />
                  </>
                )}
              </svg>
            </motion.div>
          </div>
        )}

        {/* Arjun Tile */}
        {kind === "arjun" && (
          <div className="relative h-full w-full overflow-hidden bg-[#08080c]">
            {arjun === "chair" && !breach ? (
              <RockingChairVisual />
            ) : (
              <img
                src="/simulator/arjun.jpg"
                alt="Arjun"
                className="h-full w-full object-cover brightness-95 contrast-110"
                loading="eager"
              />
            )}
          </div>
        )}

        {/* Video Glitch Overlay (Signal Corruption) */}
        {glitch && (
          <>
            <div className="glitch-layer-r absolute inset-0">
              <img
                src="/simulator/harshita.jpg"
                alt=""
                className="h-full w-full object-cover opacity-80"
              />
            </div>
            <div className="glitch-layer-b absolute inset-0">
              <img
                src="/simulator/harshita.jpg"
                alt=""
                className="h-full w-full object-cover opacity-80"
              />
            </div>
            <div className="scanlines absolute inset-0 opacity-80" />
          </>
        )}
      </div>

      {/* Analog Video Noise Texture */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/25" />
      <div className="static-noise pointer-events-none absolute inset-0 opacity-[0.05]" />

      {/* Static Burst during Arjun's phase change or Full Breach */}
      {showStatic && (
        <div
          className={`static-noise absolute inset-0 ${
            breach ? "opacity-75" : "opacity-65"
          } bg-black`}
        />
      )}
      {breach && (
        <div className="absolute inset-0 bg-[#8F1D2C]/40 mix-blend-multiply pointer-events-none" />
      )}

      {/* Bottom Nameplate / Status */}
      <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded bg-black/80 px-2 py-0.5 text-[10.5px] font-ibm text-[#E8DFD4] backdrop-blur border border-white/[0.08]">
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            speaking && !breach
              ? "bg-[#B52B3C] shadow-[0_0_6px_#B52B3C] animate-pulse"
              : "bg-white/30"
          }`}
        />
        <span>{breach ? "▒▒▒▒▒▒" : name}</span>
      </div>

      {/* Active Speaker Glow */}
      {speaking && !breach && (
        <div className="pointer-events-none absolute inset-0 rounded-[13px] ring-1 ring-inset ring-[#8F1D2C]/80 shadow-[inset_0_0_14px_rgba(181,43,60,0.35)]" />
      )}
    </div>
  );
}

// ── Web Audio & Speech Demon "SCATTER" Voice Synthesizer ───────────────────────

function playScatterVoice() {
  if (typeof window === "undefined") return;

  // 1. Spoken eerie demonic vocal layer via Web Speech API
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance("Scatter.");
      u.pitch = 0.05; // deepest pitch
      u.rate = 0.55;  // slow, ominous cadence
      u.volume = 1.0;
      const voices = window.speechSynthesis.getVoices();
      const maleVoice = voices.find(
        (v) =>
          v.lang.startsWith("en") &&
          (v.name.toLowerCase().includes("david") ||
            v.name.toLowerCase().includes("male") ||
            v.name.toLowerCase().includes("natural") ||
            v.name.toLowerCase().includes("google"))
      );
      if (maleVoice) u.voice = maleVoice;
      window.speechSynthesis.speak(u);
    } catch {
      // SpeechSynthesis error fallback
    }
  }

  // 2. Subsonic Demonic Earthquake Rumble & Guttural Resonance
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  const c = new AudioCtx();
  const t = c.currentTime;

  // 1. Subsonic Demonic Bass Drop (48 Hz -> 26 Hz) with saturation distortion
  const sub = c.createOscillator();
  const subGain = c.createGain();
  sub.type = "sawtooth";
  sub.frequency.setValueAtTime(48, t);
  sub.frequency.exponentialRampToValueAtTime(26, t + 1.8);

  const dist = c.createWaveShaper();
  const n_pts = 256;
  const curve = new Float32Array(n_pts);
  for (let i = 0; i < n_pts; ++i) {
    const x = (i * 2) / n_pts - 1;
    curve[i] = ((3 + 15) * x * 20 * Math.PI) / (180 + 15 * Math.abs(x));
  }
  dist.curve = curve;

  subGain.gain.setValueAtTime(0.001, t);
  subGain.gain.linearRampToValueAtTime(0.48, t + 0.08);
  subGain.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);

  const subLp = c.createBiquadFilter();
  subLp.type = "lowpass";
  subLp.frequency.setValueAtTime(160, t);

  sub.connect(dist).connect(subLp).connect(subGain).connect(c.destination);
  sub.start(t);
  sub.stop(t + 2.0);

  // 2. Fricative Sibilant "S" (high-passed noise burst at t = 0 to 0.22s)
  const sNoise = c.createBuffer(1, Math.floor(c.sampleRate * 0.25), c.sampleRate);
  const sData = sNoise.getChannelData(0);
  for (let i = 0; i < sData.length; i++) sData[i] = Math.random() * 2 - 1;
  const sSrc = c.createBufferSource();
  sSrc.buffer = sNoise;
  const sFilter = c.createBiquadFilter();
  sFilter.type = "bandpass";
  sFilter.frequency.setValueAtTime(5400, t);
  sFilter.Q.value = 3.2;
  const sGain = c.createGain();
  sGain.gain.setValueAtTime(0.001, t);
  sGain.gain.linearRampToValueAtTime(0.42, t + 0.04);
  sGain.gain.linearRampToValueAtTime(0.001, t + 0.22);
  sSrc.connect(sFilter).connect(sGain).connect(c.destination);
  sSrc.start(t);

  // 3. Guttural Monstrous Formants "CA-TTER" (t = 0.18s to 1.35s)
  const formants = [
    { freq: 650, gain: 0.36, q: 4.5 },
    { freq: 1480, gain: 0.26, q: 5.5 },
    { freq: 2350, gain: 0.16, q: 6.0 },
  ];

  formants.forEach((f) => {
    const osc1 = c.createOscillator();
    const osc2 = c.createOscillator();
    osc1.type = "sawtooth";
    osc2.type = "square";
    osc1.frequency.setValueAtTime(56, t + 0.18);
    osc1.frequency.exponentialRampToValueAtTime(38, t + 1.35);
    osc2.frequency.setValueAtTime(57.6, t + 0.18);
    osc2.frequency.exponentialRampToValueAtTime(39, t + 1.35);

    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(f.freq, t + 0.18);
    bp.frequency.linearRampToValueAtTime(f.freq * 0.82, t + 1.2);
    bp.Q.value = f.q;

    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t + 0.18);
    g.gain.linearRampToValueAtTime(f.gain, t + 0.28);
    g.gain.setValueAtTime(f.gain, t + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);

    osc1.connect(bp);
    osc2.connect(bp);
    bp.connect(g).connect(c.destination);

    osc1.start(t + 0.18);
    osc2.start(t + 0.18);
    osc1.stop(t + 1.45);
    osc2.stop(t + 1.45);
  });
}

// ── Realistic Suspended Hanging Skeleton ─────────────────────────────────────

function HangingSkeleton({ active }: { active: boolean }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ y: "-125%", opacity: 0 }}
          animate={{
            y: ["-125%", "6%", "-2%", "1%", "0%"],
            rotate: [0, -7, 5, -2, 1, 0],
            opacity: [0, 1, 0.98, 0.95, 0],
          }}
          exit={{ y: "-125%", opacity: 0, transition: { duration: 0.6 } }}
          transition={{
            y: { duration: 1.15, times: [0, 0.44, 0.68, 0.86, 1], ease: "easeOut" },
            rotate: { duration: 4.8, times: [0, 0.25, 0.48, 0.68, 0.86, 1], ease: "easeInOut" },
            opacity: { duration: 5.1, times: [0, 0.08, 0.72, 0.9, 1] },
          }}
          className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 z-40 h-[460px] w-[260px] select-none flex flex-col items-center"
          style={{ transformOrigin: "50% 0%" }}
        >
          {/* Frayed Heavy Suspension Rope */}
          <div className="h-[70px] w-[3.5px] bg-gradient-to-b from-[#3a2c20] via-[#6e5844] to-[#2b1e14] shadow-[0_0_10px_rgba(0,0,0,0.95)]" />

          {/* Realistic Blood-Soaked Suspended Skeleton */}
          <div className="relative -mt-1 w-full h-[380px] overflow-visible">
            <img
              src="/simulator/blood-skeleton.jpg"
              alt="Suspended Blood Skeleton"
              className="h-full w-full object-contain filter contrast-130 brightness-110 drop-shadow-[0_12px_40px_rgba(181,43,60,0.85)] mix-blend-screen"
              loading="eager"
            />
            {/* Gory red ambiance overlay */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#8F1D2C]/20 to-[#ff122f]/30 mix-blend-color-dodge" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function OmenTile({ breach }: { breach: boolean }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94, filter: "blur(8px)" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative aspect-video overflow-hidden rounded-[13px] border border-[#B52B3C] bg-[#050307] shadow-[0_0_35px_-5px_rgba(181,43,60,0.7),inset_0_0_25px_rgba(181,43,60,0.35)]"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 65%, rgba(143, 29, 44, 0.75) 0%, #080509 72%)",
        }}
      />
      {/* OMEN Supernatural Entity: Hooded Figure with Piercing Crimson Eyes */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center overflow-hidden"
        animate={{
          scale: breach ? [1.06, 1.22, 1.12] : [1.0, 1.05, 1.01],
          x: [0, -2, 2, -1, 0],
        }}
        transition={{ duration: breach ? 0.35 : 4.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <img
          src="/simulator/omen-entity.jpg"
          alt="OMEN Entity"
          className="h-full w-full object-cover brightness-95 contrast-125 filter drop-shadow-[0_0_30px_rgba(255,18,47,0.85)]"
          loading="eager"
        />
        {/* Piercing Crimson Pupils Glow */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="relative h-full w-full">
            <span className="absolute left-[45.2%] top-[40.5%] h-2 w-2 rounded-full bg-[#ff122f] shadow-[0_0_12px_#ff122f] animate-ping opacity-85" />
            <span className="absolute right-[45.2%] top-[40.5%] h-2 w-2 rounded-full bg-[#ff122f] shadow-[0_0_12px_#ff122f] animate-ping opacity-85" />
          </div>
        </div>
      </motion.div>
      {/* Static noise & CRT scanlines */}
      <div className="static-noise absolute inset-0 opacity-40 pointer-events-none" />
      <div className="scanlines absolute inset-0 opacity-80 pointer-events-none" />
      {/* Hijacked Signal Indicator */}
      <div className="absolute right-2 top-2 font-ibm text-[9px] uppercase tracking-widest text-[#B52B3C] flex items-center gap-1.5 bg-black/75 px-1.5 py-0.5 rounded border border-[#B52B3C]/30">
        <span className="h-1.5 w-1.5 rounded-full bg-[#ff122f] animate-pulse" />
        <span>[SIGNAL HIJACKED]</span>
      </div>
      {/* Nameplate */}
      <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded bg-black/85 px-2 py-0.5 text-[10.5px] font-ibm text-[#B52B3C] border border-[#B52B3C]/40 backdrop-blur">
        <Eye size={11} className="text-[#B52B3C] animate-pulse" /> OMEN
      </div>
    </motion.div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export function Simulator() {
  const [glitch, setGlitch] = useState(false);
  const [omen, setOmen] = useState(false);
  const [shadow, setShadow] = useState(false);
  const [possessed, setPossessed] = useState(false);
  const [breach, setBreach] = useState(false);
  const [scare, setScare] = useState(false);
  const [typing, setTyping] = useState(false);
  const [skeletonActive, setSkeletonActive] = useState(false);
  const [arjun, setArjun] = useState<ArjunPhase>("live");
  const [log, setLog] = useState<string[]>(["Session 3d1e. Eligible targets: 2"]);
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 1, from: "Arjun", text: "can you guys hear me?" },
    { id: 2, from: "Maya", text: "loud and clear lol" },
  ]);
  const timers = useRef<number[]>([]);
  const idc = useRef(10);
  const chatRef = useRef<HTMLDivElement>(null);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  const note = (s: string) => setLog((l) => [s, ...l].slice(0, 4));
  const say = useCallback(
    (text: string) =>
      setMsgs((m) => [...m, { id: idc.current++, from: "OMEN", text, omen: true }].slice(-30)),
    []
  );

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Arjun's feed misbehaves: live → static → empty rocking chair → live
  useEffect(() => {
    const seq: [ArjunPhase, number][] = [
      ["live", 7000],
      ["static", 1400],
      ["chair", 5500],
    ];
    let i = 0;
    let t = 0;
    const step = () => {
      setArjun(seq[i][0]);
      t = window.setTimeout(() => {
        i = (i + 1) % seq.length;
        step();
      }, seq[i][1]);
    };
    step();
    return () => clearTimeout(t);
  }, []);

  const active = glitch || omen || shadow || possessed || breach;

  const release = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setGlitch(false);
    setOmen(false);
    setShadow(false);
    setPossessed(false);
    setBreach(false);
    setScare(false);
    setTyping(false);
    playCue("release");
    setLog((l) => ["Purged. All effects cleared. Meeting restored.", ...l].slice(0, 4));
  }, []);

  // Esc key always purges
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") release();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [release]);

  const triggerGlitch = () => {
    setGlitch(true);
    playCue("static");
    note("Signal corruption → Maya");
    later(() => setGlitch(false), 1300);
  };

  const triggerPossess = () => {
    setPossessed(true);
    playCue("static");
    note("Screen possession → Maya");
    later(() => playCue("sting"), 900);
    later(() => setPossessed(false), 2800);
  };

  const summon = () => {
    if (omen) return;
    setOmen(true);
    setSkeletonActive(true);
    playScatterVoice();
    note("OMEN summoned. Entity seized feed.");
    later(() => setTyping(true), 600);
    later(() => {
      setTyping(false);
      say("SCATTER.");
    }, 1400);
    // User requested: "just bring the image for a couple of seconds and thn remove it every time the button is clicked"
    later(() => {
      setOmen(false);
      note("OMEN vanished. Signal restored.");
    }, 3800);
    later(() => setSkeletonActive(false), 5200);
  };

  // Full possession: escalating supernatural takeover; auto-restores after 14s
  const fullPossession = () => {
    release();
    note("▲ FULL POSSESSION → Maya");
    setBreach(true);
    setOmen(true);
    setSkeletonActive(true);
    playScatterVoice();
    later(() => setSkeletonActive(false), 5200);
    playCue("static");
    later(() => {
      playCue("screech");
      if (jumpscaresAllowed()) {
        setScare(true);
        later(() => setScare(false), 1500);
      }
    }, 700);
    later(() => playCue("breath"), 2300);
    [
      "I AM IN YOUR ROOM.",
      "I AM IN YOUR ROOM.",
      "I AM IN YOUR ROOM.",
      "LOOK UP.",
      "I AM IN YOUR ROOM.",
    ].forEach((s, i) => later(() => say(s), 1300 + i * 900));
    later(() => playCue("knock"), 6500);
    later(release, 14000);
  };

  const controls: { label: string; icon: typeof Zap; fn: () => void }[] = [
    { label: "Summon OMEN", icon: Ghost, fn: summon },
    { label: "Signal Corruption", icon: Zap, fn: triggerGlitch },
    { label: "Screen Possession", icon: Skull, fn: triggerPossess },
  ];

  return (
    <section
      id="experience"
      className="relative scroll-mt-24 py-16 md:py-20 overflow-hidden bg-[#080709]"
      style={{
        backgroundColor: "#080709",
        backgroundImage: `
          linear-gradient(to bottom, rgba(8, 7, 9, 0.52), rgba(8, 7, 9, 0.22) 45%, rgba(8, 7, 9, 0.76)),
          radial-gradient(ellipse at 50% 38%, rgba(8, 7, 9, 0.94) 0%, rgba(8, 7, 9, 0.70) 43%, rgba(8, 7, 9, 0.12) 100%),
          radial-gradient(circle at 12% 28%, rgba(40, 18, 25, 0.65), transparent 55%),
          radial-gradient(circle at 88% 42%, rgba(143, 29, 44, 0.35), transparent 50%)
        `,
      }}
    >
      {/* ── Layer 1: Atmospheric Environmental Fog & Deep Ambient Glow ── */}
      <motion.div
        aria-hidden
        animate={{ opacity: [0.12, 0.24, 0.14] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-x-0 top-1/4 h-[550px] bg-[radial-gradient(ellipse_at_center,rgba(143,29,44,0.38),transparent_65%)]"
      />
      <div aria-hidden className="static-noise pointer-events-none absolute inset-0 opacity-[0.045]" />
      <div
        aria-hidden
        className="vignette pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 38%, rgba(8, 7, 9, 0.94) 100%)",
        }}
      />

      {/* Subtle Wall Shadow Passing at Long Intervals */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-[-20%] top-[20%] h-[400px] w-[50%] bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.5),transparent_70%)] blur-3xl"
        animate={{ x: ["0%", "280%"] }}
        transition={{ duration: 4.5, repeat: Infinity, repeatDelay: 22, ease: "easeInOut" }}
      />

      {/* ── Main Content Container (Harmonized container-x) ── */}
      <div className="container-x relative z-10">
        {/* ── Eyebrow & Two-Line Heading ── */}
        <div className="mb-9 text-center select-none flex flex-col items-center justify-center mx-auto">
          <div className="mb-3 inline-flex items-center justify-center gap-3 mx-auto">
            <span className="h-px w-9 bg-gradient-to-r from-transparent to-[#8F1D2C]" />
            <span className="font-ibm text-[11px] uppercase tracking-[0.22em] text-[#B6AAA3]">
              INTERACTIVE DEMO
            </span>
            <span className="h-px w-9 bg-gradient-to-l from-transparent to-[#8F1D2C]" />
          </div>

          {/* Exact Two-Line Heading Composition */}
          <div className="flex flex-col items-center justify-center text-center">
            <h2 className="text-center font-cormorant text-[clamp(48px,4.5vw,76px)] font-semibold leading-[0.92] tracking-[0.01em] text-[#E8DFD4]">
              BE THE
            </h2>
            <div className="text-center font-horror-display text-[clamp(56px,5.4vw,90px)] font-normal leading-[0.88] tracking-[-0.02em] text-[#B52B3C] drop-shadow-[0_4px_28px_rgba(181,43,60,0.55)]">
              DIRECTOR.
            </div>
          </div>
        </div>

        {/* ── Main Grid (Meeting Panel + 340px Director Console) ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "160px" }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] items-stretch"
        >
          {/* ── Left Column: Meeting Interface (~1044px Wide) ── */}
          <div
            className={`relative flex min-h-[475px] flex-col justify-between overflow-hidden rounded-[16px] border border-[#8F1D2C]/65 bg-[#100D11]/95 p-4 shadow-[0_20px_80px_-15px_rgba(0,0,0,0.95),0_0_35px_-8px_rgba(181,43,60,0.35),inset_0_0_24px_rgba(143,29,44,0.18)] backdrop-blur-md transition-[border-color,box-shadow] duration-700 md:p-5 before:absolute before:inset-x-0 before:top-0 before:h-[2px] before:bg-gradient-to-r before:from-transparent before:via-[#B52B3C] before:to-transparent ${
              breach
                ? "!border-[#B52B3C] shadow-[0_0_80px_-10px_rgba(181,43,60,0.55)]"
                : ""
            }`}
          >
            {/* Suspended Hanged Skeleton Animation on Summon / Full Possession */}
            <HangingSkeleton active={skeletonActive} />
            {/* Top Bar with URL & Timestamp */}
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#B52B3C] shadow-[0_0_8px_#B52B3C]" />
                <span className="font-ibm text-[11px] text-[#B6AAA3] tracking-wide">
                  omen.app/meet/7q-x4mz-9ht
                </span>
              </div>
              <div className="flex items-center gap-2 font-ibm text-[11px] text-[#E8DFD4]">
                <span className="h-2 w-2 rounded-full bg-[#B52B3C] shadow-[0_0_8px_#B52B3C] rec-dot" />
                <span>12:41</span>
              </div>
            </div>

            {/* Video Feeds + Integrated Chat */}
            <div className="grid gap-3.5 md:grid-cols-[1fr_215px] flex-1">
              {/* 2x2 Video Tile Grid */}
              <div
                className={`grid grid-cols-2 gap-2.5 transition duration-700 ${
                  possessed ? "scale-[0.985]" : ""
                }`}
              >
                <Tile
                  kind="host"
                  name="Devon (host)"
                  glitch={false}
                  shadow={false}
                  dim={possessed}
                  breach={breach}
                  arjun={arjun}
                />
                <Tile
                  kind="target"
                  name="Maya"
                  speaking
                  glitch={glitch}
                  shadow={shadow}
                  dim={possessed}
                  breach={breach}
                  arjun={arjun}
                />
                <Tile
                  kind="arjun"
                  name="Arjun"
                  glitch={false}
                  shadow={false}
                  dim={possessed}
                  breach={breach}
                  arjun={arjun}
                />
                <AnimatePresence mode="popLayout">
                  {omen ? (
                    <OmenTile key="omen" breach={breach} />
                  ) : (
                    <div
                      key="slot"
                      className="aspect-video rounded-[13px] border border-dashed border-[#8F1D2C]/30 bg-black/25 flex items-center justify-center font-ibm text-[10px] uppercase tracking-widest text-[#B6AAA3]/30"
                    >
                      [OPEN SLOT]
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* Chat Panel */}
              <div className="flex min-h-[220px] flex-col rounded-[13px] border border-[#8F1D2C]/40 bg-[#0c0a0f]/90 p-3 shadow-[inset_0_0_18px_rgba(143,29,44,0.18)]">
                <div className="mb-2.5 flex items-center gap-2 border-b border-white/[0.08] pb-2 text-[11.5px] font-dmsans font-medium text-[#E8DFD4]">
                  <MessageSquare size={13} className="text-[#B52B3C]" />
                  <span>Chat</span>
                </div>
                <div
                  ref={chatRef}
                  className="flex-1 space-y-2.5 overflow-y-auto pr-1"
                  style={{ maxHeight: 220 }}
                >
                  {msgs.map((m) => (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-0.5"
                    >
                      <div
                        className={
                          m.omen
                            ? "font-ibm text-[10.5px] uppercase tracking-[0.24em] font-bold text-[#B52B3C] flex items-center gap-1"
                            : "font-ibm text-[11px] font-semibold text-[#B6AAA3]"
                        }
                      >
                        {m.omen && <span className="h-1.5 w-1.5 rounded-full bg-[#B52B3C] animate-pulse" />}
                        {m.from}
                      </div>
                      <div
                        className={
                          m.omen
                            ? "font-serif text-[13.5px] italic text-[#E8DFD4] drop-shadow-[0_0_10px_rgba(181,43,60,0.5)]"
                            : "font-dmsans text-[12.5px] text-[#E8DFD4] leading-relaxed"
                        }
                      >
                        {m.text}
                      </div>
                    </motion.div>
                  ))}
                  {typing && (
                    <div className="font-serif text-[12.5px] italic text-[#B52B3C]/85 animate-pulse">
                      OMEN is typing…
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Call Controls Bar */}
            <div className="mt-3.5 flex items-center justify-center gap-2.5 pt-1" aria-hidden>
              {[Mic, Video, MonitorUp, Hand].map((I, i) => (
                <button
                  key={i}
                  type="button"
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.08] bg-[#171116] text-[#B6AAA3] transition hover:border-white/20 hover:text-[#E8DFD4] active:scale-95"
                >
                  <I size={15} />
                </button>
              ))}
              <button
                type="button"
                className="grid h-9 w-12 place-items-center rounded-full bg-[#8F1D2C] text-white shadow-[0_0_16px_rgba(143,29,44,0.6)] transition hover:bg-[#B52B3C] active:scale-95"
              >
                <PhoneOff size={15} />
              </button>
            </div>

            {/* Possessed Overlay */}
            <AnimatePresence>
              {possessed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="pointer-events-none absolute inset-0 grid place-items-center bg-black/75 backdrop-blur-[2px]"
                >
                  <div className="scanlines absolute inset-0 opacity-70" />
                  <svg
                    width="84"
                    height="84"
                    viewBox="0 0 84 84"
                    fill="none"
                    stroke="#B52B3C"
                    strokeWidth="1.2"
                    className="drop-shadow-[0_0_20px_rgba(181,43,60,0.8)]"
                  >
                    <circle cx="42" cy="42" r="30" />
                    <circle cx="42" cy="42" r="12" />
                    <path d="M42 6v22M42 56v22M6 42h22M56 42h22" />
                  </svg>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Right Column: Director Console (Strictly 340px) ── */}
          <aside
            aria-label="Director console (simulation)"
            className={`relative flex min-h-[475px] w-full lg:w-[340px] flex-col justify-between overflow-hidden rounded-[16px] border border-[#8F1D2C]/65 bg-[#171116]/95 p-4 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9),0_0_30px_-8px_rgba(181,43,60,0.35),inset_0_0_20px_rgba(143,29,44,0.16)] backdrop-blur-md transition-colors duration-700 before:absolute before:inset-x-0 before:top-0 before:h-[2px] before:bg-gradient-to-r before:from-transparent before:via-[#B52B3C]/80 before:to-transparent ${
              active ? "!border-[#B52B3C] shadow-[0_0_35px_-8px_rgba(181,43,60,0.55)]" : ""
            }`}
          >
            <div>
              {/* Console Header */}
              <div className="mb-3.5 flex items-center justify-between border-b border-white/[0.06] pb-2.5">
                <span className="font-ibm text-[11px] font-bold uppercase tracking-[0.20em] text-[#B52B3C]">
                  DIRECTOR CONSOLE
                </span>
                <span className="font-ibm text-[10px] uppercase tracking-widest text-[#B6AAA3]">
                  / PRIVATE
                </span>
              </div>

              {/* Action Buttons (Height 44px, Gap 8px) */}
              <div className="space-y-2">
                {controls.map(({ label, icon: I, fn }) => (
                  <button
                    key={label}
                    onClick={fn}
                    className="group flex h-[44px] w-full items-center justify-between rounded-[10px] border border-[#8F1D2C]/25 bg-[#100D11] px-3.5 text-left font-dmsans text-[12.5px] font-medium text-[#E8DFD4] transition-all duration-200 hover:border-[#B52B3C]/60 hover:bg-[#281219]/50 hover:text-white hover:shadow-[0_0_12px_rgba(181,43,60,0.2)] active:scale-[0.98]"
                  >
                    <span className="flex items-center gap-2.5">
                      <I size={14} className="text-[#B52B3C] transition-transform group-hover:scale-110" />
                      <span>{label}</span>
                    </span>
                    <ChevronRight
                      size={14}
                      className="text-[#B6AAA3]/60 transition-transform group-hover:translate-x-0.5 group-hover:text-[#B52B3C]"
                    />
                  </button>
                ))}

                {/* Dominant Call-to-Action: TRIGGER FULL POSSESSION (Height 54px) */}
                <button
                  onClick={fullPossession}
                  className="relative mt-2.5 flex h-[54px] w-full items-center justify-center gap-2.5 overflow-hidden rounded-[12px] border border-[#B52B3C] bg-gradient-to-r from-[#731522] via-[#A32132] to-[#731522] px-3.5 font-dmsans text-[12.5px] font-bold uppercase tracking-[0.14em] text-[#E8DFD4] shadow-[0_0_24px_rgba(163,33,50,0.45)] transition duration-300 hover:brightness-125 hover:shadow-[0_0_35px_0_rgba(181,43,60,0.75)] active:scale-[0.98]"
                >
                  <Siren size={15} className="rec-dot text-white" />
                  <span>TRIGGER FULL POSSESSION</span>
                </button>

                {/* Emergency Recovery (Height 44px) */}
                <button
                  onClick={release}
                  className="mt-1 flex h-[44px] w-full items-center justify-center gap-2 rounded-[10px] border border-white/12 bg-white/[0.02] px-3 text-[12px] font-dmsans font-medium text-[#B6AAA3] transition hover:border-white/25 hover:bg-white/[0.06] hover:text-[#E8DFD4] active:scale-[0.98]"
                >
                  <RotateCcw size={13} />
                  <span>Emergency Purge / Restore</span>
                </button>
              </div>
            </div>

            {/* Diagnostic Terminal Log */}
            <div
              className="mt-3.5 rounded-[10px] border border-white/[0.05] bg-black/60 p-2.5 font-ibm text-[10.5px] leading-relaxed text-[#B6AAA3]"
              aria-live="polite"
            >
              {log.map((l, i) => (
                <div key={i} className={i === 0 ? "text-[#E8DFD4]" : "text-[#B6AAA3]/70"}>
                  {i === 0 ? "› " : "  "}
                  {l}
                </div>
              ))}
            </div>
          </aside>
        </motion.div>

        <p className="mt-6 text-center font-ibm text-[11px] text-[#B6AAA3]/70">
          Simulation · participants are fictional · effects run locally in your browser only
        </p>
      </div>

      {/* Full-Screen Scare Manifestation (Esc or Click to Dismiss) */}
      <AnimatePresence>
        {scare && (
          <motion.div
            role="presentation"
            onClick={() => setScare(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.6 } }}
            transition={{ duration: 0.06 }}
            className="fixed inset-0 z-[95] grid cursor-pointer place-items-center bg-black"
          >
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(143, 29, 44, 0.55), #000 75%)",
              }}
            />
            <div aria-hidden className="static-noise absolute inset-0 opacity-30" />
            <motion.div
              initial={{ scale: 0.7 }}
              animate={{ scale: [0.7, 1.35, 1.6] }}
              transition={{ duration: 1.5, ease: "easeIn" }}
              className="relative flex items-center justify-center h-[88vh] w-[88vw]"
            >
              <img
                src="/cinematic/cinematic-entity.png"
                alt="Entity apparition"
                className="max-h-[85vh] w-auto object-contain contrast-150 brightness-110 filter drop-shadow-[0_0_60px_rgba(255,18,47,0.85)]"
              />
            </motion.div>
            <span className="absolute bottom-6 font-ibm text-[10px] uppercase tracking-[0.3em] text-[#B6AAA3]">
              Click or press Esc to dismiss
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
