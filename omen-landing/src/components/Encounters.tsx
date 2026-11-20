import { motion } from "framer-motion";
import { useState } from "react";
import { SectionHead } from "./Reveal";
import { RealisticCobwebs } from "./RealisticCobwebs";
import { playCue } from "../hooks/audio";

type Cue = { t: number; label: string; kind: "audio" | "ui" | "visual" | "chat" };
type Enc = { id: string; name: string; blurb: string; length: number; cues: Cue[] };

const encounters: Enc[] = [
  {
    id: "joined",
    name: "The Bleeding Doll Manifestation",
    length: 20,
    blurb: "A porcelain doll appears in a participant's empty chair. Fresh blood trickles from its eyes.",
    cues: [
      { t: 0, label: "Faint static begins", kind: "audio" },
      { t: 2, label: "Participant list flickers", kind: "ui" },
      { t: 4, label: "Camera switches to empty chair", kind: "ui" },
      { t: 6, label: "Doll head turns toward camera", kind: "visual" },
      { t: 9, label: "Viscous blood runs down cheek", kind: "visual" },
      { t: 12, label: "Distorted music box chime", kind: "audio" },
      { t: 15, label: "OMEN: 'DO NOT BLINK'", kind: "chat" },
      { t: 18, label: "Screen violently tears", kind: "visual" },
      { t: 20, label: "Feed snaps back to normal", kind: "ui" },
    ],
  },
  {
    id: "possessed",
    name: "The Signal Is Possessed",
    length: 14,
    blurb: "The call itself starts to behave wrongly. Camera feeds de-sync and swap faces.",
    cues: [
      { t: 0, label: "Subtle low-frequency hum", kind: "audio" },
      { t: 3, label: "One tile develops static tears", kind: "visual" },
      { t: 6, label: "A silhouette stands behind user", kind: "visual" },
      { t: 8, label: "Room background darkens to void", kind: "ui" },
      { t: 10, label: "OMEN whispers participant's real name", kind: "audio" },
      { t: 12, label: "Shadow vanishes", kind: "visual" },
      { t: 14, label: "All video layers restored", kind: "ui" },
    ],
  },
  {
    id: "watching",
    name: "The Wardrobe Presence",
    length: 18,
    blurb: "Something perches on top of the furniture in the room. And doesn't move.",
    cues: [
      { t: 0, label: "Room tone cuts to dead silence", kind: "audio" },
      { t: 4, label: "Elongated fingers grip top edge", kind: "visual" },
      { t: 8, label: "Rattling breath in left channel", kind: "audio" },
      { t: 12, label: "Head tilts upside down", kind: "visual" },
      { t: 16, label: "Lights pop and die", kind: "visual" },
      { t: 18, label: "Normal lighting returns", kind: "ui" },
    ],
  },
];

const kindColor: Record<Cue["kind"], string> = {
  audio: "bg-wraith",
  ui: "bg-bone-dim",
  visual: "bg-blood-glow",
  chat: "bg-live",
};

export function Encounters() {
  const [active, setActive] = useState(0);
  const [time, setTime] = useState(0);
  const enc = encounters[active];
  const current = [...enc.cues].reverse().find((c) => c.t <= time) ?? enc.cues[0];

  const pick = (i: number) => {
    setActive(i);
    setTime(0);
    playCue("whisper");
  };

  return (
    <section id="encounters" className="relative scroll-mt-24 py-28 md:py-36">
      <RealisticCobwebs position="top-right" opacity={0.6} />

      <div className="container-x relative">
        <div className="mb-4 flex items-center justify-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-blood-glow">
            CHAPTER IV // THE NURSERY OF THE BLEEDING DOLL
          </span>
        </div>

        <SectionHead
          eyebrow="Orchestrated Cinematic Jumpscares"
          title={
            <>
              Scripted like <span className="chroma italic text-blood-glow">cinema.</span>
            </>
          }
          sub="Inside the abandoned nursery, an empty rocking chair sways on its own. OMEN coordinates multi-track audio, visual apparatus, and camera glitches into scripted timeline beats."
        />

        {/* The Bleeding Doll & Self-Rocking Chair Showcase */}
        <div className="mx-auto mb-12 max-w-4xl overflow-hidden rounded-2xl border border-blood-glow/30 bg-[#09080c] p-6 shadow-[0_20px_70px_rgba(0,0,0,0.95)]">
          <div className="grid items-center gap-8 md:grid-cols-[280px_1fr]">
            {/* Bleeding Doll with Real Dripping Blood */}
            <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-amber-900/40 shadow-2xl">
              <img
                src="/palace/possessed-doll.jpg"
                alt="Bleeding Possessed Doll"
                className="h-full w-full object-cover filter brightness-95 contrast-125 hover:scale-105 transition-transform duration-700"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />

              {/* Realistic Animated Arterial Blood Drip down cheek */}
              <motion.div
                className="absolute left-[44%] top-[48%] w-1 rounded-full bg-gradient-to-b from-[#ff3050] via-[#8c0816] to-[#3a0208]"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: [0, 45, 60, 60], opacity: [0, 1, 0.9, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              />

              <span className="absolute bottom-3 left-3 font-mono text-[10px] uppercase tracking-wider text-blood-glow">
                RELIC #09 · OCCULT NURSERY
              </span>
            </div>

            <div className="space-y-4 text-left">
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-bone-mute">
                Physical Horror · Dynamic Cues
              </div>
              <h3 className="font-serif text-3xl text-bone">
                "Her eyes follow the lens. The chair rocks without a breeze."
              </h3>
              <p className="font-sans text-sm text-bone-dim leading-relaxed">
                Rather than generic spam, OMEN executes synchronized timelines. A low frequency thrum pulls the target's attention, the lighting drops, and the entity reveals itself for just a few frames before vanishing.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <span className="rec-dot h-2 w-2 rounded-full bg-blood-glow" />
                <span className="font-mono text-xs uppercase tracking-widest text-blood-glow">
                  LIVE POSSESSION ENGINE READY
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline Scrubber */}
        <div className="mx-auto max-w-4xl">
          <div role="tablist" aria-label="Encounters" className="mb-6 flex flex-wrap justify-center gap-2">
            {encounters.map((e, i) => (
              <button
                key={e.id}
                role="tab"
                aria-selected={i === active}
                onClick={() => pick(i)}
                className={`relative rounded-full px-5 py-2 text-xs font-mono uppercase tracking-wider transition ${
                  i === active ? "text-void bg-bone font-bold" : "text-bone-dim hover:text-bone border border-white/10"
                }`}
              >
                {e.name}
              </button>
            ))}
          </div>

          <div className="glass overflow-hidden rounded-2xl p-6 md:p-10 border border-bone-mute/15">
            <p className="mb-8 text-center font-serif text-2xl italic text-bone-dim md:text-3xl">
              {enc.blurb}
            </p>

            <div className="relative mb-3 h-16">
              <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
              <motion.div
                className="absolute left-0 top-1/2 h-px bg-blood-glow"
                animate={{ width: `${(time / enc.length) * 100}%` }}
                transition={{ duration: 0.25 }}
              />
              {enc.cues.map((c) => (
                <button
                  key={c.t}
                  onClick={() => setTime(c.t)}
                  style={{ left: `${(c.t / enc.length) * 100}%` }}
                  className="group absolute top-1/2 -translate-x-1/2 -translate-y-1/2 p-2"
                >
                  <span
                    className={`block h-3.5 w-3.5 rounded-full border-2 border-void transition group-hover:scale-125 ${
                      kindColor[c.kind]
                    } ${time >= c.t ? "ring-2 ring-blood-glow" : "opacity-60"}`}
                  />
                  <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] text-bone-mute opacity-0 transition group-hover:opacity-100">
                    +{c.t}s
                  </span>
                </button>
              ))}
            </div>

            <input
              type="range"
              min={0}
              max={enc.length}
              step={0.5}
              value={time}
              onChange={(e) => setTime(parseFloat(e.target.value))}
              aria-label="Encounter timeline scrub"
              className="w-full"
            />

            <div className="mt-6 flex items-center justify-between font-mono text-xs text-bone-dim">
              <span className="uppercase text-blood-glow tracking-widest">{current.kind} cue · +{current.t}s</span>
              <span className="font-serif italic text-base text-bone">{current.label}</span>
              <span>{Math.round(time)}s / {enc.length}s</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
