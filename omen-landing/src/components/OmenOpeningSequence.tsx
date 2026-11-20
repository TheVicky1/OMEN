import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { setAmbience, playCue } from "../hooks/audio";
import { fx } from "../hooks/fx";
import { OmenTypography } from "./OmenTypography";

export type OpeningPhase =
  | "awaiting_entry"
  | "phase_a_dark"
  | "phase_b_eyes"
  | "phase_c_face"
  | "phase_d_tilt"
  | "phase_e_lunge"
  | "phase_f_occlude"
  | "phase_g_rip"
  | "phase_h_reveal"
  | "complete";

interface OmenOpeningSequenceProps {
  onComplete: () => void;
  onSkip: () => void;
  forceReplay?: boolean;
}

export function OmenOpeningSequence({
  onComplete,
  onSkip,
  forceReplay = false,
}: OmenOpeningSequenceProps) {
  const [phase, setPhase] = useState<OpeningPhase>(() => {
    if (typeof window !== "undefined" && !forceReplay) {
      const alreadyPlayed = sessionStorage.getItem("omen_intro_played");
      if (alreadyPlayed === "true") return "complete";
    }
    return "awaiting_entry";
  });

  const timeoutsRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    timeoutsRef.current.forEach((t) => window.clearTimeout(t));
    timeoutsRef.current = [];
  }, []);

  const addTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  const finishSequence = useCallback(() => {
    clearAllTimers();
    if (typeof window !== "undefined") {
      sessionStorage.setItem("omen_intro_played", "true");
    }
    setPhase("complete");
    onComplete();
  }, [clearAllTimers, onComplete]);

  const handleSkip = useCallback(() => {
    clearAllTimers();
    playCue("release");
    finishSequence();
    onSkip();
  }, [clearAllTimers, finishSequence, onSkip]);

  // Global Escape key listener to skip intro at any point
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && phase !== "complete") {
        handleSkip();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSkip, phase]);

  // Start the 8-phase cinematic progression
  const startCinematic = useCallback(
    (mode: "full" | "calm") => {
      clearAllTimers();
      if (mode === "calm") {
        fx.calm = true;
        finishSequence();
        return;
      }

      fx.calm = false;
      setAmbience(true);

      // Phase A: 0.0s – 0.5s Complete Darkness
      setPhase("phase_a_dark");

      // Phase B: 0.5s – 1.3s Eyes Emerge
      addTimer(() => {
        setPhase("phase_b_eyes");
        playCue("whisper");
      }, 500);

      // Phase C: 1.3s – 2.5s Face Manifestation
      addTimer(() => {
        setPhase("phase_c_face");
        playCue("breath");
      }, 1300);

      // Phase D: 2.5s – 3.1s Unnatural Head Tilt & Anticipatory Silence
      addTimer(() => {
        setPhase("phase_d_tilt");
      }, 2500);

      // Phase E: 3.1s – 3.9s Visceral Physical Forward Lunge & Reaching Claws
      addTimer(() => {
        setPhase("phase_e_lunge");
        playCue("opening_lunge");
      }, 3100);

      // Phase F: 3.9s – 4.3s Camera Occlusion (Hand covers viewport)
      addTimer(() => {
        setPhase("phase_f_occlude");
        playCue("blood_splat");
      }, 3900);

      // Phase G: 4.3s – 4.7s Crimson Analog Signal Corruption
      addTimer(() => {
        setPhase("phase_g_rip");
        playCue("opening_corrupt");
      }, 4300);

      // Phase H: 4.7s – 5.3s Website Reveal Transition
      addTimer(() => {
        setPhase("phase_h_reveal");
      }, 4700);

      // Complete
      addTimer(() => {
        finishSequence();
      }, 5300);
    },
    [addTimer, clearAllTimers, finishSequence]
  );

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  if (phase === "complete") return null;

  return (
    <div
      aria-label="OMEN Cinematic Opening"
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-black select-none pointer-events-auto"
      style={{ backgroundColor: "#020306" }}
    >
      {/* ── SKIP INTRO ACCESSIBLE CONTROL (Available at all times) ── */}
      {phase !== "awaiting_entry" && (
        <button
          onClick={handleSkip}
          aria-label="Skip introductory sequence"
          className="absolute top-5 right-5 sm:top-7 sm:right-7 z-[130] flex items-center gap-2 rounded-full border border-white/10 bg-black/70 px-4 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-bone-dim/70 backdrop-blur-md transition-all duration-200 hover:border-blood-glow/40 hover:bg-blood/20 hover:text-bone"
        >
          <span>Skip intro</span>
          <kbd className="hidden sm:inline-block rounded border border-white/20 px-1 py-0.2 text-[9px] text-bone-mute">
            ESC
          </kbd>
        </button>
      )}

      {/* ── ENTRY GATE SCREEN (Phase 0: Respectful Participation Gate) ── */}
      {phase === "awaiting_entry" && (
        <div className="relative z-10 flex w-full max-w-xl flex-col items-center px-6 text-center">
          {/* Subtle Ambient Red Embers */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-24 opacity-30"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(211,18,47,0.22) 0%, transparent 65%)",
            }}
          />

          {/* Faint distant ocular observation */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.65 }}
            transition={{ duration: 1.8, ease: "easeOut" }}
            className="relative mb-5 h-16 w-36 overflow-hidden"
          >
            <img
              src="/cinematic/cinematic-eyes.png"
              alt="Watching eyes"
              className="h-full w-full object-contain filter drop-shadow-[0_0_15px_rgba(255,48,80,0.6)]"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.2 }}
            className="mb-3 font-mono text-[10px] uppercase tracking-[0.3em] text-blood-glow"
          >
            Transmission Acquired // Room 404
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, delay: 0.35 }}
            className="w-full max-w-[500px]"
          >
            <OmenTypography />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.7 }}
            className="mt-6 font-serif text-xl sm:text-2xl italic text-bone font-normal"
          >
            Someone is already waiting inside the call.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 1.0 }}
            className="mt-8 flex flex-col items-center gap-3.5 sm:flex-row"
          >
            <button
              onClick={() => startCinematic("full")}
              className="group relative flex items-center justify-center gap-2 rounded-full border border-blood bg-blood/25 px-8 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.18em] text-bone transition-all duration-300 hover:bg-blood/50 hover:shadow-[0_0_40px_rgba(211,18,47,0.65)] hover:scale-[1.02]"
            >
              <span className="rec-dot h-2 w-2 rounded-full bg-blood-glow" />
              <span>Enter Experience · Full Horror</span>
              <span className="text-[10px] text-blood-glow font-normal ml-1">
                [Audio On]
              </span>
            </button>

            <button
              onClick={() => startCinematic("calm")}
              className="rounded-full border border-white/15 bg-white/[0.03] px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.16em] text-bone-dim transition hover:border-white/30 hover:bg-white/[0.08] hover:text-bone"
            >
              Enter · Calm Mode
            </button>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ duration: 1.2, delay: 1.3 }}
            className="mt-6 max-w-md font-mono text-[10px] text-bone-mute leading-relaxed"
          >
            Warning: The full experience features sudden supernatural encounters, dark psychological horror, and analog interference.
          </motion.p>
        </div>
      )}

      {/* ── PHASE A: PURE DARKNESS (0.0s – 0.5s) ── */}
      {phase === "phase_a_dark" && (
        <div className="absolute inset-0 bg-black animate-pulse opacity-95" />
      )}

      {/* ── PHASE B: EYES EMERGE FROM THE VOID (0.5s – 1.3s) ── */}
      {(phase === "phase_b_eyes" || phase === "phase_c_face" || phase === "phase_d_tilt") && (
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{
            opacity: phase === "phase_b_eyes" ? 0.88 : 0.45,
            scale: phase === "phase_d_tilt" ? 1.05 : 1,
            y: phase === "phase_d_tilt" ? -8 : 0,
            rotate: phase === "phase_d_tilt" ? -4.5 : 0,
          }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <div className="relative h-[220px] w-[340px] sm:h-[260px] sm:w-[420px] overflow-visible">
            <img
              src="/cinematic/cinematic-eyes.png"
              alt="Ocular presence"
              className="h-full w-full object-contain filter drop-shadow-[0_0_35px_rgba(255,48,80,0.85)] brightness-110"
            />
            {/* Glowing Pupil Embers */}
            <span className="absolute left-[38%] top-[48%] h-2 w-2 rounded-full bg-blood-glow shadow-[0_0_12px_#ff3050] animate-pulse" />
            <span className="absolute right-[38%] top-[48%] h-2 w-2 rounded-full bg-blood-glow shadow-[0_0_12px_#ff3050] animate-pulse" />
          </div>
        </motion.div>
      )}

      {/* ── PHASE C & D: FACE MANIFESTATION & HEAD TILT (1.3s – 3.1s) ── */}
      {(phase === "phase_c_face" || phase === "phase_d_tilt") && (
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 15 }}
          animate={{
            opacity: 0.92,
            scale: phase === "phase_d_tilt" ? 1.04 : 1.0,
            rotate: phase === "phase_d_tilt" ? -5 : 0,
            y: phase === "phase_d_tilt" ? -5 : 0,
          }}
          transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <div className="relative max-h-[85vh] max-w-[90vw] overflow-visible">
            <img
              src="/cinematic/cinematic-entity.png"
              alt="Supernatural entity manifestation"
              className="max-h-[85vh] w-auto object-contain filter contrast-125 brightness-95 drop-shadow-[0_0_60px_rgba(180,10,30,0.55)]"
            />
          </div>
        </motion.div>
      )}

      {/* ── PHASE E: THE PHYSICAL LUNGE & REACHING HANDS (3.1s – 3.9s) ── */}
      {phase === "phase_e_lunge" && (
        <motion.div
          initial={{ opacity: 0.7, scale: 1.0, zIndex: 10 }}
          animate={{
            opacity: 1,
            scale: [1.0, 1.45, 2.2],
            x: [0, -15, 20],
            y: [0, -10, 15],
          }}
          transition={{ duration: 0.75, ease: "easeIn" }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden"
        >
          {/* Lunging Face */}
          <img
            src="/cinematic/cinematic-entity.png"
            alt="Entity lunging"
            className="absolute max-h-[120vh] w-auto object-contain filter contrast-150 brightness-110 drop-shadow-[0_0_80px_rgba(255,48,80,0.9)]"
          />

          {/* Reaching Claws passing in front */}
          <motion.img
            initial={{ scale: 0.6, y: 120, opacity: 0.4 }}
            animate={{ scale: [0.6, 1.6, 3.2], y: [120, 40, -30], opacity: 1 }}
            transition={{ duration: 0.75, ease: "easeIn" }}
            src="/cinematic/cinematic-hand.png"
            alt="Reaching claws"
            className="absolute z-20 max-h-[100vh] w-auto object-contain filter drop-shadow-[0_20px_40px_rgba(0,0,0,0.95)] contrast-125"
          />
        </motion.div>
      )}

      {/* ── PHASE F: CAMERA OCCLUSION (3.9s – 4.3s) ── */}
      {phase === "phase_f_occlude" && (
        <motion.div
          initial={{ opacity: 0, scale: 2.8 }}
          animate={{ opacity: 1, scale: 3.8 }}
          transition={{ duration: 0.38, ease: "easeOut" }}
          className="absolute inset-0 flex items-center justify-center bg-black/85 pointer-events-none overflow-hidden"
        >
          <img
            src="/cinematic/cinematic-hand.png"
            alt="Camera occlusion"
            className="max-h-[160vh] w-auto object-contain filter blur-[1px] brightness-75 contrast-175"
          />
        </motion.div>
      )}

      {/* ── PHASE G: SIGNAL CORRUPTION (4.3s – 4.7s) ── */}
      {phase === "phase_g_rip" && (
        <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden bg-[#0a0003]">
          {/* Signal tear bands */}
          <div
            className="absolute inset-0 animate-pulse opacity-90"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, rgba(255,48,80,0.3) 0px, transparent 2px, transparent 4px)",
              mixBlendMode: "screen",
            }}
          />
          <div className="absolute inset-x-0 top-1/3 h-16 bg-blood-glow/40 mix-blend-color-dodge -skew-y-2 blur-sm" />
          <div className="absolute inset-x-0 top-2/3 h-20 bg-blood/50 mix-blend-difference skew-y-1 blur-xs" />
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-mono text-3xl sm:text-5xl font-black uppercase tracking-[0.25em] text-blood-glow chroma blur-[0.8px]">
              BREACH DETECTED
            </span>
          </div>
        </div>
      )}

      {/* ── PHASE H: WEBSITE REVEAL TRANSITION (4.7s – 5.3s) ── */}
      {phase === "phase_h_reveal" && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="absolute inset-0 bg-black pointer-events-none"
        />
      )}
    </div>
  );
}
