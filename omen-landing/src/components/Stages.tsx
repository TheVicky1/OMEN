import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Flame, Radio } from "lucide-react";
import { SectionHead } from "./Reveal";
import { playCue } from "../hooks/audio";

const stages = [
  {
    n: 1,
    name: "Unease",
    tagline: "The boundary begins to thin",
    effects: [
      "Faint footsteps in the left ear channel",
      "Feed luminosity dims by 12%",
      "Single unexplained UI notification sound",
    ],
    cue: "steps" as const,
    intensity: "LOW",
  },
  {
    n: 2,
    name: "Paranoia",
    tagline: "Doubt settles into the room",
    effects: [
      "Tile edges bleed crimson chromatic fringe",
      "Participant names stutter and flicker",
      "A peripheral shadow crosses behind the door",
    ],
    cue: "whisper" as const,
    intensity: "MED",
  },
  {
    n: 3,
    name: "Breach",
    tagline: "An uninvited presence crosses over",
    effects: [
      "OMEN joins the call without invitation",
      "A phantom participant tile materializes",
      "Static creeps across every audio & video feed",
    ],
    cue: "breath" as const,
    intensity: "HIGH",
  },
  {
    n: 4,
    name: "Terror",
    tagline: "Total reality synchronization",
    effects: [
      "Full audio-visual entity manifestation",
      "Synchronised blackout across all screens",
      "Dead silence. Then immediate clean restore.",
    ],
    cue: "sting" as const,
    intensity: "MAX",
  },
];

function MonitorFeed({ stage }: { stage: number }) {
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10 bg-black/60 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.95)] backdrop-blur-md">
      {/* Dynamic ambient backlight reacting to stage */}
      <motion.div
        className="pointer-events-none absolute -inset-6 -z-10 blur-2xl"
        animate={{
          opacity: stage >= 3 ? 0.75 : 0.35,
          background:
            stage === 4
              ? "radial-gradient(circle at 50% 50%, rgba(255,18,47,0.55), transparent 70%)"
              : stage === 3
              ? "radial-gradient(circle at 50% 50%, rgba(181,43,60,0.4), transparent 70%)"
              : "radial-gradient(circle at 50% 50%, rgba(90,80,100,0.25), transparent 70%)",
        }}
        transition={{ duration: 0.6 }}
      />

      {/* Camera Feed Image (Photorealistic Horror Webcam) */}
      <div className="relative h-full w-full overflow-hidden">
        <img
          src="/simulator/harshita.jpg"
          alt="Maya - Target Feed"
          className={`h-full w-full object-cover transition-all duration-700 ${
            stage === 1
              ? "brightness-95 contrast-105"
              : stage === 2
              ? "brightness-75 contrast-125 saturate-75"
              : stage === 3
              ? "brightness-50 contrast-140 saturate-50 blur-[0.4px]"
              : "brightness-[0.25] contrast-150 saturate-0"
          }`}
        />

        {/* Supernatural Shadow Silhouette in Doorway (Stages 2 & 3) */}
        {stage >= 2 && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{
              opacity: stage === 2 ? 0.45 : stage === 3 ? 0.85 : 0.2,
              scale: stage >= 3 ? 1.08 : 1.0,
            }}
            transition={{ duration: 0.8 }}
            className="pointer-events-none absolute right-[10%] top-[8%] bottom-[8%] w-[24%]"
          >
            <svg viewBox="0 0 60 120" className="h-full w-full" preserveAspectRatio="xMidYMax meet">
              <circle cx="30" cy="24" r="9" fill="#000" />
              <path d="M 10 120 C 14 55, 18 44, 30 44 C 42 44, 46 55, 50 120 Z" fill="#000" />
              {stage >= 3 && (
                <>
                  <circle cx="27" cy="24" r="1.5" fill="#ff122f" className="animate-pulse" />
                  <circle cx="33" cy="24" r="1.5" fill="#ff122f" className="animate-pulse" />
                </>
              )}
            </svg>
          </motion.div>
        )}

        {/* Full OMEN Manifestation on Terror (Stage 4) */}
        <AnimatePresence>
          {stage === 4 && (
            <motion.div
              initial={{ opacity: 0, scale: 1.15 }}
              animate={{ opacity: 0.94, scale: 1.02 }}
              exit={{ opacity: 0, scale: 1.08 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden bg-black/40"
            >
              <img
                src="/simulator/omen-entity.jpg"
                alt="Full OMEN Manifestation"
                className="h-full w-full object-cover brightness-105 contrast-135 filter drop-shadow-[0_0_40px_rgba(255,18,47,0.8)]"
              />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="absolute left-[45.2%] top-[40.5%] h-2.5 w-2.5 rounded-full bg-[#ff122f] shadow-[0_0_15px_#ff122f] animate-ping" />
                <span className="absolute right-[45.2%] top-[40.5%] h-2.5 w-2.5 rounded-full bg-[#ff122f] shadow-[0_0_15px_#ff122f] animate-ping" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Static noise & scanlines scaling with stage */}
        <div
          className="static-noise pointer-events-none absolute inset-0"
          style={{ opacity: 0.04 * stage + (stage === 4 ? 0.35 : 0) }}
        />
        <div className="scanlines pointer-events-none absolute inset-0 opacity-40" />

        {/* Crimson Vignette Border */}
        <motion.div
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          animate={{
            boxShadow:
              stage === 4
                ? "inset 0 0 50px 15px rgba(255,18,47,0.7)"
                : stage === 3
                ? "inset 0 0 35px 8px rgba(181,43,60,0.5)"
                : stage === 2
                ? "inset 0 0 20px 4px rgba(181,43,60,0.3)"
                : "inset 0 0 10px 0px rgba(0,0,0,0.6)",
          }}
        />

        {/* HUD Camera Header */}
        <div className="absolute left-3 top-3 right-3 flex items-center justify-between text-[11px] font-ibm">
          <div className="flex items-center gap-2 rounded-full bg-black/60 px-2.5 py-1 backdrop-blur border border-white/10">
            <span
              className={`h-2 w-2 rounded-full ${
                stage === 4 ? "bg-[#ff122f] animate-ping" : "bg-live animate-pulse"
              }`}
            />
            <span className="text-[#E8DFD4] tracking-wider uppercase">
              {stage === 4 ? "SIGNAL SEVERED" : "CAM 02 // TARGET"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-bone-mute backdrop-blur border border-white/10">
            <Radio size={12} className={stage >= 3 ? "text-blood-glow animate-pulse" : "text-bone-mute"} />
            <span>03:14 AM</span>
          </div>
        </div>

        {/* HUD Participant Nameplate */}
        <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded bg-black/75 px-2.5 py-1 text-xs font-ibm backdrop-blur border border-white/10">
          <span className="text-bone">
            {stage === 1 ? "Maya" : stage === 2 ? "M̶a̴y̵a̶" : stage === 3 ? "M̸a̴y̷a̶ (BREACH)" : "O̴M̴E̴N̴"}
          </span>
          <span className="text-[10px] text-bone-mute font-mono">
            {stage === 4 ? "STAGE: TERROR" : `LVL 0${stage}`}
          </span>
        </div>
      </div>
    </div>
  );
}

export function Stages() {
  const [s, setS] = useState(1);
  const cur = stages[s - 1];

  const pick = (n: number) => {
    setS(n);
    playCue(stages[n - 1].cue);
  };

  return (
    <section id="stages" className="relative scroll-mt-24 py-16 md:py-24">
      <div className="container-x">
        <SectionHead
          eyebrow="The Director's Dial"
          title={
            <>
              Four stages of <span className="chroma italic text-blood-glow">possession.</span>
            </>
          }
        />

        <div className="mx-auto mt-8 grid max-w-5xl items-center gap-8 lg:grid-cols-2 lg:gap-14">
          {/* Left Column: Frameless Cinematic Monitor Feed */}
          <div className="relative">
            <MonitorFeed stage={s} />

            {/* Tactile Stage Selector Track (Replacing Clunky Slider) */}
            <div className="mt-6 flex items-center justify-between gap-2 px-1">
              {stages.map((x) => {
                const isActive = s === x.n;
                const isPassed = s >= x.n;
                return (
                  <button
                    key={x.n}
                    onClick={() => pick(x.n)}
                    className="group relative flex flex-1 flex-col items-center gap-1.5 py-2 transition"
                    aria-label={`Select Stage ${x.n}: ${x.name}`}
                  >
                    {/* Connecting track line */}
                    <div
                      className={`h-1.5 w-full rounded-full transition-all duration-300 ${
                        isActive
                          ? "bg-blood-glow shadow-[0_0_12px_#ff122f]"
                          : isPassed
                          ? "bg-blood/60"
                          : "bg-white/10 group-hover:bg-white/20"
                      }`}
                    />
                    <div className="flex items-center gap-1">
                      {isActive && <Flame size={12} className="text-blood-glow animate-pulse" />}
                      <span
                        className={`font-ibm text-[11px] font-bold tracking-wider uppercase transition-colors ${
                          isActive
                            ? "text-blood-glow"
                            : isPassed
                            ? "text-bone"
                            : "text-bone-mute group-hover:text-bone"
                        }`}
                      >
                        L{x.n} {x.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Stage Description & Effects */}
          <div className="relative py-2">
            {/* Quick-switch stage tabs */}
            <div className="mb-6 flex gap-2" role="tablist" aria-label="Possession Stage">
              {stages.map((x) => (
                <button
                  key={x.n}
                  role="tab"
                  aria-selected={s === x.n}
                  onClick={() => pick(x.n)}
                  className={`relative flex-1 rounded-full px-3 py-2 font-mono text-[11px] uppercase tracking-wider transition ${
                    s === x.n
                      ? "bg-blood/30 text-blood-glow border border-blood-glow/60 shadow-[0_0_15px_rgba(211,18,47,0.3)]"
                      : "border border-white/10 text-bone-mute hover:border-white/20 hover:text-bone"
                  }`}
                >
                  {x.n}. {x.name}
                </button>
              ))}
            </div>

            {/* Stage Details */}
            <motion.div
              key={cur.n}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="flex items-center gap-3">
                <span className="font-omen text-xs uppercase tracking-[0.25em] text-blood-glow">
                  STAGE 0{cur.n} // {cur.intensity} THREAT
                </span>
              </div>

              <h3 className="font-serif text-5xl font-bold uppercase tracking-tight text-bone md:text-6xl mt-2 drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)]">
                {cur.name}
              </h3>
              <p className="mt-2 text-base italic text-bone-dim font-serif">
                "{cur.tagline}"
              </p>

              <ul className="mt-8 space-y-4">
                {cur.effects.map((e, idx) => (
                  <motion.li
                    key={e}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.08, duration: 0.4 }}
                    className="flex items-start gap-3.5 text-[15px] text-bone-dim"
                  >
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blood-glow shadow-[0_0_8px_#ff122f]" />
                    <span className="leading-snug drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)]">{e}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
