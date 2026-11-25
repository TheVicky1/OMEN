import React, { useEffect, useRef } from 'react';
import type { HorrorAnimationProps } from './types';
import batAudio1Url from '../sound/🦇-1.mpeg?url';
import batAudio2Url from '../sound/🦇-2.mpeg?url';
import batAudio3Url from '../sound/🦇-3.mpeg?url';

// Eagerly load all 30 crisp, pinhole-free transparent bat frames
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

const TOTAL_DURATION_MS = 1900;

/**
 * 🦇 BAT — "The Midnight Swarm" (1,900 ms)
 * - Full-screen cohesive transparent bat swarm (zero green screen, zero scattered tiles).
 * - Smooth, continuous 1,900ms sweep across the entire viewport.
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

  // 2. Render single cohesive full-screen bat swarm for 1,900 ms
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

      const progress = Math.min(elapsed / TOTAL_DURATION_MS, 1);
      const frameIdx = Math.min(
        Math.floor(progress * totalFrames),
        totalFrames - 1
      );

      // Smooth fade out in the last 250ms
      let alpha = isReduced ? 0.65 : 1;
      const fadeOutStart = TOTAL_DURATION_MS - 250;
      if (elapsed > fadeOutStart) {
        alpha *= Math.max(0, (TOTAL_DURATION_MS - elapsed) / 250);
      }

      ctx.clearRect(0, 0, vw, vh);

      const img = PRELOADED_BAT_IMAGES[frameIdx];
      if (img && img.complete && img.naturalWidth > 0 && alpha > 0.01) {
        // Cover the entire viewport cleanly as one cohesive flock
        const scale = Math.max(vw / img.naturalWidth, vh / img.naturalHeight);
        const drawW = img.naturalWidth * scale;
        const drawH = img.naturalHeight * scale;
        const drawX = (vw - drawW) / 2;
        const drawY = (vh - drawH) / 2;

        ctx.globalAlpha = alpha;
        ctx.drawImage(img, drawX, drawY, drawW, drawH);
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
