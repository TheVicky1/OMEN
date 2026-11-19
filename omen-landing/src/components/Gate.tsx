import { motion } from "framer-motion";
import { WatchingEyes } from "./WatchingEyes";

export type EntryMode = "full" | "calm";

const ease = [0.16, 1, 0.3, 1] as const;

export function Gate({ onEnter }: { onEnter: (m: EntryMode) => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-void px-6 text-center">
      <div aria-hidden className="vignette pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 20%, rgba(0,0,0,0.95) 85%)" }} />
      <div aria-hidden className="static-noise pointer-events-none absolute inset-0 opacity-[0.07]" />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(211,18,47,0.35),transparent_65%)]" />

      <WatchingEyes idleMs={3200} className="absolute left-1/2 top-[18%] h-24 w-72 -translate-x-1/2 md:h-32 md:w-96" />

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2, delay: 0.4 }} className="mb-6 font-mono text-[11px] uppercase tracking-[0.35em] text-blood-glow">
        <span className="rec-dot mr-2 inline-block h-1.5 w-1.5 rounded-full bg-blood-glow align-middle" />
        Signal acquired
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, filter: "blur(14px)", letterSpacing: "0.5em" }}
        animate={{ opacity: 1, filter: "blur(0px)", letterSpacing: "0.12em" }}
        transition={{ duration: 2.4, delay: 0.7, ease }}
        className="flicker font-serif text-[clamp(4.5rem,18vw,12rem)] leading-none text-bone chroma"
      >
        OMEN
      </motion.h1>

      <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.4, delay: 2.2, ease }} className="mt-8 max-w-md font-serif text-2xl italic text-bone-dim md:text-3xl">
        Someone is already waiting inside.
      </motion.p>

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, delay: 3, ease }} className="mt-12 flex flex-col items-center gap-3 sm:flex-row">
        <button
          onClick={() => onEnter("full")}
          className="group relative rounded-full border border-blood-glow/60 bg-blood/25 px-8 py-3.5 text-sm font-medium tracking-wide text-bone transition hover:bg-blood/50 hover:shadow-[0_0_50px_-5px_rgba(255,48,80,0.6)]"
        >
          Enter · full horror
          <span className="ml-2 font-mono text-[10px] uppercase tracking-widest text-blood-glow">sound on</span>
        </button>
        <button onClick={() => onEnter("calm")} className="rounded-full border border-white/15 px-8 py-3.5 text-sm text-bone-dim transition hover:border-white/40 hover:text-bone">
          Enter · calm mode
        </button>
      </motion.div>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.5, delay: 3.6 }} className="mt-8 max-w-sm font-mono text-[10.5px] leading-relaxed text-bone-mute">
        Contains sudden loud sounds, dark and disturbing imagery and flashing light. Headphones recommended.
        Calm mode removes every sudden effect.
      </motion.p>
    </div>
  );
}
