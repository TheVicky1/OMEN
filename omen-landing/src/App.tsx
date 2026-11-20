import { useEffect, useState, useCallback } from "react";
import { PalaceCanvas } from "./three/PalaceCanvas";
import { PalaceContentOverlay } from "./components/PalaceContentOverlay";
import { Flashlight } from "./components/Flashlight";
import { Hud } from "./components/Hud";
import { DramaticSkullFreeze } from "./components/DramaticSkullFreeze";
import { RealisticHorrorEngine } from "./components/RealisticHorrorEngine";

export default function App() {
  const [progress, setProgress] = useState(0);
  const [roomIndex, setRoomIndex] = useState(0);

  const onProgress = useCallback((prog: number, rIdx: number) => {
    setProgress(prog);
    setRoomIndex(rIdx);
  }, []);

  // Title changes when tab loses focus
  useEffect(() => {
    const original = document.title;
    const onVis = () => {
      document.title = document.hidden ? "Don't leave the palace. — OMEN" : original;
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <div className="relative bg-[#020306] text-bone selection:bg-blood selection:text-white min-h-[980vh] overflow-x-hidden">
      {/* ── 1. Persistent Three.js 3D Continuous Palace Canvas ── */}
      <PalaceCanvas onProgressUpdate={onProgress} />

      {/* ── 2. Cinematic Vignette & Atmospheric Overlays ── */}
      <div
        aria-hidden
        className="vignette pointer-events-none fixed inset-0 z-10"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 38%, rgba(2,3,6,0.85) 100%)",
        }}
      />
      <RealisticHorrorEngine mode="full" />
      <Flashlight />
      <DramaticSkullFreeze />
      <Hud />

      {/* ── 3. Spatially Synchronized Website Content Overlay ── */}
      <PalaceContentOverlay progress={progress} roomIndex={roomIndex} />
    </div>
  );
}
