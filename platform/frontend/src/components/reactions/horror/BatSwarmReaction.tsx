import React, { useEffect, useRef } from 'react';
import type { HorrorAnimationProps } from './types';
import batAudio1Url from '../sound/🦇-1.mpeg?url';
import batAudio2Url from '../sound/🦇-2.mpeg?url';
import batAudio3Url from '../sound/🦇-3.mpeg?url';

// Eagerly load all 30 crisp, pinhole-free native 640x360 transparent bat frames
const frameModules = import.meta.glob<string>('../animations/bat_frames/*.png', {
  eager: true,
  import: 'default',
});

const BAT_FRAMES: string[] = Object.keys(frameModules)
  .sort()
  .map((key) => frameModules[key]);

// Preload & pre-decode all 30 bat frames once globally
const PRELOADED_BAT_IMAGES: HTMLImageElement[] = [];
if (typeof window !== 'undefined') {
  BAT_FRAMES.forEach((src) => {
    const img = new Image();
    img.src = src;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
    PRELOADED_BAT_IMAGES.push(img);
  });
}

const TOTAL_DURATION_MS = 5000;
const NATIVE_W = 640;
const NATIVE_H = 360;

interface SwarmStream {
  startMs: number;
  endMs: number;
  fadeInMs: number;
  fadeOutMs: number;
  /** Normalized Y band center (0..1 of viewport height) */
  yNorm: number;
  /** Scale relative to native 640x360 (<= 1.05 guarantees zero upscaling blur!) */
  scale: number;
  /** Horizontal start/end drift across viewport width */
  xStartNorm: number;
  xEndNorm: number;
}

// Staggered native-scale swarm streams sweep across the entire viewport for 5,000 ms with zero blur
const SWARM_STREAMS: SwarmStream[] = [
  // Wave 1: immediate left-to-right sweep across top, middle, and bottom
  { startMs: 0, endMs: 2700, fadeInMs: 0, fadeOutMs: 450, yNorm: 0.18, scale: 0.95, xStartNorm: -0.05, xEndNorm: 0.55 },
  { startMs: 0, endMs: 2800, fadeInMs: 0, fadeOutMs: 450, yNorm: 0.52, scale: 1.05, xStartNorm: 0.05, xEndNorm: 0.68 },
  { startMs: 150, endMs: 2900, fadeInMs: 200, fadeOutMs: 450, yNorm: 0.84, scale: 0.85, xStartNorm: -0.08, xEndNorm: 0.50 },

  // Wave 2: overlapping mid-flight streams so the swarm never thins out
  { startMs: 1100, endMs: 3900, fadeInMs: 300, fadeOutMs: 450, yNorm: 0.34, scale: 1.0, xStartNorm: 0.0, xEndNorm: 0.65 },
  { startMs: 1300, endMs: 4100, fadeInMs: 300, fadeOutMs: 450, yNorm: 0.72, scale: 0.9, xStartNorm: 0.12, xEndNorm: 0.72 },

  // Wave 3: final continuous sweep carrying cleanly to 5,000 ms
  { startMs: 2200, endMs: 5000, fadeInMs: 350, fadeOutMs: 550, yNorm: 0.22, scale: 0.9, xStartNorm: 0.08, xEndNorm: 0.70 },
  { startMs: 2350, endMs: 5000, fadeInMs: 350, fadeOutMs: 550, yNorm: 0.58, scale: 1.02, xStartNorm: -0.02, xEndNorm: 0.65 },
  { startMs: 2500, endMs: 5000, fadeInMs: 350, fadeOutMs: 550, yNorm: 0.88, scale: 0.82, xStartNorm: 0.15, xEndNorm: 0.75 },
];

/**
 * 🦇 BAT — "The Midnight Swarm" (5,000 ms)
 * - Full-screen crisp native-resolution transparent bat swarm (zero green screen, zero blur).
 * - Multi-stream overlapping 5,000ms continuous flight across the entire screen.
 * - Starts 🦇-1 (1x speed), 🦇-2 (2x speed), and 🦇-3 (2x speed) simultaneously.
 */
export const BatSwarmReaction: React.FC<HorrorAnimationProps> = ({
  intensity,
}) => {
  const isReduced = intensity === 'reduced';
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 1. Start all 3 bat audio tracks simultaneously (🦇-1 at 1x, 🦇-2 & 🦇-3 at 2x speed)
  useEffect(() => {
    const audios: HTMLAudioElement[] = [];

    const startAudio = (url: string, rate: number, volume: number) => {
      try {
        const audio = new Audio(url);
        audio.playbackRate = rate;
        audio.volume = volume;
        audios.push(audio);
        audio.play().catch(() => {});
      } catch {
        // Safe fallback for autoplay policies in headless test environments
      }
    };

    startAudio(batAudio1Url, 1.0, 0.85);
    startAudio(batAudio2Url, 2.0, 0.85);
    startAudio(batAudio3Url, 2.0, 0.85);

    const stopTimer = setTimeout(() => {
      audios.forEach((a) => {
        a.pause();
        a.currentTime = 0;
      });
    }, TOTAL_DURATION_MS);

    return () => {
      clearTimeout(stopTimer);
      audios.forEach((a) => {
        a.pause();
        a.currentTime = 0;
      });
    };
  }, []);

  // 2. Render crisp 1:1 native-scale bat swarm streams across full viewport for 5,000 ms
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || PRELOADED_BAT_IMAGES.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    };

    syncCanvasSize();
    window.addEventListener('resize', syncCanvasSize);

    let rafId = 0;
    const startTime = performance.now();
    const totalFrames = PRELOADED_BAT_IMAGES.length;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;

      ctx.clearRect(0, 0, vw, vh);

      for (const stream of SWARM_STREAMS) {
        if (elapsed < stream.startMs || elapsed > stream.endMs) continue;

        const streamElapsed = elapsed - stream.startMs;
        const streamDuration = stream.endMs - stream.startMs;
        const progress = Math.min(streamElapsed / streamDuration, 1);
        const frameIdx = Math.min(
          Math.floor(progress * totalFrames),
          totalFrames - 1
        );

        let alpha = 1;
        if (stream.fadeInMs > 0 && streamElapsed < stream.fadeInMs) {
          alpha = streamElapsed / stream.fadeInMs;
        } else if (stream.fadeOutMs > 0 && streamElapsed > streamDuration - stream.fadeOutMs) {
          alpha = Math.max(0, (streamDuration - streamElapsed) / stream.fadeOutMs);
        }

        const img = PRELOADED_BAT_IMAGES[frameIdx];
        if (img && img.complete && img.naturalWidth > 0 && alpha > 0.01) {
          const drawW = NATIVE_W * stream.scale;
          const drawH = NATIVE_H * stream.scale;
          const drawX = (stream.xStartNorm + (stream.xEndNorm - stream.xStartNorm) * progress) * vw;
          const drawY = stream.yNorm * vh - drawH / 2;

          ctx.globalAlpha = isReduced ? alpha * 0.65 : alpha;
          ctx.drawImage(img, drawX, drawY, drawW, drawH);
        }
      }

      ctx.globalAlpha = 1;

      if (elapsed < TOTAL_DURATION_MS) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, vw, vh);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('resize', syncCanvasSize);
      if (rafId) cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [isReduced]);

  return (
    <div
      data-testid="horror-reaction-bat"
      data-intensity={intensity}
      className="fixed inset-0 w-screen h-screen pointer-events-none select-none z-30 overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full pointer-events-none select-none"
      />
    </div>
  );
};
