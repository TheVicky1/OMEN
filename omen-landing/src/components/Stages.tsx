import { motion } from "framer-motion";
import { useState } from "react";
import { SectionHead } from "./Reveal";
import { Face } from "./Face";
import { playCue } from "../hooks/audio";

const stages = [
  { n: 1, name: "Unease", effects: ["Faint footsteps in the left ear", "Screen dims by 10%", "One unexplained notification sound"], cue: "steps" as const },
  { n: 2, name: "Paranoia", effects: ["Tile edges bleed red", "Participant names stutter", "A shadow crosses behind someone"], cue: "whisper" as const },
  { n: 3, name: "Breach", effects: ["OMEN joins the call", "A phantom tile appears", "Static creeps across every feed"], cue: "breath" as const },
  { n: 4, name: "Terror", effects: ["Full manifestation", "Synchronised blackout", "Then silence. Then restore."], cue: "sting" as const },
];

function Preview({ stage }: { stage: number }) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-blood/30 bg-ink-900 shadow-[0_0_60px_-10px_rgba(211,18,47,0.35)]">
      <div className="absolute inset-0 transition-all duration-700" style={{ background: `radial-gradient(ellipse at 50% 70%, hsl(215 15% ${stage >= 4 ? 4 : 16 - stage * 2}%), #000 80%)`, filter: stage >= 2 ? "saturate(0.6)" : "none" }} />
      <svg viewBox="0 0 160 120" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <circle cx="80" cy="56" r="17" fill="#23232a" opacity={stage === 4 ? 0.3 : 1} />
        <path d="M36 120C40 88 60 80 80 80C100 80 120 88 124 120Z" fill="#1c1c22" opacity={stage === 4 ? 0.3 : 1} />
      </svg>
      <motion.div className="absolute inset-0 shadow-[inset_0_0_0_0_rgba(255,48,80,0)]" animate={{ boxShadow: `inset 0 0 ${stage * 28}px ${stage * 4}px rgba(255,48,80,${0.08 * stage + (stage >= 2 ? 0.1 : 0)})` }} transition={{ duration: 0.8 }} />
      {stage >= 2 && <div className="static-noise absolute inset-0" style={{ opacity: 0.05 * stage }} />}
      <div className="absolute bottom-2 left-2 rounded bg-black/60 px-2 py-0.5 text-[11px]">{stage >= 2 ? <span className="chroma">Ḣ̷a̵r̶s̸h̷i̴t̶a̵</span> : "Harshita"}</div>
      {stage >= 3 && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: stage === 4 ? 0.95 : 0.55, scale: stage === 4 ? 1.7 : 1 }} transition={{ duration: 1.2 }} className="absolute right-2 top-2 h-[44%] w-[36%] overflow-hidden rounded-md border border-blood-glow/50 bg-black" style={stage === 4 ? { right: "26%", top: "-4%" } : undefined}>
          <Face className="face-jitter h-[130%] w-full contrast-150" />
        </motion.div>
      )}
      {stage === 4 && <div className="absolute inset-0 bg-black/45" />}
    </div>
  );
}

export function Stages() {
  const [s, setS] = useState(1);
  const cur = stages[s - 1];
  const pick = (n: number) => { setS(n); playCue(stages[n - 1].cue); };

  return (
    <section id="stages" className="relative scroll-mt-24 py-14 md:py-18">
      <div className="container-x">
        <SectionHead eyebrow="The director's dial" title={<>Four stages of <span className="chroma italic text-blood-glow">possession.</span></>} sub="The director sets the ceiling. Raise it slowly, or all at once. The target can end it any time." />
        <div className="mx-auto grid max-w-5xl items-center gap-8 md:grid-cols-2">
          <div className="relative p-2">
            <Preview stage={s} />
            <div className="mt-6 flex items-center gap-4">
              <input type="range" min={1} max={4} step={1} value={s} onChange={(e) => pick(Number(e.target.value))} aria-label="Possession stage" className="w-full" />
              <span className="font-mono text-xs text-blood-glow">L{s}</span>
            </div>
          </div>
          <div>
            <div className="mb-6 flex gap-2" role="tablist" aria-label="Stage">
              {stages.map((x) => (
                <button key={x.n} role="tab" aria-selected={s === x.n} onClick={() => pick(x.n)} className={`relative flex-1 rounded-lg border px-2 py-2.5 font-mono text-[10px] uppercase tracking-widest transition ${s === x.n ? "border-blood-glow/70 bg-blood/30 text-bone" : "border-white/10 text-bone-mute hover:text-bone"}`}>
                  {x.n}. {x.name}
                </button>
              ))}
            </div>
            <motion.div key={cur.n} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <h3 className="display text-6xl">{cur.name}</h3>
              <ul className="mt-6 space-y-3">
                {cur.effects.map((e) => (
                  <li key={e} className="flex items-start gap-3 text-[16px] text-bone-dim"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blood-glow" />{e}</li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
