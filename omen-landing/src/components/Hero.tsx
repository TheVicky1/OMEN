import { motion } from "framer-motion";
import { ArrowRight, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { WatchingEyes } from "./WatchingEyes";
import { OmenTypography } from "./OmenTypography";
import { jumpscaresAllowed } from "../hooks/fx";
import { playCue } from "../hooks/audio";

const ease = [0.16, 1, 0.3, 1] as const;
const words = ["The", "meeting", "was", "never"];
const alts = ["WE ARE INSIDE YOUR CALL", "LOOK BEHIND YOU", "DO NOT TURN OFF YOUR WEBCAM", "YOU WERE NEVER ALONE", "WHO ARE YOU TALKING TO?"];

export function Hero() {
  const [alt, setAlt] = useState<string | null>(null);

  // A single brief corruption every 7–12s (one-shot, never a strobe).
  useEffect(() => {
    if (!jumpscaresAllowed()) return;
    let t = 0;
    let i = 0;
    const loop = () => {
      t = window.setTimeout(() => {
        setAlt(alts[i++ % alts.length]);
        playCue("static");
        t = window.setTimeout(() => { setAlt(null); loop(); }, 260);
      }, 7000 + Math.random() * 5000);
    };
    t = window.setTimeout(loop, 3500);
    return () => clearTimeout(t);
  }, []);

  return (
    <section id="top" className="relative flex min-h-[100svh] items-center overflow-hidden pt-28">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 50% at 50% 42%, rgba(211,18,47,0.28), transparent 70%)" }} />
      <div aria-hidden className="static-noise pointer-events-none absolute inset-0 opacity-[0.045]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage: "linear-gradient(rgba(230,225,214,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(230,225,214,0.04) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 40%, #000 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 40%, #000 20%, transparent 75%)",
        }}
      />
      <div aria-hidden className="vignette pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.9) 100%)" }} />

      <WatchingEyes className="absolute left-1/2 top-[9%] h-16 w-56 -translate-x-1/2 opacity-80 md:top-[11%] md:h-20 md:w-72" />

      <div className="container-x relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease }}
          className="mx-auto mb-7 inline-flex items-center gap-2.5 rounded-full border border-blood-glow/30 bg-blood/10 py-1.5 pl-3 pr-4"
        >
          <span className="rec-dot h-2 w-2 rounded-full bg-blood-glow" />
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-bone-dim">Kiroween 2026 · Something is watching</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, filter: "blur(6px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 1.2, delay: 0.3, ease }}
          className="mx-auto mb-6 flex justify-center"
        >
          <OmenTypography className="max-w-[280px] md:max-w-[360px]" />
        </motion.div>

        <div className="relative">
          <h1 className="display mx-auto max-w-5xl text-[clamp(3.4rem,10vw,8.6rem)]" style={{ visibility: alt ? "hidden" : "visible" }}>
            {words.map((w, i) => (
              <span key={w} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span className="inline-block pr-[0.22em]" initial={{ y: "110%", rotate: 3 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 1.1, delay: 0.35 + i * 0.09, ease }}>
                  {w}
                </motion.span>
              </span>
            ))}
            <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
              <motion.span className="chroma inline-block italic text-blood-glow" initial={{ y: "110%", rotate: 3 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 1.2, delay: 0.75, ease }}>
                private.
              </motion.span>
            </span>
          </h1>
          {alt && (
            <div aria-hidden className="text-tear absolute inset-0 grid place-items-center">
              <span className="chroma bg-black px-4 font-mono text-[clamp(1.6rem,5.2vw,4.4rem)] font-semibold uppercase tracking-[0.08em] text-blood-glow">{alt}</span>
            </div>
          )}
        </div>

        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 1.1, ease }} className="mx-auto mt-9 max-w-2xl text-lg leading-relaxed text-bone-dim md:text-xl">
          A real video meeting platform for friends, with something that can join the call. One of you secretly directs the haunting.
          Everyone else only knows that <span className="text-bone">someone else is in the call.</span>
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 1.3, ease }} className="mt-11 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href="#join" className="btn-primary group">
            Get early access <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </a>
          <a href="#experience" className="btn-ghost"><Play size={14} /> Try the haunting</a>
        </motion.div>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.7 }} className="mt-8 font-mono text-[11px] uppercase tracking-[0.2em] text-bone-mute">
          Opt-in horror · No downloads · Guests join by link
        </motion.p>
      </div>

      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-void to-transparent" />
    </section>
  );
}
