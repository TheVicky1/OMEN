import { motion } from "framer-motion";
import { WatchingEyes } from "./WatchingEyes";
import { OmenTypography } from "./OmenTypography";

export type EntryMode = "full" | "calm";

const ease = [0.16, 1, 0.3, 1] as const;

export function Gate({ onEnter }: { onEnter: (m: EntryMode) => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-black px-6 text-center select-none">
      {/* Abyssal Black Ambient Vignette */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(120, 4, 14, 0.22) 0%, rgba(15, 0, 3, 0.7) 48%, #000000 88%)",
        }}
      />
      <div
        aria-hidden
        className="static-noise pointer-events-none absolute inset-0 opacity-[0.035]"
      />

      <WatchingEyes
        className="absolute left-1/2 top-[12%] h-20 w-64 -translate-x-1/2 opacity-75 md:h-26 md:w-80"
      />

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6, delay: 0.2 }}
        className="mb-6 font-mono text-[11px] uppercase tracking-[0.4em] text-blood-glow"
      >
        <span className="rec-dot mr-2 inline-block h-1.5 w-1.5 rounded-full bg-blood-glow align-middle" />
        Signal acquired
      </motion.p>

      {/* Stylized OMEN Typography - No Image Artifacts & No Red Line */}
      <motion.div
        initial={{ opacity: 0, filter: "blur(12px)", scale: 0.95 }}
        animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
        transition={{ duration: 2.2, delay: 0.5, ease }}
        className="my-3 w-full max-w-[620px]"
      >
        <OmenTypography />
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.4, delay: 1.8, ease }}
        className="mt-6 max-w-md font-serif text-2xl italic text-bone-dim md:text-3xl"
      >
        Someone is already waiting inside.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, delay: 2.4, ease }}
        className="mt-10 flex flex-col items-center gap-3.5 sm:flex-row"
      >
        <button
          onClick={() => onEnter("full")}
          className="group relative rounded-full border border-blood/70 bg-blood/20 px-9 py-3.5 font-omen text-xs font-bold uppercase tracking-[0.16em] text-bone transition hover:bg-blood/45 hover:shadow-[0_0_50px_-5px_rgba(211,18,47,0.7)]"
        >
          Enter · full horror
          <span className="ml-2 font-mono text-[10px] uppercase tracking-widest text-blood-glow">
            sound on
          </span>
        </button>
        <button
          onClick={() => onEnter("calm")}
          className="rounded-full border border-white/10 px-8 py-3.5 font-omen text-xs uppercase tracking-[0.16em] text-bone-dim transition hover:border-white/30 hover:text-bone"
        >
          Enter · calm mode
        </button>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5, delay: 3.0 }}
        className="mt-8 max-w-sm font-mono text-[10.5px] leading-relaxed text-bone-mute"
      >
        Contains sudden loud sounds, dark and disturbing imagery and flashing light. Headphones recommended.
        Calm mode removes every sudden effect.
      </motion.p>
    </div>
  );
}
