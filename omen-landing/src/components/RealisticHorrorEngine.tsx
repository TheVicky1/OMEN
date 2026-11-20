import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "../hooks/fx";
import type { EntryMode } from "./Gate";

// ── Types ───────────────────────────────────────────────────────────────────

interface StickyDrip {
  x: number;
  y: number;
  vy: number;
  headRadius: number;
  tailLength: number;
  maxTailLength: number;
  stage: "pooling" | "stretching" | "sliding";
  holdFrames: number;
  alpha: number;
  wobble: number;
  wobbleSpeed: number;
  trailPoints: { x: number; y: number; w: number }[];
}

interface LightningBolt {
  segments: { x1: number; y1: number; x2: number; y2: number; width: number }[];
  alpha: number;
  strikeX: number;
}

export function RealisticHorrorEngine({ mode }: { mode: EntryMode | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [lightningFlash, setLightningFlash] = useState(0);

  useEffect(() => {
    if (reducedMotion() || mode === "calm") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize, { passive: true });

    // ── Realistic Liquid Blood Drip System (Controlled & Natural) ───────────
    const drips: StickyDrip[] = [];

    const createDrip = (atTop = true): StickyDrip => {
      const startX = W * (0.04 + Math.random() * 0.92);
      const isShortBead = Math.random() < 0.45;
      const isStream = Math.random() < 0.22;
      const maxLen = isShortBead
        ? 28 + Math.random() * 55
        : isStream
          ? 220 + Math.random() * 320
          : 90 + Math.random() * 140;

      return {
        x: startX,
        y: atTop ? 0 : Math.random() * (H * 0.3),
        vy: 0.25 + Math.random() * 0.65,
        headRadius: 2.4 + Math.random() * 2.6,
        tailLength: 0,
        maxTailLength: maxLen,
        stage: "pooling",
        holdFrames: Math.floor(60 + Math.random() * 160),
        alpha: 0.82 + Math.random() * 0.16,
        wobble: 0,
        wobbleSpeed: 0.02 + Math.random() * 0.035,
        trailPoints: [{ x: startX, y: 0, w: 2.2 + Math.random() * 2.2 }],
      };
    };

    const initialCount = Math.min(10, Math.floor(W / 180));
    for (let i = 0; i < initialCount; i++) {
      drips.push(createDrip(false));
    }

    // ── Distant Thunderstorm Sheet Lightning System ─────────────────────────
    let lightningBolts: LightningBolt[] = [];
    let stormTimeout: number;

    const generateLightningBranch = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      thickness: number,
      displace: number,
      segments: { x1: number; y1: number; x2: number; y2: number; width: number }[]
    ) => {
      if (displace < 7) {
        segments.push({ x1, y1, x2, y2, width: Math.max(0.8, thickness) });
      } else {
        const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
        const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * displace;
        generateLightningBranch(x1, y1, midX, midY, thickness, displace / 2, segments);
        generateLightningBranch(midX, midY, x2, y2, thickness, displace / 2, segments);

        if (Math.random() < 0.28 && displace > 16) {
          const forkAngle = (Math.random() - 0.5) * 1.1;
          const len = displace * 1.5;
          const bx = midX + Math.sin(forkAngle) * len;
          const by = midY + Math.cos(forkAngle) * len;
          generateLightningBranch(midX, midY, bx, by, thickness * 0.5, displace / 2.2, segments);
        }
      }
    };

    const scheduleNextLightning = () => {
      const delay = 18000 + Math.random() * 24000;
      stormTimeout = window.setTimeout(() => {
        triggerAtmosphericLightning();
        scheduleNextLightning();
      }, delay);
    };

    const triggerAtmosphericLightning = () => {
      if (document.hidden) return;
      const strikeX = W * (0.2 + Math.random() * 0.6);
      const segments: { x1: number; y1: number; x2: number; y2: number; width: number }[] = [];
      generateLightningBranch(strikeX, 0, strikeX + (Math.random() - 0.5) * 160, H * 0.55, 2.5, 90, segments);

      lightningBolts.push({
        segments,
        alpha: 0.72,
        strikeX,
      });

      setLightningFlash(0.24);
      window.setTimeout(() => setLightningFlash(0.06), 70);
      window.setTimeout(() => setLightningFlash(0.18), 120);
      window.setTimeout(() => setLightningFlash(0), 320);
    };

    const initialLightTimeout = window.setTimeout(triggerAtmosphericLightning, 8000);
    scheduleNextLightning();

    // ── Main Simulation Render Loop ─────────────────────────────────────────
    const render = () => {
      ctx.clearRect(0, 0, W, H);

      // 1. Distant Storm Sheet Lightning
      if (lightningBolts.length > 0) {
        ctx.save();
        for (let i = lightningBolts.length - 1; i >= 0; i--) {
          const b = lightningBolts[i];
          b.alpha -= 0.035;

          const flashGrad = ctx.createRadialGradient(b.strikeX, 0, 10, b.strikeX, H * 0.35, W * 0.65);
          flashGrad.addColorStop(0, `rgba(185, 215, 255, ${b.alpha * 0.18})`);
          flashGrad.addColorStop(0.5, `rgba(140, 175, 235, ${b.alpha * 0.08})`);
          flashGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = flashGrad;
          ctx.fillRect(0, 0, W, H);

          ctx.shadowColor = "rgba(180, 220, 255, 0.9)";
          ctx.shadowBlur = 14;
          ctx.strokeStyle = `rgba(235, 245, 255, ${b.alpha})`;
          ctx.lineCap = "round";

          for (const seg of b.segments) {
            ctx.lineWidth = seg.width;
            ctx.beginPath();
            ctx.moveTo(seg.x1, seg.y1);
            ctx.lineTo(seg.x2, seg.y2);
            ctx.stroke();
          }

          if (b.alpha <= 0) lightningBolts.splice(i, 1);
        }
        ctx.restore();
      }

      // 2. Realistic Liquid Blood Drips
      for (let i = drips.length - 1; i >= 0; i--) {
        const d = drips[i];
        d.wobble += d.wobbleSpeed;

        if (d.stage === "pooling") {
          d.holdFrames--;
          if (d.holdFrames <= 0) d.stage = "stretching";
        } else if (d.stage === "stretching") {
          d.tailLength += d.vy * 0.85;
          d.y += d.vy * 0.85;
          const wobbleX = d.x + Math.sin(d.wobble) * 0.8;
          d.trailPoints.push({ x: wobbleX, y: d.y, w: Math.max(1.2, d.headRadius * 0.75) });

          if (d.tailLength >= d.maxTailLength * 0.45) d.stage = "sliding";
        } else if (d.stage === "sliding") {
          d.y += d.vy * 1.15;
          d.tailLength += d.vy * 1.15;
          const wobbleX = d.x + Math.sin(d.wobble) * 1.2;
          d.trailPoints.push({ x: wobbleX, y: d.y, w: Math.max(1.0, d.headRadius * 0.6) });

          if (d.tailLength >= d.maxTailLength) {
            d.alpha -= 0.0035;
          }
        }

        // Render arterial blood stream
        if (d.trailPoints.length > 1) {
          ctx.save();
          ctx.lineCap = "round";
          ctx.lineJoin = "round";

          ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
          ctx.shadowBlur = 4;
          ctx.shadowOffsetY = 2;

          for (let p = 0; p < d.trailPoints.length - 1; p++) {
            const p1 = d.trailPoints[p];
            const p2 = d.trailPoints[p + 1];
            const streamAlpha = d.alpha * (p / d.trailPoints.length * 0.4 + 0.6);

            ctx.strokeStyle = `rgba(100, 4, 12, ${streamAlpha})`;
            ctx.lineWidth = p1.w + 1.2;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();

            ctx.strokeStyle = `rgba(50, 0, 4, ${streamAlpha})`;
            ctx.lineWidth = Math.max(0.6, p1.w * 0.55);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }

          const headX = d.trailPoints[d.trailPoints.length - 1].x;
          const headY = d.trailPoints[d.trailPoints.length - 1].y;

          const dropGrad = ctx.createRadialGradient(
            headX - d.headRadius * 0.28,
            headY - d.headRadius * 0.28,
            d.headRadius * 0.12,
            headX,
            headY,
            d.headRadius
          );
          dropGrad.addColorStop(0, `rgba(180, 16, 28, ${d.alpha})`);
          dropGrad.addColorStop(0.55, `rgba(90, 4, 10, ${d.alpha})`);
          dropGrad.addColorStop(1, `rgba(35, 0, 2, ${d.alpha})`);

          ctx.fillStyle = dropGrad;
          ctx.beginPath();
          ctx.arc(headX, headY, d.headRadius, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        }

        if (d.alpha <= 0 || d.y > H + 50) {
          drips.splice(i, 1);
          if (Math.random() < 0.65) drips.push(createDrip(true));
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      clearTimeout(initialLightTimeout);
      clearTimeout(stormTimeout);
    };
  }, [mode]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[105] overflow-hidden"
    >
      <canvas ref={canvasRef} className="h-full w-full object-cover" />

      {lightningFlash > 0 && (
        <div
          className="pointer-events-none absolute inset-0 bg-white transition-opacity duration-100"
          style={{ opacity: lightningFlash }}
        />
      )}
    </div>
  );
}
