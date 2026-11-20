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
  Radio,
  RotateCcw,
  Siren,
  Skull,
  Video,
  Waves,
  Zap,
} from "lucide-react";
import { Face } from "./Face";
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
    <div className="relative aspect-video overflow-hidden rounded-[13px] border border-white/[0.08] bg-[#0c0a0f] shadow-[inset_0_0_24px_rgba(0,0,0,0.85)]">
      <div
        className={`absolute inset-0 transition-[filter,transform] duration-700 ${
          dim ? "brightness-[0.35] saturate-50 contrast-125" : ""
        }`}
      >
        {/* Vicky (Host) Tile */}
        {kind === "host" && (
          <div className="relative h-full w-full overflow-hidden bg-[#09080c]">
            <img
              src="/simulator/vicky.jpg"
              alt="Vicky (host)"
              className="h-full w-full object-cover brightness-95 contrast-110"
              loading="lazy"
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

        {/* Harshita (Target) Tile with Independent Supernatural Silhouette Layer */}
        {kind === "target" && (
          <div className="relative h-full w-full overflow-hidden bg-[#0c090c]">
            {/* Base webcam feed */}
            <img
              src="/simulator/harshita.jpg"
              alt="Harshita"
              className="h-full w-full object-cover brightness-95 contrast-110"
              loading="lazy"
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
                loading="lazy"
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

function OmenTile({ breach }: { breach: boolean }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94, filter: "blur(8px)" }}
      transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
      className="relative aspect-video overflow-hidden rounded-[13px] border border-[#B52B3C]/80 bg-black shadow-[0_0_40px_-5px_rgba(181,43,60,0.65)]"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 100%, rgba(143, 29, 44, 0.7), #000 75%)",
        }}
      />
      <motion.div
        className="face-jitter absolute inset-0 grid place-items-center"
        animate={{ opacity: breach ? [0.92, 1] : [0.0, 0.75, 0.05, 0.6, 0.0] }}
        transition={{ duration: breach ? 0.3 : 6.5, repeat: breach ? 0 : Infinity }}
      >
        <Face className="h-[125%] -translate-y-2 contrast-150" />
      </motion.div>
      <div className="static-noise absolute inset-0 opacity-30" />
      <div className="scanlines absolute inset-0 opacity-70" />
      <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded bg-black/85 px-2 py-0.5 text-[10.5px] font-ibm text-[#B52B3C] border border-[#B52B3C]/40">
        <Eye size={11} className="text-[#B52B3C]" /> OMEN
      </div>
      <div className="absolute right-2 top-2 font-ibm text-[9px] uppercase tracking-widest text-[#B52B3C]/80">
        [null, null]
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
  const [arjun, setArjun] = useState<ArjunPhase>("live");
  const [log, setLog] = useState<string[]>(["Session 3d1e. Eligible targets: 2"]);
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 1, from: "Arjun", text: "can you guys hear me?" },
    { id: 2, from: "Harshita", text: "loud and clear lol" },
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
    note("Signal corruption → Harshita");
    later(() => setGlitch(false), 1300);
  };

  const triggerShadow = () => {
    setShadow(true);
    playCue("steps");
    note("Shadow apparition → Harshita");
    later(() => setShadow(false), 4200);
  };

  const triggerPossess = () => {
    setPossessed(true);
    playCue("static");
    note("Screen possession → Harshita");
    later(() => playCue("sting"), 900);
    later(() => setPossessed(false), 2800);
  };

  const summon = () => {
    if (omen) return;
    setOmen(true);
    playCue("breath");
    note("OMEN summoned. Phantom participant joined.");
    later(() => setTyping(true), 1800);
    later(() => {
      setTyping(false);
      say("I have been here the whole time.");
    }, 4200);
  };

  // Full possession: escalating supernatural takeover; auto-restores after 14s
  const fullPossession = () => {
    release();
    note("▲ FULL POSSESSION → Harshita");
    setBreach(true);
    setOmen(true);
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
    { label: "Shadow Apparition", icon: Radio, fn: triggerShadow },
    { label: "Screen Possession", icon: Skull, fn: triggerPossess },
    { label: "Whisper", icon: Waves, fn: () => { playCue("whisper"); note("Whisper → Harshita"); } },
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
        <div className="mb-9 text-center select-none">
          <div className="mb-3 inline-flex items-center gap-3">
            <span className="h-px w-9 bg-gradient-to-r from-transparent to-[#8F1D2C]" />
            <span className="font-ibm text-[11px] uppercase tracking-[0.22em] text-[#B6AAA3]">
              INTERACTIVE DEMO
            </span>
            <span className="h-px w-9 bg-gradient-to-l from-transparent to-[#8F1D2C]" />
          </div>

          {/* Exact Two-Line Heading Composition */}
          <div className="flex flex-col items-center justify-center">
            <h2 className="font-cormorant text-[clamp(48px,4.5vw,76px)] font-semibold leading-[0.92] tracking-[0.01em] text-[#E8DFD4]">
              BE THE
            </h2>
            <div className="font-horror-display text-[clamp(56px,5.4vw,90px)] font-normal leading-[0.88] tracking-[-0.02em] text-[#B52B3C] drop-shadow-[0_4px_28px_rgba(181,43,60,0.55)]">
              DIRECTOR.
            </div>
          </div>

          <p className="mx-auto mt-5 max-w-[680px] text-center font-dmsans text-[15px] md:text-[16px] leading-[1.5] text-[#B6AAA3]">
            A simulation of the OMEN meeting room. Haunt Harshita from the director's console.
            <br className="hidden sm:inline" /> Turn the sound on. Press{" "}
            <kbd className="rounded border border-white/12 bg-white/[0.04] px-1.5 py-0.5 font-ibm text-xs text-[#E8DFD4]">
              esc
            </kbd>{" "}
            at any time to purge everything.
          </p>
        </div>

        {/* ── Main Grid (Meeting Panel + 340px Director Console) ── */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] items-stretch"
        >
          {/* ── Left Column: Meeting Interface (~1044px Wide) ── */}
          <div
            className={`relative flex min-h-[475px] flex-col justify-between overflow-hidden rounded-[16px] border border-[#8F1D2C]/38 bg-[#100D11]/95 p-4 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.95)] backdrop-blur-md transition-[border-color,box-shadow] duration-700 md:p-5 ${
              breach
                ? "!border-[#B52B3C] shadow-[0_0_80px_-10px_rgba(181,43,60,0.55)]"
                : ""
            }`}
          >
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
                  name="Vicky (host)"
                  glitch={false}
                  shadow={false}
                  dim={possessed}
                  breach={breach}
                  arjun={arjun}
                />
                <Tile
                  kind="target"
                  name="Harshita"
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
                      className="aspect-video rounded-[13px] border border-dashed border-white/[0.06] bg-black/25 flex items-center justify-center font-ibm text-[10px] uppercase tracking-widest text-[#B6AAA3]/30"
                    >
                      [OPEN SLOT]
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* Chat Panel */}
              <div className="flex min-h-[220px] flex-col rounded-[13px] border border-white/[0.08] bg-[#0c0a0f]/85 p-3 shadow-inner">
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
            className={`flex min-h-[475px] w-full lg:w-[340px] flex-col justify-between rounded-[16px] border border-[#8F1D2C]/38 bg-[#171116]/95 p-4 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)] backdrop-blur-md transition-colors duration-700 ${
              active ? "!border-[#B52B3C]/80 shadow-[0_0_35px_-8px_rgba(181,43,60,0.4)]" : ""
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
              animate={{ scale: 1.25 }}
              transition={{ duration: 1.5, ease: "easeIn" }}
              className="face-jitter relative h-[88vh] w-[88vw]"
            >
              <Face className="h-full w-full contrast-150" />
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
