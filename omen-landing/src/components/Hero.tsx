import { motion } from "framer-motion";
import { ArrowRight, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { FlickerText } from "./FlickerText";
import { jumpscaresAllowed } from "../hooks/fx";
import { playCue } from "../hooks/audio";

const ease = [0.16, 1, 0.3, 1] as const;
const alts = [
  "WE ARE INSIDE YOUR CALL",
  "LOOK BEHIND YOU",
  "DO NOT TURN OFF YOUR WEBCAM",
  "YOU WERE NEVER ALONE",
  "WHO IS IN YOUR ROOM?",
];

export function Hero({ active = true }: { active?: boolean }) {
  const [alt, setAlt] = useState<string | null>(null);

  // Subtle rare corruption glitch (one-shot, non-intrusive)
  useEffect(() => {
    if (!active) { setAlt(null); return; }
    if (!jumpscaresAllowed()) return;
    let t: number;
    let i = 0;
    const loop = () => {
      t = window.setTimeout(() => {
        setAlt(alts[i++ % alts.length]);
        playCue("static");
        t = window.setTimeout(() => {
          setAlt(null);
          loop();
        }, 240);
      }, 9000 + Math.random() * 6000);
    };
    t = window.setTimeout(loop, 5000);
    return () => clearTimeout(t);
  }, [active]);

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
        {/* Hackathon Pill */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease }}
          className="mx-auto mb-6 inline-flex max-w-[92%] items-center justify-center gap-2 sm:gap-2.5 rounded-full border border-blood-glow/30 bg-blood/10 py-1.5 pl-3 pr-3.5 backdrop-blur-md cursor-pointer"
        >
          <span className="rec-dot h-2 w-2 rounded-full bg-blood-glow shrink-0 animate-pulse" />
          <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.15em] sm:tracking-[0.2em] text-bone-dim truncate">
            <FlickerText
              clean="Kiroween 2026 · Interactive Horror Engine"
              cursed="ENTITY DETECTED // 4 IN CALL, 5 PRESENT"
              trigger="both"
            />
          </span>
        </motion.div>

        {/* Main Headline (Proportional, balanced 2-line structure) */}
        <div className="relative mx-auto max-w-4xl px-2 sm:px-0 text-center flex flex-col items-center justify-center">
          <h1 id="hero-heading" tabIndex={-1}
            className="font-serif text-[1.95rem] xs:text-[2.35rem] sm:text-6xl md:text-7xl lg:text-[5.5rem] font-normal leading-[1.08] tracking-[-0.02em] text-bone break-words"
            style={{ visibility: alt ? "hidden" : "visible" }}
          >
            <span className="block text-center font-cormorant font-normal text-[#E8DFD4] text-4xl sm:text-6xl md:text-7xl lg:text-[5.2rem]">
              The meeting was
            </span>
            <span className="block text-center font-horror-display text-[#B52B3C] text-5xl sm:text-7xl md:text-8xl lg:text-[6rem] drop-shadow-[0_0_35px_rgba(181,43,60,0.55)]">
              never private.
            </span>
          </h1>

          {/* Rare Glitch Tear text replacement */}
          {alt && (
            <div aria-hidden className="text-tear absolute inset-0 flex items-center justify-center">
              <span className="chroma rounded-md bg-black/90 px-4 py-2 font-mono text-2xl font-bold uppercase tracking-[0.1em] text-blood-glow sm:text-4xl md:text-5xl">
                {alt}
              </span>
            </div>
          )}
        </div>

        {/* Short, Impactful Editorial Subtitle (Section 13.1) */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.45, ease }}
          className="mx-auto mt-6 max-w-2xl text-center text-base leading-relaxed text-bone-dim sm:text-lg md:text-xl font-normal"
        >
          <span className="block text-center text-bone font-medium tracking-wide">
            <FlickerText
              clean="A real video call. A hidden director. An uninvited presence."
              cursed="ONE OF YOU SUMMONED HER. NO ONE CAN LEAVE."
              trigger="both"
            />
          </span>
          <span className="mt-1.5 block text-center text-sm sm:text-base text-bone-mute">
            One of you secretly orchestrates the encounter. Everyone else only knows that someone else is in the call.
          </span>
        </motion.p>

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

        {/* Tagline details */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.9 }}
          className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-bone-mute"
        >
          Opt-in horror · Zero downloads · Instant guest link
        </motion.p>
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-void to-transparent"
      />
    </section>
  );
}
