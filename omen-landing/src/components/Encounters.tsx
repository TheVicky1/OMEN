import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  Eye,
  MessageSquare,
  Monitor,
  Play,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { SectionHead } from "./Reveal";

type Cue = {
  t: number;
  label: string;
  kind: "audio" | "ui" | "visual" | "chat";
  detail?: string;
};

type Enc = {
  id: string;
  name: string;
  blurb: string;
  length: number;
  cues: Cue[];
};

const encounters: Enc[] = [
  {
    id: "joined",
    name: "Someone Joined",
    length: 20,
    blurb: "A participant appears who was never invited.",
    cues: [
      { t: 0, label: "Faint static begins", kind: "audio", detail: "Sub-bass rumble at 40Hz gradually fills the audio channel" },
      { t: 2, label: "Participant list flickers", kind: "ui", detail: "Roster stutters; an unassigned UID briefly flashes" },
      { t: 4, label: "OMEN joins the call", kind: "ui", detail: "System chime sounds, but no join request was ever granted" },
      { t: 6, label: "OMEN's tile fades in", kind: "visual", detail: "A pitch-black camera feed materializes without video stream handshake" },
      { t: 9, label: "Breathing, barely audible", kind: "audio", detail: "Binaural human respiration panned directly behind target" },
      { t: 12, label: "A shadow moves inside the tile", kind: "visual", detail: "Pale silhouette shifts toward the lens in the dark feed" },
      { t: 15, label: "OMEN sends a message", kind: "chat", detail: "Direct whisper injected into private meeting chat" },
      { t: 18, label: "Tile disappears", kind: "visual", detail: "Instant cut to black, socket cleanly closed" },
      { t: 20, label: "Meeting restored", kind: "ui", detail: "Full interface latency normalized; no trace in logs" },
    ],
  },
  {
    id: "possessed",
    name: "The Signal Is Possessed",
    length: 14,
    blurb: "The call itself starts to behave wrongly.",
    cues: [
      { t: 0, label: "Subtle audio disturbance", kind: "audio", detail: "Phase cancellation across all active speaker microphones" },
      { t: 3, label: "One tile develops interference", kind: "visual", detail: "CRT scanlines and chromatic distortion target Maya's stream" },
      { t: 6, label: "A silhouette becomes visible", kind: "visual", detail: "Doorway shadow deepens behind the target participant" },
      { t: 8, label: "Background darkens", kind: "ui", detail: "Platform brightness drops 30% across browser viewport" },
      { t: 10, label: "OMEN speaks one line", kind: "audio", detail: "Synthesized phrase transmitted through caller's own audio input" },
      { t: 12, label: "Manifestation fades", kind: "visual", detail: "Flicker frequencies stabilize to 60Hz" },
      { t: 14, label: "All layers restored", kind: "ui", detail: "Meeting telemetry returns to healthy state" },
    ],
  },
  {
    id: "watching",
    name: "The Watching Presence",
    length: 18,
    blurb: "Something stands at the edge of the screen. And doesn't move.",
    cues: [
      { t: 0, label: "Room tone drops", kind: "audio", detail: "Ambient silence; room reverb abruptly cuts out" },
      { t: 4, label: "Peripheral shadow at the edge", kind: "visual", detail: "Dark mass enters frame corner, barely noticeable on glance" },
      { t: 8, label: "Footsteps, panned left", kind: "audio", detail: "Heavy creaks on floorboards localized 3 feet to the left" },
      { t: 12, label: "A still figure holds position", kind: "visual", detail: "Motion tracker registers no movement, yet pixels are altered" },
      { t: 16, label: "It is gone", kind: "visual", detail: "Frame tears once and reveals empty space behind" },
      { t: 18, label: "Interface returns", kind: "ui", detail: "Standard UI chrome unfreezes" },
    ],
  },
];

const kindMeta: Record<
  Cue["kind"],
  { label: string; icon: typeof Volume2; color: string; border: string; glow: string }
> = {
  audio: {
    label: "AUDIO CUE",
    icon: Volume2,
    color: "text-[#60a5fa]",
    border: "border-[#60a5fa]/40",
    glow: "rgba(96,165,250,0.4)",
  },
  ui: {
    label: "UI DISTORTION",
    icon: Monitor,
    color: "text-[#a3e635]",
    border: "border-[#a3e635]/40",
    glow: "rgba(163,230,53,0.4)",
  },
  visual: {
    label: "VISUAL PHANTOM",
    icon: Eye,
    color: "text-[#ff122f]",
    border: "border-[#ff122f]/50",
    glow: "rgba(255,18,47,0.5)",
  },
  chat: {
    label: "OCCULT CHAT",
    icon: MessageSquare,
    color: "text-[#f59e0b]",
    border: "border-[#f59e0b]/40",
    glow: "rgba(245,158,11,0.4)",
  },
};

export function Encounters() {
  const [active, setActive] = useState(0);
  const [activeCueIdx, setActiveCueIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const enc = encounters[active];
  const current = enc.cues[activeCueIdx] ?? enc.cues[0];
  const meta = kindMeta[current.kind];

  const pickEncounter = (i: number) => {
    setActive(i);
    setActiveCueIdx(0);
    setIsPlaying(false);
  };

  // Auto-play timeline simulation
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setActiveCueIdx((prev) => {
        if (prev >= enc.cues.length - 1) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1800);
    return () => clearInterval(interval);
  }, [isPlaying, enc.cues.length]);

  return (
    <section id="encounters" className="relative scroll-mt-24 py-16 md:py-24">
      <div className="container-x">
        <SectionHead
          eyebrow="Encounters"
          title={
            <>
              Scripted like <span className="italic text-blood-glow">cinema.</span>
            </>
          }
        />

        {/* Encounter Switcher Tabs */}
        <div className="mt-8 flex flex-wrap justify-center gap-2.5" role="tablist">
          {encounters.map((e, i) => (
            <button
              key={e.id}
              role="tab"
              aria-selected={i === active}
              onClick={() => pickEncounter(i)}
              className={`relative rounded-full px-5 py-2 text-sm font-medium transition duration-300 ${
                i === active
                  ? "text-bone shadow-[0_0_20px_rgba(211,18,47,0.35)] border border-blood-glow/60 bg-blood/25"
                  : "text-bone-mute hover:text-bone border border-white/10 hover:border-white/20 bg-black/40 backdrop-blur"
              }`}
            >
              <span>{e.name}</span>
            </button>
          ))}
        </div>

        {/* Narrative Blurb - Frameless & Prominent */}
        <div className="mt-8 text-center">
          <p className="font-serif text-2xl italic text-bone md:text-3xl drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)] max-w-2xl mx-auto">
            "{enc.blurb}"
          </p>
        </div>

        {/* ── Active Incident Beat Spotlight (Frameless, Atmospheric) ── */}
        <div className="relative mt-8 flex flex-col items-center">
          {/* Subtle soft backdrop glow without any rigid box */}
          <div
            className="pointer-events-none absolute -inset-10 -z-10 blur-3xl opacity-30 transition-all duration-700"
            style={{
              background: `radial-gradient(ellipse at 50% 50%, ${meta.glow}, transparent 70%)`,
            }}
          />

          {/* Active Cue Spotlight Header */}
          <div className="flex items-center gap-3">
            <span className={`flex items-center gap-1.5 font-ibm text-xs uppercase tracking-widest font-bold ${meta.color}`}>
              <meta.icon size={14} className="animate-pulse" />
              {meta.label} · T+{current.t}S
            </span>
            <span className="text-white/20">|</span>
            <span className="font-mono text-xs text-bone-mute">
              CUE {activeCueIdx + 1} OF {enc.cues.length}
            </span>
          </div>

          <motion.h4
            key={current.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-2 text-2xl md:text-4xl font-serif font-bold text-bone drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] text-center"
          >
            {current.label}
          </motion.h4>

          {current.detail && (
            <p className="mt-2 text-sm text-bone-dim/80 max-w-xl text-center font-light leading-relaxed">
              {current.detail}
            </p>
          )}

          {/* Dynamic Audio Visualizer Bar Simulation */}
          <div className="mt-6 flex items-center justify-center gap-1.5 h-8">
            {Array.from({ length: 24 }).map((_, i) => {
              const h = Math.sin((i + activeCueIdx * 3) * 0.7) * 50 + 50;
              return (
                <motion.span
                  key={i}
                  className="w-1 rounded-full bg-blood-glow/60"
                  animate={{
                    height: `${Math.max(4, h * 0.28)}px`,
                    opacity: isPlaying ? [0.4, 1, 0.4] : 0.6,
                  }}
                  transition={{
                    duration: 0.4,
                    repeat: isPlaying ? Infinity : 0,
                    delay: i * 0.02,
                  }}
                />
              );
            })}
          </div>

          {/* Timeline Playback Controls */}
          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs font-mono uppercase tracking-wider text-bone hover:border-white/40 hover:bg-white/10 transition backdrop-blur"
            >
              <Play size={12} className={isPlaying ? "text-blood-glow fill-blood-glow" : ""} />
              <span>{isPlaying ? "Pause Timeline" : "Play Sequence"}</span>
            </button>
            <button
              onClick={() => {
                setActiveCueIdx(0);
                setIsPlaying(false);
              }}
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs font-mono text-bone-mute hover:text-bone hover:border-white/25 transition backdrop-blur"
              aria-label="Reset encounter timeline"
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* ── Chronological Incident Beatboard (Replacing Weird Line Wire) ── */}
        <div className="mt-12">
          <div className="mb-4 flex items-center justify-between px-2">
            <span className="font-omen text-[11px] uppercase tracking-[0.25em] text-bone-mute font-semibold">
              Director's Incident Sequence
            </span>
            <span className="font-mono text-[11px] text-bone-mute">
              Click any beat to trigger cue
            </span>
          </div>

          {/* Sequential Beat Cards Grid - Frameless, Transparent, Prominent */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-9">
            {enc.cues.map((cue, idx) => {
              const isSelected = idx === activeCueIdx;
              const cueMeta = kindMeta[cue.kind];
              const CueIcon = cueMeta.icon;

              return (
                <button
                  key={cue.t + cue.label}
                  onClick={() => {
                    setActiveCueIdx(idx);
                    setIsPlaying(false);
                  }}
                  className={`group relative flex flex-col justify-between rounded-xl p-3 text-left transition duration-300 backdrop-blur-sm ${
                    isSelected
                      ? `border ${cueMeta.border} bg-black/75`
                      : "border border-white/[0.08] bg-black/40 hover:border-white/25 hover:bg-black/60"
                  }`}
                  style={isSelected ? { boxShadow: `0 0 24px ${cueMeta.glow}` } : undefined}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-[11px] text-bone-mute group-hover:text-bone">
                        +{cue.t}s
                      </span>
                      <CueIcon
                        size={13}
                        className={`transition-colors ${
                          isSelected ? cueMeta.color : "text-bone-dim/40 group-hover:text-bone"
                        }`}
                      />
                    </div>
                    <p
                      className={`text-xs font-medium leading-snug line-clamp-2 transition-colors ${
                        isSelected ? "text-bone font-semibold" : "text-bone-dim group-hover:text-bone"
                      }`}
                    >
                      {cue.label}
                    </p>
                  </div>

                  {/* Bottom indicator strip */}
                  <div
                    className={`mt-3 h-1 w-full rounded-full transition-all duration-300 ${
                      isSelected ? "bg-blood-glow shadow-[0_0_8px_#ff122f]" : "bg-white/10 group-hover:bg-white/20"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
