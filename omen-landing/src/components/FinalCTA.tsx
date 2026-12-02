import { useState } from "react";
import { motion } from "framer-motion";
import { Logo } from "./Logo";
import { Reveal } from "./Reveal";
import { CinematicBloodGlassButton } from "./CinematicBloodGlassButton";
import { PlatformTransitionOverlay } from "./PlatformTransitionOverlay";

const PLATFORM_URL = import.meta.env.VITE_PLATFORM_URL || "http://localhost:5173";

export function FinalCTA() {
  const [enteringPlatform, setEnteringPlatform] = useState(false);

  return (
    <section id="join" className="relative scroll-mt-24 overflow-hidden py-18 md:py-24">
      <PlatformTransitionOverlay active={enteringPlatform} targetUrl={PLATFORM_URL} />
      <motion.div
        aria-hidden
        animate={{ opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[700px] w-[900px] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(211,18,47,0.28),transparent_65%)]"
      />
      <div className="container-x relative text-center flex flex-col items-center justify-center">
        <Reveal delay={0.08} className="w-full flex justify-center text-center">
          <h2 className="w-full text-center leading-[0.98] tracking-tight">
            <span className="block text-center font-cormorant font-normal text-[#E8DFD4] text-4xl sm:text-6xl md:text-7xl">
              Someone else is
            </span>
            <span className="block text-center font-horror-display text-[#B52B3C] text-5xl sm:text-7xl md:text-8xl drop-shadow-[0_0_35px_rgba(181,43,60,0.5)]">
              in the call.
            </span>
          </h2>
        </Reveal>
        <Reveal delay={0.16} className="w-full flex justify-center">
          <div className="mt-12 flex justify-center">
            <CinematicBloodGlassButton
              href={PLATFORM_URL}
              text="Join"
              onClick={(e) => {
                e.preventDefault();
                setEnteringPlatform(true);
              }}
              className="min-w-[260px] sm:min-w-[320px] px-12 py-4 justify-center whitespace-nowrap"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] py-8 sm:py-10 px-6 sm:px-10 md:px-14">
      <div className="w-full flex flex-col items-start md:items-center justify-between gap-4 text-sm text-bone-mute md:flex-row">
        <Logo size={18} />
        <p className="font-mono text-[11px] uppercase tracking-[0.18em]">Made for Kiroween 2026 · Entirely fictional entity</p>
        <p>© 2026 OMEN</p>
      </div>
    </footer>
  );
}
