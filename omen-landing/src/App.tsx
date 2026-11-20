import { useEffect, useState } from "react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { Marquee } from "./components/Marquee";
import { Simulator } from "./components/Simulator";
import { IncidentArchive } from "./components/IncidentArchive";
import { Scanner } from "./components/Scanner";
import { Stages } from "./components/Stages";
import { OmenTerminal } from "./components/OmenTerminal";
import { DualReality } from "./components/DualReality";
import { Bento } from "./components/Bento";
import { Encounters } from "./components/Encounters";
import { Safety } from "./components/Safety";
import { FAQ } from "./components/FAQ";
import { FinalCTA, Footer } from "./components/FinalCTA";
import { Flashlight } from "./components/Flashlight";
import { AmbientHorrorManager } from "./components/AmbientHorrorManager";
import { OmenOpeningSequence } from "./components/OmenOpeningSequence";
import { fx } from "./hooks/fx";
import { setAmbience } from "./hooks/audio";

export default function App() {
  const [replayIntro, setReplayIntro] = useState(false);
  const [mode, setMode] = useState<"full" | "calm" | null>(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search).get("mode");
      if (p === "full" || p === "calm") return p;
      if (sessionStorage.getItem("omen_intro_played") === "true") return "full";
    }
    return null;
  });

  const onIntroComplete = () => {
    fx.calm = false;
    setAmbience(true);
    setMode("full");
    setReplayIntro(false);
  };

  const onIntroSkip = () => {
    fx.calm = true;
    setMode("calm");
    setReplayIntro(false);
  };

  const triggerReplay = () => {
    setReplayIntro(true);
  };

  // The tab itself gets uneasy when you leave.
  useEffect(() => {
    const original = document.title;
    const onVis = () => {
      document.title = document.hidden ? "Don't leave. — OMEN" : original;
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mode && !replayIntro ? "" : "hidden";
  }, [mode, replayIntro]);

  return (
    <>
      <AmbientHorrorManager mode={mode} />
      
      {/* ── FLAGSHIP FULL-VIEWPORT CINEMATIC OPENING SEQUENCE ── */}
      {(!mode || replayIntro) && (
        <OmenOpeningSequence
          onComplete={onIntroComplete}
          onSkip={onIntroSkip}
          forceReplay={replayIntro}
        />
      )}

      {mode && (
        <div className="grain relative selection:bg-blood selection:text-white min-h-screen">
          <div aria-hidden className="ambient-bg-glow" />
          {mode === "full" && <Flashlight />}
          <div
            aria-hidden
            className="vignette pointer-events-none fixed inset-0 z-[43]"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 40%, rgba(8,8,13,0.75) 100%)",
            }}
          />
          <Navbar onReplayIntro={triggerReplay} />
          <main>
            <Hero />
            <Marquee />
            <Simulator />
            <IncidentArchive />
            <Scanner />
            <Stages />
            <Encounters />
            <OmenTerminal />
            <DualReality />
            <Bento />
            <Safety />
            <FAQ />
            <FinalCTA />
          </main>
          <Footer />
        </div>
      )}
    </>
  );
}
