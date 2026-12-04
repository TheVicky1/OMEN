import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { playCue, playSound } from "../hooks/audio";

type Props = {
  onComplete: () => void;
};

export function AssembleDarkTakeover({ onComplete }: Props) {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const [phase, setPhase] = useState<"cut" | "breach" | "warn">("cut");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const t = window.setTimeout(() => onCompleteRef.current(), 800);
      return () => window.clearTimeout(t);
    }

    playCue("static");
    playSound("possession", 1.0);
    const t0 = window.setTimeout(() => setPhase("breach"), 220);
    const t1 = window.setTimeout(() => {
      playCue("screech");
      setPhase("warn");
    }, 1050);
    const t2 = window.setTimeout(() => playCue("breath"), 1850);
    const doneTimer = window.setTimeout(() => onCompleteRef.current(), 3600);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCompleteRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(doneTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Assemble Dark full-screen encounter"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 1, 0] }}
      transition={{ duration: 3.6, times: [0, 0.05, 0.82, 0.92, 1], ease: "easeInOut" }}
      onClick={() => onCompleteRef.current()}
      className="fixed inset-0 z-[110] flex cursor-pointer items-center justify-center overflow-hidden bg-black select-none"
    >
      {/* Initial CRT power-cut flash */}
      {phase === "cut" && (
        <motion.div
          aria-hidden
          initial={{ scaleY: 1, opacity: 0.75 }}
          animate={{ scaleY: 0.015, opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="pointer-events-none absolute inset-0 z-20 bg-white/80"
        />
      )}

      {/* High-definition 16:9 widescreen entity with smooth, realistic slow push-in */}
      <motion.div
        aria-hidden
        initial={{ scale: 1.0, opacity: 0 }}
        animate={{
          scale: phase === "cut" ? 1.0 : [1.0, 1.035, 1.07],
          opacity: phase === "cut" ? 0 : [0.85, 0.96, 1],
        }}
        transition={{ duration: 3.3, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <img
          src="/simulator/assemble-dark-entity.jpg"
          alt=""
          className="h-full w-full object-cover object-center contrast-115 brightness-95"
        />
      </motion.div>

      {/* Crimson peripheral dread pulse */}
      <motion.div
        aria-hidden
        animate={{
          opacity: phase === "warn" ? [0.22, 0.48, 0.26] : 0.12,
        }}
        transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at center, transparent 42%, rgba(145, 14, 28, 0.55) 100%)",
        }}
      />

      {/* Subtle scanlines + film static */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.5) 0px, rgba(0,0,0,0.5) 1px, transparent 1px, transparent 3px)",
        }}
      />
      <div aria-hidden className="static-noise pointer-events-none absolute inset-0 opacity-20" />

      {/* Minimal HUD */}
      <div className="pointer-events-none absolute inset-x-8 top-7 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-300/80">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-red-600 animate-pulse" />
          <span>REC · 03:14:09 // CAM_00 // LOCAL_ROOM</span>
        </div>
        <span className="text-zinc-400">SIGNAL HIJACKED</span>
      </div>

      {/* Heavy dark vignette edge */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at center, transparent 44%, rgba(0, 0, 0, 0.9) 100%)",
        }}
      />
    </motion.div>
  );
}
