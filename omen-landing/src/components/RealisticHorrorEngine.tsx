import { useEffect, useRef, useState } from "react";
import { jumpscaresAllowed, reducedMotion } from "../hooks/fx";
import { playCue } from "../hooks/audio";
import type { EntryMode } from "./Gate";

type GlitchType = "screen-rip" | "vhs-dropout" | "spectral-flash" | null;

interface LightningBolt {
  segments: { x1: number; y1: number; x2: number; y2: number; width: number; isBranch: boolean }[];
  alpha: number;
  strikeX: number;
}

/**
 * High-Performance Atmospheric & Sudden Glitch Engine:
 * - ZERO continuous canvas loops when idle (0% CPU/GPU overhead during normal browsing).
 * - Delivers realistic visceral sheet & forked lightning with multi-stroke flashes and thunder delays.
 * - Visceral glitch surges (screen rip, VHS tracking dropout, spectral flash).
 */
export function RealisticHorrorEngine({ mode }: { mode: EntryMode | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeGlitch, setActiveGlitch] = useState<GlitchType>(null);
  const [lightningFlash, setLightningFlash] = useState(0);
  const [flashOrigin, setFlashOrigin] = useState<number>(50); // percentage X

  // ── Sudden Glitch Spike System ──────────────────────────────────────────────
  useEffect(() => {
    if (reducedMotion() || mode === "calm") return;

    let timer: number;

    const triggerSuddenGlitch = () => {
      if (!jumpscaresAllowed() || document.hidden) {
        scheduleNext();
        return;
      }

      const types: GlitchType[] = ["screen-rip", "vhs-dropout", "spectral-flash"];
      const chosen = types[Math.floor(Math.random() * types.length)];

      setActiveGlitch(chosen);
      playCue("static");

      // Visceral, instantaneous burst: snaps back to normal after 150ms-240ms
      const duration = chosen === "spectral-flash" ? 90 : 180 + Math.random() * 60;
      window.setTimeout(() => {
        setActiveGlitch(null);
        scheduleNext();
      }, duration);
    };

    const scheduleNext = (initial = false) => {
      const delay = initial ? 7000 : 14000 + Math.random() * 16000;
      timer = window.setTimeout(triggerSuddenGlitch, delay);
    };

    scheduleNext(true);

    return () => clearTimeout(timer);
  }, [mode]);

  // ── Hyper-Realistic Atmospheric Lightning System ─────────────────────────────
  useEffect(() => {
    if (reducedMotion() || mode === "calm") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let stormTimer: number;
    let animId: number;

    const resize = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const generateLightningBranch = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      thickness: number,
      displace: number,
      isBranch: boolean,
      segments: { x1: number; y1: number; x2: number; y2: number; width: number; isBranch: boolean }[],
      depth = 0
    ) => {
      if (displace < 7 || depth > 8) {
        segments.push({ x1, y1, x2, y2, width: Math.max(0.8, thickness), isBranch });
      } else {
        const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
        const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * displace;
        generateLightningBranch(x1, y1, midX, midY, thickness, displace / 2, isBranch, segments, depth + 1);
        generateLightningBranch(midX, midY, x2, y2, thickness, displace / 2, isBranch, segments, depth + 1);

        // Fork sub-branches with realistic probability
        if (!isBranch && Math.random() < 0.32 && depth < 5) {
          const forkAngle = (Math.random() - 0.5) * 1.2;
          const branchLength = (y2 - y1) * (0.35 + Math.random() * 0.45);
          const branchEndX = midX + Math.sin(forkAngle) * branchLength;
          const branchEndY = midY + Math.cos(forkAngle) * branchLength;
          generateLightningBranch(midX, midY, branchEndX, branchEndY, thickness * 0.55, displace * 0.65, true, segments, depth + 1);
        }
      }
    };

    const fireLightningEvent = () => {
      if (document.hidden) {
        scheduleStorm();
        return;
      }

      const W = canvas.width;
      const H = canvas.height;
      const strikeXPct = 15 + Math.random() * 70;
      const strikeX = (strikeXPct / 100) * W;
      setFlashOrigin(strikeXPct);

      const isForkedBolt = Math.random() < 0.48;

      if (isForkedBolt) {
        // Forked ground strike with realistic multi-pulse return strokes
        const segments: { x1: number; y1: number; x2: number; y2: number; width: number; isBranch: boolean }[] = [];
        const strikeTargetX = strikeX + (Math.random() - 0.5) * 220;
        const strikeTargetY = H * (0.45 + Math.random() * 0.45);
        generateLightningBranch(strikeX, 0, strikeTargetX, strikeTargetY, 3.2, 110, false, segments);

        const bolt: LightningBolt = { segments, alpha: 0.95, strikeX };

        // Multi-stroke flash sequence typical of intense lightning:
        setLightningFlash(0.5);
        window.setTimeout(() => setLightningFlash(0.18), 35);
        window.setTimeout(() => setLightningFlash(0.85), 70); // Primary return stroke
        window.setTimeout(() => setLightningFlash(0.28), 125);
        window.setTimeout(() => setLightningFlash(0.6), 175); // Secondary stroke
        window.setTimeout(() => setLightningFlash(0.12), 260);
        window.setTimeout(() => setLightningFlash(0), 440);

        // Natural thunder delay (speed of sound)
        window.setTimeout(() => {
          playCue("thunder");
        }, 300 + Math.random() * 500);

        // Render bolt frames on canvas
        const renderBolt = () => {
          ctx.clearRect(0, 0, W, H);
          bolt.alpha -= 0.075;

          if (bolt.alpha > 0) {
            // Corona blue-violet glow
            ctx.shadowColor = "rgba(160, 205, 255, 0.95)";
            ctx.shadowBlur = 18;

            for (const seg of bolt.segments) {
              ctx.strokeStyle = seg.isBranch
                ? `rgba(180, 215, 255, ${bolt.alpha * 0.7})`
                : `rgba(255, 255, 255, ${bolt.alpha})`;
              ctx.lineWidth = seg.width;
              ctx.lineCap = "round";

              ctx.beginPath();
              ctx.moveTo(seg.x1, seg.y1);
              ctx.lineTo(seg.x2, seg.y2);
              ctx.stroke();
            }

            animId = requestAnimationFrame(renderBolt);
          } else {
            ctx.clearRect(0, 0, W, H);
            scheduleStorm();
          }
        };

        renderBolt();
      } else {
        // Atmospheric Sheet Lightning (Distant Cloud Flash)
        setLightningFlash(0.42);
        window.setTimeout(() => setLightningFlash(0.12), 45);
        window.setTimeout(() => setLightningFlash(0.58), 90);
        window.setTimeout(() => setLightningFlash(0.2), 160);
        window.setTimeout(() => setLightningFlash(0), 380);

        if (Math.random() < 0.6) {
          window.setTimeout(() => playCue("thunder"), 600 + Math.random() * 800);
        }

        scheduleStorm();
      }
    };

    const scheduleStorm = () => {
      // Natural interval between 8s and 16s
      const delay = 8000 + Math.random() * 8000;
      stormTimer = window.setTimeout(fireLightningEvent, delay);
    };

    // Initial strike shortly after page load
    stormTimer = window.setTimeout(fireLightningEvent, 4000);

    return () => {
      clearTimeout(stormTimer);
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [mode]);

  return (
    <>
      {/* On-Demand Distant Lightning Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[42]"
        style={{ mixBlendMode: "screen" }}
      />

      {/* Atmospheric Ambient Sky Flash (Illuminates from strike origin point) */}
      {lightningFlash > 0 && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[43] transition-opacity duration-75"
          style={{
            backgroundImage: `radial-gradient(ellipse 90% 75% at ${flashOrigin}% 0%, rgba(200, 225, 255, ${lightningFlash * 0.95}) 0%, rgba(160, 195, 245, ${lightningFlash * 0.65}) 40%, rgba(130, 160, 220, ${lightningFlash * 0.25}) 75%, transparent 100%)`,
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* ── Sudden Glitch Overlays (Visceral, Short Duration, Zero Idle Cost) ── */}
      {activeGlitch === "screen-rip" && (
        <div
          aria-hidden
          className="glitch-spike-tear pointer-events-none fixed inset-0 z-[105] overflow-hidden"
        >
          {/* Chromatic aberration bands */}
          <div
            className="absolute inset-0 opacity-80"
            style={{
              background:
                "linear-gradient(rgba(255,48,80,0.15), rgba(0,255,240,0.12), rgba(255,48,80,0.15))",
              mixBlendMode: "color-dodge",
            }}
          />
          <div className="scanlines absolute inset-0 opacity-85" />
          <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded bg-blood px-3 py-1 font-mono text-[11px] font-bold tracking-[0.25em] text-white shadow-[0_0_20px_#ff3050]">
            SIGNAL LOSS // SECTOR_666
          </div>
        </div>
      )}

      {activeGlitch === "vhs-dropout" && (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[105] overflow-hidden">
          <div className="vhs-tracking-bar absolute inset-x-0 h-28 bg-white/10 backdrop-invert" />
          <div className="static-noise absolute inset-0 opacity-25" />
          <div className="scanlines absolute inset-0 opacity-70" />
        </div>
      )}

      {activeGlitch === "spectral-flash" && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[105] bg-white/15 mix-blend-difference"
        />
      )}
    </>
  );
}
