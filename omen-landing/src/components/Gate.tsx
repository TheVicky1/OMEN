import { motion } from "framer-motion";
import { WatchingEyes } from "./WatchingEyes";
import { OmenTypography } from "./OmenTypography";
import { RealisticCobwebs } from "./RealisticCobwebs";

export type EntryMode = "full" | "calm";

const ease = [0.16, 1, 0.3, 1] as const;

export function Gate({ onEnter }: { onEnter: (m: EntryMode) => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#030305] px-6 text-center select-none">
      {/* Cinematic Fortress Gate Backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40 mix-blend-luminosity filter contrast-125"
        style={{
          backgroundImage: "url('/palace/gate-fortress.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center 35%",
        }}
      />

      {/* Heavy Abyssal Fog & Shadow Vignette */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(10, 8, 14, 0.45) 0%, rgba(5, 3, 7, 0.82) 55%, #030305 92%)",
        }}
      />
      <div aria-hidden className="static-noise pointer-events-none absolute inset-0 opacity-[0.035]" />

      {/* Realistic Dirty Cobwebs framing the entrance */}
      <RealisticCobwebs position="top-left" opacity={0.65} />
      <RealisticCobwebs position="top-right" opacity={0.65} />

      {/* Watching Demonic Eyes lurking in the upper battlements */}
      <WatchingEyes className="absolute left-1/2 top-[10%] h-18 w-60 -translate-x-1/2 opacity-75 md:top-[12%] md:h-24 md:w-80" />

      {/* Atmospheric chapter marker */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6, delay: 0.2 }}
        className="relative z-10 mb-4 font-mono text-[11px] uppercase tracking-[0.4em] text-blood-glow"
      >
        <span className="rec-dot mr-2 inline-block h-1.5 w-1.5 rounded-full bg-blood-glow align-middle" />
        CHAPTER 0 // THE PALACE OF SHADOWS
      </motion.p>

      {/* Stylized OMEN Typography */}
      <motion.div
        initial={{ opacity: 0, filter: "blur(12px)", scale: 0.95 }}
        animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
        transition={{ duration: 2.2, delay: 0.5, ease }}
        className="relative z-10 my-2 w-full max-w-[620px]"
      >
        <OmenTypography />
      </motion.div>

      {/* The Hook */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.4, delay: 1.8, ease }}
        className="relative z-10 mt-5 max-w-lg font-serif text-2xl italic text-bone-dim sm:text-3xl"
      >
        Abandon all privacy, whoever enters here.
      </motion.p>

      {/* Entry CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, delay: 2.3, ease }}
        className="relative z-10 mt-8 flex flex-col items-center gap-3.5 sm:flex-row"
      >
        <button
          onClick={() => onEnter("full")}
          className="group relative rounded-full border border-blood/70 bg-blood/25 px-9 py-3.5 font-omen text-xs font-bold uppercase tracking-[0.18em] text-bone transition hover:bg-blood/50 hover:shadow-[0_0_50px_-5px_rgba(211,18,47,0.7)]"
        >
          Enter the Palace
          <span className="ml-2.5 font-mono text-[10px] uppercase tracking-widest text-blood-glow">
            sound on
          </span>
        </button>
        <button
          onClick={() => onEnter("calm")}
          className="rounded-full border border-white/10 bg-black/40 px-8 py-3.5 font-omen text-xs uppercase tracking-[0.16em] text-bone-dim backdrop-blur-sm transition hover:border-white/30 hover:text-bone"
        >
          Calm Sanctuary Mode
        </button>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5, delay: 2.8 }}
        className="relative z-10 mt-7 max-w-sm font-mono text-[10.5px] leading-relaxed text-bone-mute"
      >
        A 3D cinematic horror experience with sudden visual & audio anomalies. Headphones recommended.
      </motion.p>
    </div>
  );
}
