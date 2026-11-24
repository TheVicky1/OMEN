import { useEffect, useRef, useState } from "react";
import { Hero } from "./components/Hero";
import { Marquee } from "./components/Marquee";
import { Simulator } from "./components/Simulator";
import { Scanner } from "./components/Scanner";
import { Stages } from "./components/Stages";
import { OmenTerminal } from "./components/OmenTerminal";
import { DualReality } from "./components/DualReality";
import { Encounters } from "./components/Encounters";
import { Safety } from "./components/Safety";
import { FAQ } from "./components/FAQ";
import { FinalCTA, Footer } from "./components/FinalCTA";
import { type EntryMode } from "./components/Gate";
import { AmbientHorrorManager } from "./components/AmbientHorrorManager";
import { fx } from "./hooks/fx";
import { isAmbienceOn, setAmbience } from "./hooks/audio";
import { OmenOpeningSequence } from "./components/OmenOpeningSequence";
import { CinematicBackdrop } from "./components/CinematicBackdrop";
import { BurningSkullCursor } from "./components/BurningSkullCursor";
import { HangingSummonProp } from "./components/HangingSummonProp";
import { AmbientSoundToggle } from "./components/AmbientSoundToggle";

export default function App() {
  const [mode] = useState<EntryMode>(() => new URLSearchParams(window.location.search).get('mode') === 'full' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'full' : 'calm');
  const [intro, setIntro] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const soundBefore = useRef(false);
  const possessionButton = useRef<HTMLElement | null>(null);
  const finishPossession = (_calm: boolean, sound: boolean) => {
    setIntro(false);
    setRevealing(false);
    setAmbience(sound);
  };
  const triggerPossession = () => {
    if (intro) return;
    possessionButton.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    soundBefore.current = isAmbienceOn();
    setAmbience(false);
    setRevealing(false);
    setIntro(true);
  };
  useEffect(() => {
    fx.calm = mode === 'calm';
  }, [mode]);
  useEffect(() => {
    if (!intro) possessionButton.current?.focus({ preventScroll: true });
  }, [intro]);

  // The tab itself gets uneasy when you leave.
  useEffect(() => {
    const original = document.title;
    const onVis = () => {
      document.title = document.hidden ? "Don't leave. — OMEN" : original;
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <>
      {!intro && <AmbientHorrorManager mode={mode} />}
      {intro && <OmenOpeningSequence onComplete={finishPossession} onReveal={() => setRevealing(true)} autoStart initialSound={soundBefore.current} />}
        <div {...(intro ? { inert: '' } : {})} aria-hidden={intro || undefined} style={{ visibility: intro && !revealing ? 'hidden' : 'visible' }} className="grain relative selection:bg-blood selection:text-white min-h-screen">
          <CinematicBackdrop />
          <HangingSummonProp />
          <AmbientSoundToggle />
          <BurningSkullCursor />
          <div aria-hidden className="ambient-bg-glow" />
          <div
            aria-hidden
            className="vignette pointer-events-none fixed inset-0 z-[43]"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 35%, rgba(5,5,9,0.49) 100%)",
            }}
          />
          <main>
            <Hero active={!intro} />
            <Marquee />
            <Simulator onFullPossession={triggerPossession} />
            <Scanner />
            <Stages />
            <Encounters />
            <OmenTerminal />
            <DualReality />
            <Safety />
            <FAQ />
            <FinalCTA />
          </main>
          <Footer />
        </div>
    </>
  );
}
