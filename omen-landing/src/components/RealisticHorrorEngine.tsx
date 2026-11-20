import { useEffect, useRef, useState } from "react";
import { jumpscaresAllowed, reducedMotion } from "../hooks/fx";
import { playCue } from "../hooks/audio";
import type { EntryMode } from "./Gate";

type GlitchType = "screen-rip" | "vhs-dropout" | "spectral-flash" | null;

interface LightningBolt {
  segments: { x1: number; y1: number; x2: number; y2: number; width: number }[];
  alpha: number;
  strikeX: number;
}

/**
 * High-Performance Atmospheric & Sudden Glitch Engine:
 * - ZERO continuous canvas loops when idle (0% CPU/GPU overhead during normal browsing).
 * - Delivers visceral, heart-stopping SUDDEN GLITCHES (screen rip, VHS tracking dropout, spectral flash)
 *   that strike unpredictably throughout the session for 140ms–240ms, then snap instantly back to buttery smooth 60–120 FPS.
 * - Distant thunderstorm lightning bursts that animate on-demand only.
 */
export function RealisticHorrorEngine({ mode }: { mode: EntryMode | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeGlitch, setActiveGlitch] = useState<GlitchType>(null);
  const [lightningFlash, setLightningFlash] = useState(0);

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
      // Fires unpredictably every 12s to 24s (or 8s on initial entry)
      const delay = initial ? 7000 : 12000 + Math.random() * 14000;
      timer = window.setTimeout(triggerSuddenGlitch, delay);
    };

    scheduleNext(true);

    // Interactive Trigger: Fast scrolling has a rare chance to cause a sudden micro-desync
    let lastScrollY = window.scrollY;
    let lastScrollTime = performance.now();
    let scrollGlitchCooldown = false;

    const onScroll = () => {
      if (scrollGlitchCooldown || !jumpscaresAllowed()) return;
      const now = performance.now();
      const deltaY = Math.abs(window.scrollY - lastScrollY);
      const deltaTime = now - lastScrollTime;

      if (deltaTime > 0) {
        const velocity = deltaY / deltaTime; // px per ms
        if (velocity > 2.8 && Math.random() < 0.22) {
          scrollGlitchCooldown = true;
          setActiveGlitch("screen-rip");
          playCue("static");
          window.setTimeout(() => setActiveGlitch(null), 140);
          window.setTimeout(() => {
            scrollGlitchCooldown = false;
          }, 15000); // 15s cooldown on scroll glitches
        }
      }

      lastScrollY = window.scrollY;
      lastScrollTime = now;
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [mode]);

  // ── Atmospheric Lightning (On-Demand Rendering Only) ────────────────────────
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
      segments: { x1: number; y1: number; x2: number; y2: number; width: number }[]
    ) => {
      if (displace < 9) {
        segments.push({ x1, y1, x2, y2, width: Math.max(1, thickness) });
      } else {
        const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
        const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * displace;
        generateLightningBranch(x1, y1, midX, midY, thickness, displace / 2, segments);
        generateLightningBranch(midX, midY, x2, y2, thickness, displace / 2, segments);
      }
    };

    const fireLightningBolt = () => {
      if (document.hidden) {
        scheduleStorm();
        return;
      }

      const W = canvas.width;
      const H = canvas.height;
      const strikeX = W * (0.2 + Math.random() * 0.6);
      const segments: { x1: number; y1: number; x2: number; y2: number; width: number }[] = [];
      generateLightningBranch(strikeX, 0, strikeX + (Math.random() - 0.5) * 180, H * 0.5, 2.2, 85, segments);

      const bolt: LightningBolt = { segments, alpha: 0.85, strikeX };

      setLightningFlash(0.2);
      window.setTimeout(() => setLightningFlash(0.05), 60);
      window.setTimeout(() => setLightningFlash(0.15), 110);
      window.setTimeout(() => setLightningFlash(0), 280);

      // Render only while bolt is active (6-8 frames), then stop rAF completely
      const renderBolt = () => {
        ctx.clearRect(0, 0, W, H);
        bolt.alpha -= 0.08;

        if (bolt.alpha > 0) {
          ctx.strokeStyle = `rgba(235, 245, 255, ${bolt.alpha})`;
          ctx.lineWidth = 2;
          ctx.lineCap = "round";

          for (const seg of bolt.segments) {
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
    };

    const scheduleStorm = () => {
      const delay = 24000 + Math.random() * 28000;
      stormTimer = window.setTimeout(fireLightningBolt, delay);
    };

    stormTimer = window.setTimeout(fireLightningBolt, 14000);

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

      {/* Atmospheric Ambient Sky Flash */}
      {lightningFlash > 0 && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[43] transition-opacity duration-75"
          style={{
            backgroundColor: `rgba(180, 215, 255, ${lightningFlash})`,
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
