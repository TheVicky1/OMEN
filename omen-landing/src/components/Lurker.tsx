import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { jumpscaresAllowed } from "../hooks/fx";
import { playCue } from "../hooks/audio";
import { ShadowFigure } from "./ShadowFigure";

/**
 * Every 30–55s a tall figure stands backlit at the edge of the viewport,
 * creeping a little closer, for ~4s. Then it's simply gone.
 */
export function Lurker() {
  const [side, setSide] = useState<"left" | "right" | null>(null);

  useEffect(() => {
    let t = 0;
    const show = () => {
      setSide(Math.random() > 0.5 ? "left" : "right");
      playCue("steps");
      t = window.setTimeout(() => { setSide(null); schedule(); }, 4200);
    };
    const schedule = (first = false) => {
      t = window.setTimeout(() => {
        if (jumpscaresAllowed() && !document.hidden) show();
        else schedule();
      }, first ? 14000 : 30000 + Math.random() * 25000);
    };
    schedule(true);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {side && (
        <motion.div
          key={side}
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          transition={{ duration: 2.2, ease: "easeIn" }}
          className={`pointer-events-none fixed bottom-0 z-[48] h-[78vh] w-[22vw] min-w-[150px] ${side === "left" ? "left-0" : "right-0"}`}
        >
          {/* cold backlight + fog, so the silhouette has something to stand against */}
          <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 70% 80% at ${side === "left" ? "20%" : "80%"} 60%, rgba(150,175,215,0.30), transparent 72%)` }} />
          <motion.div
            className={`absolute bottom-0 h-full ${side === "left" ? "left-[6%]" : "right-[6%]"}`}
            initial={{ scale: 0.88, x: side === "left" ? -10 : 10 }}
            animate={{ scale: 1.05, x: 0, rotate: [0, 0.8, -0.6, 0.4, 0] }}
            transition={{ scale: { duration: 4.2, ease: "easeOut" }, x: { duration: 4.2 }, rotate: { duration: 4.2 } }}
            style={{ transformOrigin: "50% 100%" }}
          >
            <ShadowFigure className="h-full w-auto" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
