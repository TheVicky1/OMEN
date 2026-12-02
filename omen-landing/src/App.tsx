import { useEffect, useRef, useState } from "react";
import { Hero } from "./components/Hero";
import { Marquee } from "./components/Marquee";
import { Simulator } from "./components/Simulator";
import { Scanner } from "./components/Scanner";
import { Stages } from "./components/Stages";
import { OmenTerminal } from "./components/OmenTerminal";
import { DualReality } from "./components/DualReality";
import { Safety } from "./components/Safety";
import { FAQ } from "./components/FAQ";
import { FinalCTA, Footer } from "./components/FinalCTA";
import { type EntryMode } from "./components/Gate";
import { AmbientHorrorManager } from "./components/AmbientHorrorManager";
import { fx } from "./hooks/fx";
import { isAmbienceOn, setAmbience, initGlobalSoundEffects } from "./hooks/audio";
import { OmenOpeningSequence } from "./components/OmenOpeningSequence";
import { AssembleDarkTakeover } from "./components/AssembleDarkTakeover";
import { CinematicBackdrop } from "./components/CinematicBackdrop";
import { BurningSkullCursor } from "./components/BurningSkullCursor";
import { HangingSummonProp } from "./components/HangingSummonProp";
import { AmbientSoundToggle } from "./components/AmbientSoundToggle";
import { OneWayDescentController } from "./components/OneWayDescentController";

export default function App() {
  const [mode] = useState<EntryMode>(() => new URLSearchParams(window.location.search).get('mode') === 'full' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'full' : 'calm');
  const [intro, setIntro] = useState(false);
  const [assembleDark, setAssembleDark] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const soundBefore = useRef(true);
  const possessionButton = useRef<HTMLElement | null>(null);
  const finishPossession = (_calm: boolean, sound: boolean) => {
    setIntro(false);
    setRevealing(false);
    setAmbience(sound);
  };
  const triggerPossession = () => {
    if (intro || assembleDark) return;
    possessionButton.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    soundBefore.current = isAmbienceOn();
    setAmbience(false);
    setAssembleDark(true);
  };
  const finishAssembleDark = () => {
    setAssembleDark(false);
    setAmbience(soundBefore.current);
  };
  useEffect(() => {
    fx.calm = mode === 'calm';
  }, [mode]);
  useEffect(() => {
    const cleanup = initGlobalSoundEffects();
    setAmbience(true);
    return cleanup;
  }, []);
  useEffect(() => {
    if (!intro && !assembleDark) possessionButton.current?.focus({ preventScroll: true });
  }, [intro, assembleDark]);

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
      {!intro && !assembleDark && <AmbientHorrorManager mode={mode} />}
      {!intro && !assembleDark && <OneWayDescentController active={!intro && !assembleDark} />}
      {intro && <OmenOpeningSequence onComplete={finishPossession} onReveal={() => setRevealing(true)} autoStart initialSound={soundBefore.current} />}
      {assembleDark && <AssembleDarkTakeover onComplete={finishAssembleDark} />}
        <div {...(intro ? { inert: '' } : {})} aria-hidden={intro || undefined} style={{ visibility: intro && !revealing ? 'hidden' : 'visible' }} className="grain relative selection:bg-blood selection:text-white min-h-screen">
          <CinematicBackdrop />
          <AmbientSoundToggle />
          <HangingSummonProp />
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
