import { motion } from "framer-motion";
import { useState } from "react";
import { SectionHead } from "./Reveal";

type Cue = { t: number; label: string; kind: "audio" | "ui" | "visual" | "chat" };
type Enc = { id: string; name: string; blurb: string; length: number; cues: Cue[] };

const encounters: Enc[] = [
  {
    id: "joined", name: "Someone Joined", length: 20,
    blurb: "A participant appears who was never invited.",
    cues: [
      { t: 0, label: "Faint static begins", kind: "audio" },
      { t: 2, label: "Participant list flickers", kind: "ui" },
      { t: 4, label: "OMEN joins the call", kind: "ui" },
      { t: 6, label: "OMEN's tile fades in", kind: "visual" },
      { t: 9, label: "Breathing, barely audible", kind: "audio" },
      { t: 12, label: "A shadow moves inside the tile", kind: "visual" },
      { t: 15, label: "OMEN sends a message", kind: "chat" },
      { t: 18, label: "Tile disappears", kind: "visual" },
      { t: 20, label: "Meeting restored", kind: "ui" },
    ],
  },
  {
    id: "possessed", name: "The Signal Is Possessed", length: 14,
    blurb: "The call itself starts to behave wrongly.",
    cues: [
      { t: 0, label: "Subtle audio disturbance", kind: "audio" },
      { t: 3, label: "One tile develops interference", kind: "visual" },
      { t: 6, label: "A silhouette becomes visible", kind: "visual" },
      { t: 8, label: "Background darkens", kind: "ui" },
      { t: 10, label: "OMEN speaks one line", kind: "audio" },
      { t: 12, label: "Manifestation fades", kind: "visual" },
      { t: 14, label: "All layers restored", kind: "ui" },
    ],
  },
  {
    id: "watching", name: "The Watching Presence", length: 18,
    blurb: "Something stands at the edge of the screen. And doesn't move.",
    cues: [
      { t: 0, label: "Room tone drops", kind: "audio" },
      { t: 4, label: "Peripheral shadow at the edge", kind: "visual" },
      { t: 8, label: "Footsteps, panned left", kind: "audio" },
      { t: 12, label: "A still figure holds position", kind: "visual" },
      { t: 16, label: "It is gone", kind: "visual" },
      { t: 18, label: "Interface returns", kind: "ui" },
    ],
  },
];

const kindColor: Record<Cue["kind"], string> = {
  audio: "bg-wraith", ui: "bg-bone-dim", visual: "bg-blood-glow", chat: "bg-live",
};

export function Encounters() {
  const [active, setActive] = useState(0);
  const [time, setTime] = useState(0);
  const enc = encounters[active];
  const current = [...enc.cues].reverse().find((c) => c.t <= time) ?? enc.cues[0];

  const pick = (i: number) => { setActive(i); setTime(0); };

  return (
    <section id="encounters" className="scroll-mt-24 py-28 md:py-36">
      <div className="container-x">
        <SectionHead
          eyebrow="Encounters"
          title={<>Scripted like <span className="italic text-blood-glow">cinema.</span></>}
          sub="Each encounter is a timeline of coordinated cues, with sound, interface and apparition working together. Scrub through one."
        />
        <div className="mx-auto max-w-4xl">
          <div role="tablist" aria-label="Encounters" className="mb-6 flex flex-wrap justify-center gap-2">
            {encounters.map((e, i) => (
              <button
                key={e.id} role="tab" aria-selected={i === active} onClick={() => pick(i)}
                className={`relative rounded-full px-5 py-2 text-sm transition ${i === active ? "text-void" : "text-bone-dim hover:text-bone"}`}
              >
                {i === active && <motion.span layoutId="enc-pill" className="absolute inset-0 rounded-full bg-bone" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <span className="relative">{e.name}</span>
              </button>
            ))}
          </div>

          <div className="halo-panel relative overflow-hidden p-6 md:p-10">
            <p className="mb-8 text-center font-serif text-2xl italic text-bone-dim md:text-3xl">{enc.blurb}</p>

            <div className="relative mb-3 h-16">
              <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
              <motion.div className="absolute left-0 top-1/2 h-px bg-blood-glow" animate={{ width: `${(time / enc.length) * 100}%` }} transition={{ duration: 0.25 }} />
              {enc.cues.map((c) => (
                <button
                  key={c.t + c.label}
                  onClick={() => setTime(c.t)}
                  aria-label={`${c.t} seconds: ${c.label}`}
                  className="group absolute top-1/2 -translate-x-1/2 -translate-y-1/2 p-2"
                  style={{ left: `${(c.t / enc.length) * 100}%` }}
                >
                  <span className={`block h-2.5 w-2.5 rounded-full ring-4 ring-ink-900 transition-transform group-hover:scale-150 ${kindColor[c.kind]} ${c.t <= time ? "opacity-100" : "opacity-35"}`} />
                </button>
              ))}
            </div>
            <input
              type="range" min={0} max={enc.length} step={0.5} value={time}
              onChange={(e) => setTime(Number(e.target.value))}
              aria-label="Scrub encounter timeline"
              className="w-full accent-[#d3122f]"
            />
            <div className="mt-1 flex justify-between font-mono text-[11px] text-bone-mute"><span>0s</span><span>{enc.length}s</span></div>

            <div className="mt-8 flex min-h-[72px] flex-col items-center justify-center text-center" aria-live="polite">
              <motion.div key={current.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-bone-mute">{current.kind} · t+{current.t}s</p>
                <p className="mt-2 text-xl tracking-tight md:text-2xl">{current.label}</p>
              </motion.div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-5 font-mono text-[10px] uppercase tracking-widest text-bone-mute">
              {(Object.keys(kindColor) as Cue["kind"][]).map((k) => (
                <span key={k} className="flex items-center gap-2"><i className={`h-2 w-2 rounded-full ${kindColor[k]}`} />{k}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
