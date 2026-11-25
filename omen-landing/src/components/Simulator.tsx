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
  Siren,
  Skull,
  Video,
  Zap,
} from "lucide-react";
import { playCue, playSound } from "../hooks/audio";
import { SectionHead } from "./Reveal";

type Msg = { id: number; from: string; text: string; omen?: boolean };
type ArjunPhase = "live" | "static" | "chair";

// ── Cinematic Rocking Chair in Abandoned Room ─────────────────────────────────

function RockingChairVisual() {
  useEffect(() => {
    playSound("chair", 0.75);
  }, []);

  return (
    <div
      onMouseEnter={() => playSound("chair", 0.7)}
      className="absolute inset-0 overflow-hidden bg-[#070609]"
    >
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

const SKULL_CONFRONTATION_IMAGE = "/bloody-skull-cursor.png";

type ConfrontationState = {
  title: string;
  subtitle?: string;
  image: string;
};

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
  possessed,
}: {
  kind: Kind;
  name: string;
  glitch: boolean;
  shadow: boolean;
  dim: boolean;
  breach: boolean;
  arjun: ArjunPhase;
  speaking?: boolean;
  possessed?: boolean;
}) {
  const showStatic = breach || (kind === "arjun" && arjun === "static");

  return (
    <div
      onMouseEnter={() => playSound("glitch", 0.45)}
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

            {/* OMEN Possession Entity Manifestation & Lightning Flash on Maya's Window */}
            {possessed && (
              <div className="absolute inset-0 z-20 overflow-hidden bg-black/60 pointer-events-none">
                <img
                  src="/simulator/omen-entity.jpg"
                  alt="OMEN Entity"
                  className="h-full w-full object-cover brightness-125 contrast-140 filter drop-shadow-[0_0_25px_rgba(255,18,47,0.9)] animate-pulse"
                />
                <div className="absolute inset-0 lightning-effect pointer-events-none mix-blend-screen bg-gradient-to-tr from-white/40 via-red-500/20 to-white/60" />
                <div className="scanlines absolute inset-0 opacity-80" />
                <div className="absolute inset-0 shadow-[inset_0_0_30px_10px_rgba(255,18,47,0.7)]" />
              </div>
            )}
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



// ── Realistic Suspended Hanging Skeleton ─────────────────────────────────────

function HangingSkeleton({ active }: { active: boolean }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ y: "-125%", opacity: 0 }}
          animate={{
            y: ["-125%", "6%", "-2%", "1%", "0%"],
            rotate: [0, -6, 4, -2, 1, 0],
            opacity: [0, 1, 0.98, 0.95, 0],
          }}
          exit={{ y: "-125%", opacity: 0, transition: { duration: 0.6 } }}
          transition={{
            y: { duration: 1.15, times: [0, 0.44, 0.68, 0.86, 1], ease: "easeOut" },
            rotate: { duration: 4.8, times: [0, 0.25, 0.48, 0.68, 0.86, 1], ease: "easeInOut" },
            opacity: { duration: 5.1, times: [0, 0.08, 0.72, 0.9, 1] },
          }}
          className="pointer-events-none absolute left-[19%] md:left-[21%] lg:left-[22%] top-0 -translate-x-1/2 z-40 h-[460px] w-[136px] select-none flex flex-col items-center"
          style={{ transformOrigin: "50% 0%" }}
        >
          {/* User's Exact Skeleton and Rope (Clean Cutout, 100% Artifact-Free) */}
          <div className="relative w-full h-[460px] overflow-visible">
            <img
              src="/simulator/blood-skeleton.png"
              alt=""
              className="h-full w-full object-contain filter contrast-125 brightness-105 drop-shadow-[0_12px_36px_rgba(181,43,60,0.85)]"
              loading="eager"
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.dataset.triedJpg) {
                  target.dataset.triedJpg = "true";
                  target.src = "/simulator/blood-skeleton.jpg";
                } else {
                  target.style.display = "none";
                }
              }}
            />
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

export function Simulator({ onFullPossession }: { onFullPossession?: () => void } = {}) {
  const [glitch, setGlitch] = useState(false);
  const [omen, setOmen] = useState(false);
  const [shadow, setShadow] = useState(false);
  const [possessed, setPossessed] = useState(false);
  const [breach, setBreach] = useState(false);
  const [typing, setTyping] = useState(false);
  const [skeletonActive, setSkeletonActive] = useState(false);
  const [arjun, setArjun] = useState<ArjunPhase>("live");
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

  const note = (_s: string) => {};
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
      const nextPhase = seq[i][0];
      setArjun(nextPhase);
      if (nextPhase === "chair") {
        playSound("chair", 0.75);
      }
      t = window.setTimeout(() => {
        i = (i + 1) % seq.length;
        step();
      }, seq[i][1]);
    };
    step();
    return () => clearTimeout(t);
  }, []);

  const active = glitch || omen || shadow || possessed || breach;

  // ── Directed Sequential Progression & Scroll Lock ──
  // Strict Sequence: 0: Evoke DREAD -> 1: Check Signal -> 2: Scan for any Possesion -> 3: ASSEMBLE DARK -> 4: Completed
  const [sequenceStep, setSequenceStep] = useState(0);
  const [sequenceCompleted, setSequenceCompleted] = useState(false);
  const [isScrollLocked, setIsScrollLocked] = useState(false);
  const [confrontation, setConfrontation] = useState<ConfrontationState | null>(null);
  const confrontationTimer = useRef<number | null>(null);
  const lastScrollWarningTime = useRef(0);
  const experienceRef = useRef<HTMLElement>(null);

  const triggerConfrontation = useCallback((title: string, subtitle?: string) => {
    playCue("static");
    setConfrontation({ title, subtitle, image: SKULL_CONFRONTATION_IMAGE });

    if (confrontationTimer.current) window.clearTimeout(confrontationTimer.current);
    confrontationTimer.current = window.setTimeout(() => {
      setConfrontation(null);
    }, 2200);
  }, []);

  // Detect when user arrives at "Be the Director" section
  useEffect(() => {
    if (sequenceCompleted) return;

    const checkArrival = () => {
      const el = experienceRef.current || document.getElementById("experience");
      if (!el || sequenceCompleted) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;

      // Lock as soon as the section is substantially in viewport
      if (rect.top <= vh * 0.45 && rect.bottom >= vh * 0.4) {
        setIsScrollLocked((prev) => {
          if (!prev) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            return true;
          }
          return prev;
        });
      }
    };

    window.addEventListener("scroll", checkArrival, { passive: true });
    checkArrival();
    return () => window.removeEventListener("scroll", checkArrival);
  }, [sequenceCompleted]);

  // Enforce scroll lock while sequence is incomplete
  useEffect(() => {
    if (!isScrollLocked || sequenceCompleted) return;

    const onScrollAttempt = (e: Event) => {
      e.preventDefault();
      const now = Date.now();
      if (now - lastScrollWarningTime.current > 1400) {
        lastScrollWarningTime.current = now;
        const sub =
          sequenceStep === 0
            ? "FIRST EVOKE DREAD TO UNLOCK SCROLL"
            : sequenceStep === 1
            ? "NEXT CHECK SIGNAL TO UNLOCK SCROLL"
            : sequenceStep === 2
            ? "SCAN FOR ANY POSSESION TO UNLOCK SCROLL"
            : "CLICK ASSEMBLE DARK TO UNLOCK SCROLL";
        triggerConfrontation("SCROLL LOCKED", sub);
      }
    };

    const preventKeyScroll = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) {
        const target = e.target as HTMLElement | null;
        if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;
        e.preventDefault();
        const now = Date.now();
        if (now - lastScrollWarningTime.current > 1400) {
          lastScrollWarningTime.current = now;
          const sub =
            sequenceStep === 0
              ? "FIRST EVOKE DREAD TO UNLOCK SCROLL"
              : sequenceStep === 1
              ? "NEXT CHECK SIGNAL TO UNLOCK SCROLL"
              : sequenceStep === 2
              ? "SCAN FOR ANY POSSESION TO UNLOCK SCROLL"
              : "CLICK ASSEMBLE DARK TO UNLOCK SCROLL";
          triggerConfrontation("SCROLL LOCKED", sub);
        }
      }
    };

    window.addEventListener("wheel", onScrollAttempt, { passive: false });
    window.addEventListener("touchmove", onScrollAttempt, { passive: false });
    window.addEventListener("keydown", preventKeyScroll, { passive: false });

    return () => {
      window.removeEventListener("wheel", onScrollAttempt);
      window.removeEventListener("touchmove", onScrollAttempt);
      window.removeEventListener("keydown", preventKeyScroll);
    };
  }, [isScrollLocked, sequenceCompleted, sequenceStep, triggerConfrontation]);

  const release = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setGlitch(false);
    setOmen(false);
    setShadow(false);
    setPossessed(false);
    setBreach(false);
    setTyping(false);
    playCue("release");
  }, []);

  // Esc key always purges
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        release();
        setConfrontation(null);
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [release]);

  const triggerGlitch = () => {
    setGlitch(false);
    setTimeout(() => {
      setGlitch(true);
      playCue("static");
      note("Signal corruption → Maya");
      later(() => setGlitch(false), 1600);
    }, 40);
  };

  const triggerPossess = () => {
    setPossessed(false);
    setTimeout(() => {
      setPossessed(true);
      playCue("static");
      note("Screen possession → Maya");
      later(() => playCue("sting"), 700);
      later(() => setPossessed(false), 3200);
    }, 40);
  };

  const summon = () => {
    setOmen(false);
    setSkeletonActive(false);
    setTimeout(() => {
      setOmen(true);
      setSkeletonActive(true);
      note("OMEN summoned. Entity seized feed.");
      playCue("static");
      later(() => {
        setOmen(false);
        note("OMEN vanished. Signal restored.");
      }, 4200);
      later(() => setSkeletonActive(false), 5500);
    }, 40);
  };

  // Full possession: escalating supernatural takeover; auto-restores after 14s
  const fullPossession = () => {
    playSound("possession", 1.0);
    release();
    if (onFullPossession) {
      onFullPossession();
    }
    setBreach(true);
    setOmen(true);
    setSkeletonActive(true);
    later(() => setSkeletonActive(false), 5200);
    playCue("static");
    later(() => playCue("screech"), 700);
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

  // Handle sequential button interactions with exact ordered validation
  // Strict Order: Evoke DREAD (1) -> Check Signal (2) -> Scan for any Possesion (3) -> ASSEMBLE DARK (4)
  const handleAction = (actionKey: "evoke" | "signal" | "scan" | "assemble") => {
    if (actionKey === "evoke") {
      playSound("surge", 0.85);
      summon();
      if (sequenceStep === 0) {
        setSequenceStep(1);
      }
    } else if (actionKey === "signal") {
      if (sequenceStep === 0) {
        triggerConfrontation("FIRST EVOKE DREAD", "CLICK 'EVOKE DREAD' TO INITIATE PROTOCOL");
        return;
      }
      playSound("surge", 0.85);
      triggerGlitch();
      if (sequenceStep === 1) {
        setSequenceStep(2);
      }
    } else if (actionKey === "scan") {
      if (sequenceStep === 0) {
        triggerConfrontation("FIRST EVOKE DREAD", "CLICK 'EVOKE DREAD' TO INITIATE PROTOCOL");
        return;
      }
      if (sequenceStep === 1) {
        triggerConfrontation("NEXT CHECK SIGNAL", "CLICK 'CHECK SIGNAL' TO PROCEED");
        return;
      }
      playSound("surge", 0.85);
      triggerPossess();
      if (sequenceStep === 2) {
        setSequenceStep(3);
      }
    } else if (actionKey === "assemble") {
      if (sequenceStep === 0) {
        triggerConfrontation("FIRST EVOKE DREAD", "CLICK 'EVOKE DREAD' FIRST TO UNLOCK");
        return;
      }
      if (sequenceStep === 1) {
        triggerConfrontation("NEXT CHECK SIGNAL", "CLICK 'CHECK SIGNAL' FIRST TO UNLOCK");
        return;
      }
      if (sequenceStep === 2) {
        triggerConfrontation("SCAN FOR POSSESSION", "CLICK 'SCAN FOR ANY POSSESION' FIRST");
        return;
      }
      // Step 3 -> Sequence Complete!
      setSequenceStep(4);
      setSequenceCompleted(true);
      setIsScrollLocked(false);
      setConfrontation(null);
      fullPossession();
    }
  };

  const controls: { label: string; icon: typeof Zap; fn: () => void }[] = [
    { label: "Evoke DREAD", icon: Ghost, fn: () => handleAction("evoke") },
    { label: "Check Signal", icon: Zap, fn: () => handleAction("signal") },
    { label: "Scan for any Possesion", icon: Skull, fn: () => handleAction("scan") },
  ];

  return (
    <section id="experience" ref={experienceRef} className="relative scroll-mt-24 py-20 md:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/3 h-[600px] bg-[radial-gradient(ellipse_at_center,rgba(211,18,47,0.18),transparent_65%)]" />
      <div className="container-x relative z-10">
        <SectionHead
          eyebrow="Interactive demo"
          title={<>Be the <span className="chroma italic text-blood-glow">director.</span></>}
        />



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
            className={`relative flex min-h-[475px] flex-col justify-between overflow-hidden rounded-[16px] border border-[#8F1D2C]/45 bg-[#060608]/92 p-4 shadow-[0_20px_80px_-15px_rgba(0,0,0,0.95),0_0_35px_-8px_rgba(181,43,60,0.25),inset_0_0_24px_rgba(143,29,44,0.12)] backdrop-blur-md transition-[border-color,box-shadow] duration-700 md:p-5 before:absolute before:inset-x-0 before:top-0 before:h-[2px] before:bg-gradient-to-r before:from-transparent before:via-[#B52B3C] before:to-transparent ${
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
                  glitch={glitch}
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
                  possessed={possessed}
                />
                <Tile
                  kind="arjun"
                  name="Arjun"
                  glitch={glitch}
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
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.08] bg-[#0c0c10] text-[#B6AAA3] transition hover:border-white/20 hover:text-[#E8DFD4] active:scale-95"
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
          </div>

          {/* ── Right Column: Director Console (Strictly 340px) ── */}
          <aside
            aria-label="Director console (simulation)"
            className={`relative flex min-h-[475px] w-full lg:w-[340px] flex-col justify-between overflow-hidden rounded-[16px] border border-[#8F1D2C]/45 bg-[#060608]/92 p-5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9),0_0_30px_-8px_rgba(181,43,60,0.25),inset_0_0_20px_rgba(143,29,44,0.12)] backdrop-blur-md transition-colors duration-700 before:absolute before:inset-x-0 before:top-0 before:h-[2px] before:bg-gradient-to-r before:from-transparent before:via-[#B52B3C]/80 before:to-transparent ${
              active ? "!border-[#B52B3C] shadow-[0_0_35px_-8px_rgba(181,43,60,0.55)]" : ""
            }`}
          >
            {/* Console Header */}
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <span className="font-ibm text-[11px] font-bold uppercase tracking-[0.20em] text-[#B52B3C]">
                DIRECTOR CONSOLE
              </span>
              <span className="font-ibm text-[10px] uppercase tracking-widest text-[#B6AAA3]">
                / PRIVATE
              </span>
            </div>

            {/* Action Buttons with equal balanced spacing */}
            <div className="my-auto space-y-3.5 py-4">
              {controls.map(({ label, icon: I, fn }) => (
                <button
                  key={label}
                  onClick={fn}
                  data-sound="surge"
                  onPointerDown={() => playSound("surge", 0.85)}
                  className="group flex h-[48px] w-full items-center justify-between rounded-[10px] border border-[#8F1D2C]/25 bg-[#0c0c10] px-4 text-left font-dmsans text-[13px] font-medium text-[#E8DFD4] transition-all duration-200 hover:border-[#B52B3C]/60 hover:bg-[#1a0a0f] hover:text-white hover:shadow-[0_0_14px_rgba(181,43,60,0.25)] active:scale-[0.98]"
                >
                  <span className="flex items-center gap-3">
                    <I size={15} className="text-[#B52B3C] transition-transform group-hover:scale-110" />
                    <span>{label}</span>
                  </span>
                  <ChevronRight
                    size={14}
                    className="text-[#B6AAA3]/60 transition-transform group-hover:translate-x-0.5 group-hover:text-[#B52B3C]"
                  />
                </button>
              ))}

              {/* Dominant Call-to-Action: ASSEMBLE DARK */}
              <button
                onClick={() => handleAction("assemble")}
                data-sound="possession"
                onPointerDown={() => {
                  if (sequenceStep >= 3) {
                    playSound("possession", 1.0);
                  }
                }}
                className="relative mt-2 flex h-[58px] w-full items-center justify-center gap-2.5 overflow-hidden rounded-[12px] border border-[#B52B3C] bg-gradient-to-r from-[#731522] via-[#A32132] to-[#731522] px-4 font-dmsans text-[13px] font-bold uppercase tracking-[0.14em] text-[#E8DFD4] shadow-[0_0_24px_rgba(163,33,50,0.45)] transition duration-300 hover:brightness-125 hover:shadow-[0_0_35px_0_rgba(181,43,60,0.75)] active:scale-[0.98]"
              >
                <Siren size={16} className="rec-dot text-white" />
                <span>ASSEMBLE DARK</span>
              </button>
            </div>
          </aside>
        </motion.div>

        <p className="mt-6 text-center font-ibm text-[11px] text-[#B6AAA3]/70">
          Simulation · participants are fictional · effects run locally in your browser only
        </p>
      </div>

      {/* ── Supernatural Confrontation Takeover (Image 2 style) ── */}
      <AnimatePresence>
        {confrontation && (
          <motion.div
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            onClick={() => setConfrontation(null)}
            className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center p-6 select-none backdrop-blur-md"
            style={{
              background:
                "radial-gradient(circle at center, rgba(143, 29, 44, 0.45) 0%, rgba(6, 4, 8, 0.96) 65%, #020204 100%)",
            }}
          >
            {/* Centerpiece Occult Graphic with Eerie Red Aura */}
            <div className="relative mb-6 flex items-center justify-center">
              <div className="absolute -inset-10 rounded-full bg-[#ff122f]/25 blur-3xl animate-pulse" />
              <img
                src={confrontation.image}
                alt=""
                className="relative max-h-[170px] max-w-[240px] object-contain filter drop-shadow-[0_0_35px_rgba(255,18,47,0.95)] contrast-125"
              />
            </div>

            {/* Glowing All-Caps Horror Typography */}
            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl uppercase tracking-[0.2em] font-bold text-[#F5EFE6] text-center drop-shadow-[0_0_35px_rgba(255,18,47,0.95)] leading-tight">
              {confrontation.title}
            </h2>

            {confrontation.subtitle && (
              <p className="mt-4 font-mono text-xs sm:text-sm uppercase tracking-[0.25em] text-[#B52B3C] text-center drop-shadow-[0_0_12px_rgba(255,18,47,0.6)] font-semibold">
                {confrontation.subtitle}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
