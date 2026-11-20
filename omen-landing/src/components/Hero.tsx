import { motion } from "framer-motion";
import { ArrowRight, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { WatchingEyes } from "./WatchingEyes";
import { RealisticCobwebs } from "./RealisticCobwebs";
import { OssuaryNiche } from "./OssuarySkulls";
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

export function Hero() {
  const [alt, setAlt] = useState<string | null>(null);

  // Subtle rare corruption glitch (one-shot, non-intrusive)
  useEffect(() => {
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
      }, 10000 + Math.random() * 8000);
    };
    t = window.setTimeout(loop, 6000);
    return () => clearTimeout(t);
  }, []);

  return (
    <section
      id="top"
      className="relative flex min-h-[96svh] items-center justify-center overflow-hidden pt-28 pb-20"
    >
      {/* Gothic Palace Foyer Texture & Stone Pillar Shadow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
        style={{
          backgroundImage: "url('/palace/manor-cemetery.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center 20%",
        }}
      />

      {/* Atmospheric Ambient Red Core Glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% 38%, rgba(211,18,47,0.18), transparent 75%)",
        }}
      />
      <div aria-hidden className="static-noise pointer-events-none absolute inset-0 opacity-[0.035]" />

      {/* Realistic Dirty Cobwebs in upper palace corners */}
      <RealisticCobwebs position="top-left" opacity={0.65} />
      <RealisticCobwebs position="top-right" opacity={0.65} />

      {/* Flanking Stone Wall Ossuary Skull Niches */}
      <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 hidden xl:block z-10">
        <OssuaryNiche skullsCount={3} className="w-48 shadow-[0_15px_35px_rgba(0,0,0,0.9)]" />
      </div>
      <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 hidden xl:block z-10">
        <OssuaryNiche skullsCount={3} className="w-48 shadow-[0_15px_35px_rgba(0,0,0,0.9)]" />
      </div>

      {/* Watching Demonic Eyes in dark upper rafters */}
      <WatchingEyes className="absolute left-1/2 top-[5%] h-14 w-48 -translate-x-1/2 opacity-70 md:top-[6%] md:h-16 md:w-60" />

      <div className="container-x relative z-10 text-center">
        {/* Palace Chapter Pill */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease }}
          className="mx-auto mb-6 inline-flex items-center gap-2.5 rounded-full border border-blood-glow/30 bg-blood/10 py-1.5 pl-3 pr-4 backdrop-blur-md"
        >
          <span className="rec-dot h-2 w-2 rounded-full bg-blood-glow" />
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-bone-dim">
            CHAPTER I: THE GRAND FOYER · KIROWEEN 2026
          </span>
        </motion.div>

        {/* Main Headline (Proportional, balanced 2-line structure) */}
        <div className="relative mx-auto max-w-4xl">
          <h1
            className="font-serif text-5xl font-normal leading-[1.06] tracking-[-0.02em] text-bone sm:text-6xl md:text-7xl lg:text-[5.5rem]"
            style={{ visibility: alt ? "hidden" : "visible" }}
          >
            <span className="block">The meeting was</span>
            <span className="italic text-blood-glow drop-shadow-[0_0_24px_rgba(255,48,80,0.55)]">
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

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.45, ease }}
          className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-bone-dim sm:text-lg md:text-xl"
        >
          A real video meeting platform for friends, trapped inside a haunted palace. One of you
          secretly directs the demonic possession. Everyone else only knows that{" "}
          <span className="text-bone font-medium">someone else is in the call.</span>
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
          <a href="#simulator" className="btn-ghost">
            <Play size={14} /> Walk the corridor
          </a>
        </motion.div>

        {/* Palace Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.9 }}
          className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-bone-mute"
        >
          Opt-in horror · Zero downloads · Real-time WebRTC
        </motion.p>
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-void to-transparent"
      />
    </section>
  );
}
