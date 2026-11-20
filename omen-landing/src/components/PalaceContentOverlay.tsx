import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Play, Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import { OmenTypography } from "./OmenTypography";
import { Simulator } from "./Simulator";
import { IncidentArchive } from "./IncidentArchive";
import { Encounters } from "./Encounters";
import { OmenTerminal } from "./OmenTerminal";
import { Safety } from "./Safety";
import { FAQ } from "./FAQ";
import { FinalCTA, Footer } from "./FinalCTA";
import { isAmbienceOn, setAmbience } from "../hooks/audio";

interface PalaceOverlayProps {
  progress: number;
  roomIndex: number;
}

const ROOM_NAMES = [
  "SCENE 01: THE APPROACH",
  "SCENE 02: THE OUTER GATES",
  "SCENE 03: THE COURTYARD",
  "SCENE 04: THE GRAND FOYER",
  "SCENE 05: GALLERY OF PORTRAITS",
  "SCENE 06: COMMUNICATION CHAMBER",
  "SCENE 07: THE POSSESSION NURSERY",
  "SCENE 08: THE OCCULT CRYPT",
  "SCENE 09: THE THRONE HALL",
];

export function PalaceContentOverlay({ progress, roomIndex }: PalaceOverlayProps) {
  const [sound, setSound] = useState(isAmbienceOn());

  const toggleSound = () => {
    const next = !sound;
    if (setAmbience(next)) setSound(next);
  };

  const jumpToProgress = (targetProgress: number) => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: targetProgress * maxScroll, behavior: "smooth" });
  };

  return (
    <div className="relative z-10 w-full">
      {/* ── Fixed Persistent Cinematic Header & Navigation ── */}
      <header className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-6 py-4 backdrop-blur-sm bg-black/40 border-b border-white/[0.06]">
        <div className="flex items-center gap-3">
          <span className="font-omen text-sm font-bold tracking-[0.2em] text-bone">OMEN</span>
          <span className="hidden md:inline-block h-3 w-px bg-white/20" />
          <span className="hidden md:inline-block font-mono text-[10px] uppercase tracking-[0.2em] text-blood-glow">
            {ROOM_NAMES[roomIndex]}
          </span>
        </div>

        {/* Palace Room Quick-Jump Navigation */}
        <nav className="hidden lg:flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.16em] text-bone-dim">
          <button onClick={() => jumpToProgress(0.0)} className="hover:text-bone transition">Exterior</button>
          <button onClick={() => jumpToProgress(0.18)} className="hover:text-bone transition">Courtyard</button>
          <button onClick={() => jumpToProgress(0.28)} className="hover:text-bone transition">Foyer</button>
          <button onClick={() => jumpToProgress(0.44)} className="hover:text-bone transition">Portraits</button>
          <button onClick={() => jumpToProgress(0.58)} className="hover:text-bone transition">Simulator</button>
          <button onClick={() => jumpToProgress(0.72)} className="hover:text-bone transition">Nursery</button>
          <button onClick={() => jumpToProgress(0.82)} className="hover:text-bone transition">Crypt</button>
          <button onClick={() => jumpToProgress(0.95)} className="hover:text-blood-glow transition">Throne</button>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleSound}
            aria-label="Toggle sound"
            className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-bone-dim hover:text-bone transition"
          >
            {sound ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>
          <button
            onClick={() => jumpToProgress(0.96)}
            className="btn-primary !px-4 !py-1.5 text-[11px]"
          >
            Create Meeting
          </button>
        </div>
      </header>

      {/* ── Fixed Chapter & Depth Gauge (Bottom Right) ── */}
      <div className="fixed bottom-4 right-4 z-40 hidden sm:flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-bone-dim/80 bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10">
        <span className="rec-dot h-2 w-2 rounded-full bg-blood-glow" />
        <span>PROGRESS: {Math.round(progress * 100)}%</span>
        <span className="text-bone-mute">·</span>
        <span className="text-blood-glow">DEPTH: -{Math.round(progress * 420)}M</span>
      </div>

      {/* ── Room 0 & 1: The Approach & Outer Gate Threshold ── */}
      <div className="relative min-h-[140vh] flex flex-col items-center justify-center text-center px-6 pt-24">
        {progress < 0.18 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 - progress * 5 }}
            className="max-w-2xl"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blood-glow/30 bg-blood/15 px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.25em] text-blood-glow">
              <span className="rec-dot h-1.5 w-1.5 rounded-full bg-blood-glow" />
              KIROWEEN 2026 · CONTINUOUS 3D PALACE EXPERIENCE
            </div>

            <div className="my-4">
              <OmenTypography />
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl text-bone font-normal leading-tight mt-2">
              Someone else is <span className="italic text-blood-glow">in the call.</span>
            </h1>

            <p className="mx-auto mt-4 max-w-lg text-sm sm:text-base text-bone-dim leading-relaxed">
              Scroll down to physically walk toward the abandoned royal fortress gates. The gates will open as you approach.
            </p>

            <div className="mt-8 flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-bone-mute animate-bounce">
              <ArrowDown size={14} className="text-blood-glow" /> Scroll to step forward
            </div>
          </motion.div>
        )}
      </div>

      {/* ── Room 2: The Courtyard Hook ── */}
      <div className="relative min-h-[100vh] flex flex-col items-center justify-center text-center px-6">
        {progress >= 0.12 && progress < 0.28 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="max-w-xl rounded-2xl border border-white/10 bg-black/75 p-8 backdrop-blur-md shadow-2xl"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-blood-glow">
              SCENE 03 // THE DESOLATE COURTYARD
            </span>
            <h2 className="mt-3 font-serif text-3xl md:text-4xl text-bone">
              "Every meeting has someone you invited. OMEN has someone you didn't."
            </h2>
            <p className="mt-4 font-sans text-xs sm:text-sm text-bone-dim leading-relaxed">
              You have crossed the outer threshold. Ahead stand the carved double teak doors of the inner palace. Continue scrolling to cross the threshold inside.
            </p>
          </motion.div>
        )}
      </div>

      {/* ── Room 3: The Grand Foyer (Hero Section) ── */}
      <div className="relative min-h-[130vh] flex flex-col items-center justify-center text-center px-6">
        {progress >= 0.24 && progress < 0.42 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-3xl rounded-3xl border border-blood-glow/30 bg-black/80 p-8 md:p-12 backdrop-blur-lg shadow-[0_30px_90px_rgba(0,0,0,0.95)]"
          >
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-blood-glow">
              SCENE 04 // THE GRAND DECAYING FOYER
            </span>
            <h2 className="mt-4 font-serif text-4xl sm:text-6xl text-bone leading-tight">
              The meeting was <span className="italic text-blood-glow">never private.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm sm:text-base text-bone-dim leading-relaxed">
              OMEN is a real video meeting platform with an interactive supernatural horror engine. One authorized director secretly summons the entity; everyone else only knows that an uninvited presence has joined the call.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => jumpToProgress(0.96)}
                className="btn-primary group"
              >
                Claim early access <ArrowRight size={16} />
              </button>
              <button
                onClick={() => jumpToProgress(0.58)}
                className="btn-ghost"
              >
                <Play size={14} /> Test director simulator
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* ── Room 4: The Gallery of Cursed Portraits (Incident Archive) ── */}
      <div className="relative min-h-[160vh] py-20 px-6">
        {progress >= 0.38 && progress < 0.58 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <IncidentArchive />
          </motion.div>
        )}
      </div>

      {/* ── Room 5: The Haunted Communication Chamber (Simulator) ── */}
      <div className="relative min-h-[180vh] py-20 px-6">
        {progress >= 0.52 && progress < 0.74 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Simulator />
          </motion.div>
        )}
      </div>

      {/* ── Room 6: The Possession Nursery (Encounters) ── */}
      <div className="relative min-h-[160vh] py-20 px-6">
        {progress >= 0.68 && progress < 0.84 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Encounters />
          </motion.div>
        )}
      </div>

      {/* ── Room 7: The Occult Crypt (Omen Terminal) ── */}
      <div className="relative min-h-[160vh] py-20 px-6">
        {progress >= 0.78 && progress < 0.92 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <OmenTerminal />
          </motion.div>
        )}
      </div>

      {/* ── Room 8: The Monumental Throne Hall (Safety, FAQ & Final CTAs) ── */}
      <div className="relative min-h-[220vh] py-24 px-6">
        {progress >= 0.88 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Safety />
            <FAQ />
            <FinalCTA />
            <Footer />
          </motion.div>
        )}
      </div>
    </div>
  );
}
