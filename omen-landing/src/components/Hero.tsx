import { motion } from "framer-motion";
import { ArrowRight, Play } from "lucide-react";

const ease = [0.16, 1, 0.3, 1] as const;

export function Hero({ active: _active = true }: { active?: boolean }) {
  return (
    <section id="top" className="relative flex min-h-[100svh] items-center justify-center overflow-hidden pt-24 pb-16">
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
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(230,225,214,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(230,225,214,0.035) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 40%, #000 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 40%, #000 20%, transparent 75%)",
        }}
      />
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

        {/* CTA Button Group */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.65, ease }}
          className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <a href="#join" className="btn-primary group">
            Get early access{" "}
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </a>
          <a href="#experience" className="btn-ghost">
            <Play size={14} /> Try the haunting
          </a>
        </motion.div>
      </div>
    </section>
  );
}
