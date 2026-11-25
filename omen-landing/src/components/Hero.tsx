import { motion } from "framer-motion";
import { CinematicBloodGlassButton } from "./CinematicBloodGlassButton";
import { Logo } from "./Logo";
import { playHoverSound } from "../hooks/audio";

const ease = [0.16, 1, 0.3, 1] as const;

export function Hero({ active: _active = true }: { active?: boolean }) {
  return (
    <section id="top" className="relative flex min-h-[100svh] items-center justify-center overflow-x-clip pt-24 pb-16">
      {/* OMEN Brand Name at the start of the website (first section, positioned at top-left) */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease }}
        className="absolute top-6 sm:top-8 left-6 sm:left-10 md:left-14 z-20 flex items-center select-none"
      >
        <a
          href="#top"
          data-sound="metal"
          onMouseEnter={() => playHoverSound("metal", 0.45, 300)}
          aria-label="OMEN Home"
          className="transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          <Logo height={26} />
        </a>
      </motion.div>
      {/* Ambient background glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 50% at 50% 40%, rgba(211,18,47,0.18), transparent 72%)",
        }}
      />
      <div aria-hidden className="static-noise pointer-events-none absolute inset-0 opacity-[0.035]" />
      <div
        aria-hidden
        className="vignette pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at center, transparent 35%, rgba(8,8,13,0.85) 100%)",
        }}
      />

      <div className="container-x relative z-10 text-center flex flex-col items-center justify-center">
        {/* Main Headline (Proportional, balanced 2-line structure) */}
        <div className="relative mx-auto max-w-4xl px-2 sm:px-0 text-center flex flex-col items-center justify-center">
          <h1 id="hero-heading" tabIndex={-1}
            className="font-serif text-[1.95rem] xs:text-[2.35rem] sm:text-6xl md:text-7xl lg:text-[5.5rem] font-normal leading-[1.08] tracking-[-0.02em] text-bone break-words"
          >
            <span className="block text-center font-cormorant font-normal text-[#E8DFD4] text-4xl sm:text-6xl md:text-7xl lg:text-[5.2rem]">
              The meeting was
            </span>
            <span className="block text-center font-horror-display text-[#B52B3C] text-5xl sm:text-7xl md:text-8xl lg:text-[6rem] drop-shadow-[0_0_35px_rgba(181,43,60,0.55)]">
              never private.
            </span>
          </h1>
        </div>

        {/* CTA Button - Centrally Aligned Cinematic Translucent Blood-Red Glass Button */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.65, ease }}
          className="mt-10 flex w-full justify-center items-center"
        >
          <CinematicBloodGlassButton />
        </motion.div>
      </div>
    </section>
  );
}
