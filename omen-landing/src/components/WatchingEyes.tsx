import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

/** Pale eyes that materialise in the dark when you stop moving, and vanish when you move. */
export function WatchingEyes({ idleMs = 2600, className = "" }: { idleMs?: number; className?: string }) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    let t = 0;
    const reset = () => {
      setOn(false);
      clearTimeout(t);
      t = window.setTimeout(() => setOn(true), idleMs);
    };
    reset();
    window.addEventListener("pointermove", reset);
    window.addEventListener("keydown", reset);
    window.addEventListener("scroll", reset, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("pointermove", reset);
      window.removeEventListener("keydown", reset);
      window.removeEventListener("scroll", reset);
    };
  }, [idleMs]);

  return (
    <AnimatePresence>
      {on && (
        <motion.div
          aria-hidden
          className={`pointer-events-none ${className}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.9 }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          transition={{ duration: 2.4, ease: "easeIn" }}
        >
          <svg viewBox="0 0 260 90" className="h-full w-full">
            <defs>
              <radialGradient id="eyeGlow">
                <stop offset="0" stopColor="#f4f0e4" />
                <stop offset="0.7" stopColor="#bdb9ac" />
                <stop offset="1" stopColor="#4a4a48" />
              </radialGradient>
              <filter id="eyeBlur"><feGaussianBlur stdDeviation="0.8" /></filter>
            </defs>
            <g filter="url(#eyeBlur)">
              {[70, 190].map((cx) => (
                <g key={cx}>
                  <ellipse cx={cx} cy="45" rx="30" ry="15" fill="url(#eyeGlow)">
                    <animate attributeName="ry" values="15;15;15;1.5;15;15" dur="7s" repeatCount="indefinite" />
                  </ellipse>
                  <circle cx={cx} cy="46" r="5.5" fill="#000" />
                </g>
              ))}
            </g>
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
