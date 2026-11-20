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
import { Gate, type EntryMode } from "./components/Gate";
import { Flashlight } from "./components/Flashlight";
import { Hud } from "./components/Hud";
import { PalaceHUD } from "./components/PalaceHUD";
import { Lurker } from "./components/Lurker";
import { BloodDrip } from "./components/BloodDrip";
import { DramaticSkullFreeze } from "./components/DramaticSkullFreeze";
import { RealisticHorrorEngine } from "./components/RealisticHorrorEngine";
import { fx } from "./hooks/fx";
import { setAmbience } from "./hooks/audio";

export default function App() {
  const [mode, setMode] = useState<EntryMode | null>(null);

  const enter = (m: EntryMode) => {
    fx.calm = m === "calm";
    if (m === "full") setAmbience(true); // user gesture unlocks audio
    setMode(m);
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
    document.body.style.overflow = mode ? "" : "hidden";
  }, [mode]);

  return (
    <>
      <RealisticHorrorEngine mode={mode} />
      {!mode ? (
        <Gate onEnter={enter} />
      ) : (
        <div className="grain relative selection:bg-blood selection:text-white">
          <div aria-hidden className="ambient-bg-glow" />
          {mode === "full" && <Flashlight />}
          {mode === "full" && <Lurker />}
          {mode === "full" && <DramaticSkullFreeze />}
          <Hud />
          <PalaceHUD />
          <div
            aria-hidden
            className="vignette pointer-events-none fixed inset-0 z-[44]"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 40%, rgba(8,8,13,0.75) 100%)",
            }}
          />
          <Navbar />
          <main>
            <Hero />
            <BloodDrip />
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
