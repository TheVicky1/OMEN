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
import { PALACE_SCENES, getSceneTimelineState } from "../three/PalaceTimeline";

interface PalaceOverlayProps {
  progress: number;
  roomIndex?: number;
}

export function PalaceContentOverlay({ progress }: PalaceOverlayProps) {
  const [sound, setSound] = useState(isAmbienceOn());

  const toggleSound = () => {
    const next = !sound;
    if (setAmbience(next)) setSound(next);
  };

  const jumpToProgress = (targetProgress: number) => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: targetProgress * maxScroll, behavior: "smooth" });
  };

  const timelineState = getSceneTimelineState(progress);
  const { activeScene, contentOpacity, contentScale, contentVisible, sceneIndex } = timelineState;

  return (
    <>
      {/* ── 1. Fixed Persistent Cinematic Header & Navigation ── */}
      <header className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-6 py-3.5 backdrop-blur-md bg-black/60 border-b border-white/[0.08] shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
        <div className="flex items-center gap-3">
          <span className="font-omen text-sm font-bold tracking-[0.22em] text-bone">OMEN</span>
          <span className="hidden md:inline-block h-3.5 w-px bg-white/20" />
          <span className="hidden md:inline-block font-mono text-[10.5px] uppercase tracking-[0.22em] text-blood-glow">
            {activeScene.name}
          </span>
        </div>

        {/* Palace Room Quick-Jump Navigation (Synchronized to Master Timeline) */}
        <nav className="hidden lg:flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.16em]">
          {PALACE_SCENES.map((scene, idx) => {
            const isActive = idx === sceneIndex;
            return (
              <button
                key={scene.id}
                onClick={() => jumpToProgress(scene.phases.presentation.start + 0.01)}
                className={`transition-colors py-1 ${
                  isActive
                    ? "text-blood-glow font-bold border-b border-blood-glow"
                    : "text-bone-dim hover:text-bone"
                }`}
              >
                {scene.navLabel}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleSound}
            aria-label="Toggle sound"
            className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-bone-dim hover:text-bone transition bg-black/40"
          >
            {sound ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>
          <button
            onClick={() => jumpToProgress(0.97)}
            className="btn-primary !px-4 !py-1.5 text-[11px]"
          >
            Create Meeting
          </button>
        </div>
      </header>

      {/* ── 2. Fixed Depth & Progression Gauge (Bottom Right) ── */}
      <div className="fixed bottom-4 right-4 z-40 hidden sm:flex items-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.2em] text-bone-dim/90 bg-black/75 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/15 shadow-xl">
        <span className="rec-dot h-2 w-2 rounded-full bg-blood-glow" />
        <span>PROGRESS: {Math.round(progress * 100)}%</span>
        <span className="text-bone-mute">·</span>
        <span className="text-blood-glow">DEPTH: -{activeScene.depthMeters}M</span>
      </div>

      {/* ── 3. The Dedicated FIXED Content Stage (Centered, Never Drifted or Clipped) ── */}
      <div
        className="fixed inset-0 z-20 pointer-events-none flex items-center justify-center overflow-hidden px-4 sm:px-6"
        style={{
          paddingTop: "76px", // Clear fixed navbar
          paddingBottom: "56px", // Clear bottom safe zone
        }}
      >
        {contentVisible && (
          <div
            className="pointer-events-auto max-h-full w-full max-w-4xl flex items-center justify-center transition-transform duration-75 ease-out"
            style={{
              opacity: contentOpacity,
              transform: `scale(${contentScale})`,
            }}
          >
            {/* ── Scene 01: The Approach Title ── */}
            {activeScene.id === "approach" && (
              <div className="max-w-2xl text-center py-4">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blood-glow/30 bg-blood/15 px-3.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.25em] text-blood-glow shadow-[0_0_20px_rgba(255,48,80,0.25)]">
                  <span className="rec-dot h-1.5 w-1.5 rounded-full bg-blood-glow" />
                  KIROWEEN 2026 · CONTINUOUS 3D PALACE EXPERIENCE
                </div>

                <div className="my-3">
                  <OmenTypography />
                </div>

                <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl text-bone font-normal leading-tight">
                  Someone else is <span className="italic text-blood-glow drop-shadow-[0_0_25px_rgba(255,48,80,0.6)]">in the call.</span>
                </h1>

                <p className="mx-auto mt-4 max-w-lg text-sm sm:text-base text-bone-dim leading-relaxed">
                  Scroll forward to walk toward the ancient abandoned palace. The wrought-iron gates will swing open as you arrive.
                </p>

                <div className="mt-7 flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-bone-mute animate-bounce">
                  <ArrowDown size={14} className="text-blood-glow" /> Scroll to step forward
                </div>
              </div>
            )}

            {/* ── Scene 02: Outer Gates & Consent ── */}
            {activeScene.id === "gates" && (
              <div className="max-w-lg rounded-2xl border border-blood-glow/40 bg-black/85 p-8 text-center backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.95)]">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.28em] text-blood-glow">
                  THRESHOLD PROTOCOL // GATES AJAR
                </span>
                <h2 className="mt-3 font-serif text-2xl sm:text-3xl text-bone">
                  "Abandon all privacy, whoever enters here."
                </h2>
                <p className="mt-3 font-sans text-xs sm:text-sm text-bone-dim leading-relaxed">
                  The iron gates have unlocked. As you cross the archway, your meeting is monitored by an authorized director.
                </p>
                <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    onClick={() => jumpToProgress(0.22)}
                    className="btn-primary !px-6 !py-2.5 text-xs w-full sm:w-auto"
                  >
                    Enter Palace Grounds <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* ── Scene 03: The Courtyard Hook ── */}
            {activeScene.id === "courtyard" && (
              <div className="max-w-2xl text-center">
                <div className="rounded-3xl border border-white/10 bg-black/80 p-8 sm:p-10 backdrop-blur-xl shadow-[0_25px_70px_rgba(0,0,0,0.95)]">
                  <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-blood-glow">
                    SCENE 03 // THE DESOLATE COURTYARD
                  </span>
                  <h2 className="mt-4 font-serif text-3xl sm:text-5xl text-bone leading-tight">
                    "Every meeting has someone you invited. OMEN has someone you didn't."
                  </h2>
                  <p className="mt-4 font-sans text-sm text-bone-dim leading-relaxed max-w-lg mx-auto">
                    You stand in the royal courtyard before the sculpted lotus fountain. The carved teak doors of the inner palace await ahead.
                  </p>
                  <div className="mt-6 flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-bone-mute">
                    <ArrowDown size={14} className="text-blood-glow" /> Continue scrolling to enter
                  </div>
                </div>
              </div>
            )}

            {/* ── Scene 04: The Grand Foyer (Hero Section) ── */}
            {activeScene.id === "foyer" && (
              <div className="max-w-3xl rounded-3xl border border-blood-glow/35 bg-black/85 p-8 md:p-12 text-center backdrop-blur-xl shadow-[0_30px_90px_rgba(0,0,0,0.95)]">
                <span className="font-mono text-xs uppercase tracking-[0.28em] text-blood-glow">
                  SCENE 04 // THE GRAND DECAYING FOYER
                </span>
                <h2 className="mt-4 font-serif text-4xl sm:text-6xl text-bone leading-tight">
                  The meeting was <span className="italic text-blood-glow drop-shadow-[0_0_25px_rgba(255,48,80,0.6)]">never private.</span>
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-bone-dim leading-relaxed">
                  OMEN is a real video meeting platform with an interactive supernatural horror engine. One authorized director secretly summons the entity; everyone else only knows that an uninvited presence has joined the call.
                </p>
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button
                    onClick={() => jumpToProgress(0.97)}
                    className="btn-primary group"
                  >
                    Claim early access <ArrowRight size={16} />
                  </button>
                  <button
                    onClick={() => jumpToProgress(0.63)}
                    className="btn-ghost"
                  >
                    <Play size={14} /> Test director simulator
                  </button>
                </div>
              </div>
            )}

            {/* ── Scene 05: Portrait Gallery (Incident Archive) ── */}
            {activeScene.id === "portraits" && (
              <div className="w-full max-h-[82vh] overflow-y-auto pr-1">
                <IncidentArchive />
              </div>
            )}

            {/* ── Scene 06: Communication Chamber (Simulator) ── */}
            {activeScene.id === "simulator" && (
              <div className="w-full max-h-[84vh] overflow-y-auto pr-1">
                <Simulator />
              </div>
            )}

            {/* ── Scene 07: Possession Nursery (Encounters) ── */}
            {activeScene.id === "nursery" && (
              <div className="w-full max-h-[82vh] overflow-y-auto pr-1">
                <Encounters />
              </div>
            )}

            {/* ── Scene 08: Occult Crypt (Omen Terminal) ── */}
            {activeScene.id === "crypt" && (
              <div className="w-full max-h-[82vh] overflow-y-auto pr-1">
                <OmenTerminal />
              </div>
            )}

            {/* ── Scene 09: Monumental Throne Hall (Safety, FAQ & Final CTAs) ── */}
            {activeScene.id === "throne" && (
              <div className="w-full max-h-[84vh] overflow-y-auto pr-1">
                <Safety />
                <FAQ />
                <FinalCTA />
                <Footer />
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
