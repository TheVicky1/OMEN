import { motion } from "framer-motion";
import { playHoverSound, playSound } from "../hooks/audio";

export function HangingSummonProp() {
  return (
    <div
      className="fixed top-0 right-2 sm:right-4 md:right-6 lg:right-[3.5vw] xl:right-[4.5vw] z-40 pointer-events-none select-none flex flex-col items-center"
    >
      <motion.div
        className="origin-top flex flex-col items-center"
        animate={{
          rotate: [-1.8, 1.8, -1.4, 1.4, -1.8],
          y: [0, 4, 1, 5, 0],
        }}
        transition={{
          duration: 6.4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <a
          href="#experience"
          aria-label="Summon OMEN prop - Jump to simulator"
          data-sound="metal"
          onMouseEnter={() => playHoverSound("metal", 0.6, 300)}
          onPointerDown={() => playSound("metal", 0.85)}
          className="pointer-events-auto block cursor-pointer transition-transform duration-300 hover:scale-[1.02] group"
        >
          {/* Sized and positioned so the bottom of the banner terminates right by the top edge of the laptop screen */}
          <img
            src="/summon-omen-prop.png"
            alt="Hanging Summon OMEN talisman"
            className="h-[64vh] sm:h-[66.5vh] md:h-[66.5vh] lg:h-[66.8vh] w-auto drop-shadow-[0_16px_36px_rgba(0,0,0,0.98)] filter contrast-125 brightness-110 group-hover:drop-shadow-[0_0_28px_rgba(255,18,47,0.7)] transition-all duration-300"
            draggable={false}
            style={{ imageRendering: "auto" }}
          />
        </a>
      </motion.div>
    </div>
  );
}
