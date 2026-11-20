import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { jumpscaresAllowed } from "../hooks/fx";
import { playCue } from "../hooks/audio";

const WARNINGS = [
  "SHE IS WATCHING.",
  "SOMEONE ELSE IS IN THE CALL.",
  "DO NOT ANSWER THE THIRD VOICE.",
  "THE CALL HAS CHANGED.",
  "YOU INVITED TWO. THREE ARE PRESENT.",
  "YOU WERE NEVER ALONE.",
  "IT HEARD YOU.",
  "IT HAS ALREADY JOINED.",
  "THE SILENCE IS NOT EMPTY.",
  "SHE KNOWS YOU ARE HERE.",
];

export function ParanormalWarnings() {
  const [currentWarning, setCurrentWarning] = useState<string | null>(null);

  useEffect(() => {
    if (!jumpscaresAllowed()) return;

    let warningTimer: number;

    const triggerWarning = () => {
      if (document.hidden) {
        scheduleNext();
        return;
      }

      const randomMsg = WARNINGS[Math.floor(Math.random() * WARNINGS.length)];
      setCurrentWarning(randomMsg);
      playCue("static");

      // Visible for 3.4 seconds, then cleanly dissolves
      window.setTimeout(() => {
        setCurrentWarning(null);
        scheduleNext();
      }, 3400);
    };

    const scheduleNext = (initial = false) => {
      // Cooldown of 22s to 42s between warnings (first warning at 14s)
      const delay = initial ? 14000 : 22000 + Math.random() * 20000;
      warningTimer = window.setTimeout(triggerWarning, delay);
    };

    scheduleNext(true);

    return () => clearTimeout(warningTimer);
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 bottom-12 z-[56] flex justify-end px-6 sm:px-12 select-none"
    >
      <AnimatePresence>
        {currentWarning && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10, transition: { duration: 0.6 } }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-2.5 rounded border border-blood-glow/30 bg-[#07070a]/90 px-3.5 py-1.5 backdrop-blur-md shadow-[0_0_20px_rgba(255,38,71,0.25)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-blood-glow animate-ping" />
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-blood-glow">
              {currentWarning}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
