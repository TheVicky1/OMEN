import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { playCue, playSound } from "../hooks/audio";

type Props = {
  onComplete: () => void;
};

export function AssembleDarkTakeover({ onComplete }: Props) {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const t = window.setTimeout(() => onCompleteRef.current(), 800);
      return () => window.clearTimeout(t);
    }

    playCue("static");
    playSound("possession", 1.0);
    const t1 = window.setTimeout(() => playCue("screech"), 450);
    const t2 = window.setTimeout(() => playCue("breath"), 1500);
    const doneTimer = window.setTimeout(() => onCompleteRef.current(), 3600);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCompleteRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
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
      transition={{ duration: 3.6, times: [0, 0.06, 0.78, 0.9, 1], ease: "easeInOut" }}
      onClick={() => onCompleteRef.current()}
      className="fixed inset-0 z-[110] flex cursor-pointer items-center justify-center overflow-hidden bg-black select-none"
    >
      {/* Pulsing crimson void behind the entity */}
      <motion.div
        aria-hidden
        animate={{
          opacity: [0.35, 0.85, 0.45, 0.95, 0.6],
          scale: [1, 1.15, 0.98, 1.2, 1],
        }}
        transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(160, 16, 36, 0.55) 0%, rgba(50, 4, 12, 0.35) 45%, #000 82%)",
        }}
      />

      {/* Film static overlay */}
      <div aria-hidden className="static-noise pointer-events-none absolute inset-0 opacity-35" />

      {/* Full-screen lunging dark entity */}
      <motion.div
        initial={{ scale: 0.32, y: "10%", opacity: 0 }}
        animate={{
          scale: [0.32, 0.65, 1.15, 2.1, 2.85],
          y: ["10%", "6%", "2%", "-4%", "-8%"],
          x: [0, -8, 10, -14, 6, 0],
          opacity: [0, 1, 1, 1, 0.9],
        }}
        transition={{
          duration: 3.5,
          times: [0, 0.25, 0.55, 0.82, 1],
          ease: [0.22, 1, 0.36, 1],
        }}
        className="pointer-events-none relative flex h-screen w-screen items-center justify-center"
      >
        <img
          src="/simulator/assemble-dark-entity.png"
          alt=""
          className="h-[88vh] w-auto max-w-none object-contain contrast-125 brightness-110 filter drop-shadow-[0_0_45px_rgba(255,20,45,0.65)] drop-shadow-[0_0_95px_rgba(0,0,0,0.95)]"
        />
      </motion.div>

      {/* Dark vignette edge */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at center, transparent 42%, rgba(0, 0, 0, 0.92) 100%)",
        }}
      />
    </motion.div>
  );
}
