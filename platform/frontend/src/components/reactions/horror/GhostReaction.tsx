import React, { useEffect, useRef } from 'react';
import type { HorrorAnimationProps } from './types';
import ghostAudioUrl from '../sound/👻-sound-horror.mp3';

// Eagerly load all 9 HD 1018x676 transparent ghost frames
const frameModules = import.meta.glob<string>('../animations/ghost_frames/*.png', {
  eager: true,
  import: 'default',
});

const GHOST_FRAMES: string[] = Object.keys(frameModules)
  .sort()
  .map((key) => frameModules[key]);

// Preload & pre-decode all 9 ghost frames once globally
const PRELOADED_GHOST_IMAGES: HTMLImageElement[] = [];
if (typeof window !== 'undefined') {
  GHOST_FRAMES.forEach((src) => {
    const img = new Image();
    img.src = src;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
    PRELOADED_GHOST_IMAGES.push(img);
  });
}

const TOTAL_DURATION_MS = 1650;

/**
 * 👻 GHOST — "The Phantom Crossing" (1,650 ms)
 * - Plays 👻-horror-animation across 1,650ms with solid-opacity frames (zero alpha-dip blinking)
 *   and continuous 60fps forward lunge scaling.
 * - Plays 👻-sound-horror.mp3 at 2.5x speed synchronized with the animation.
 */
export const GhostReaction: React.FC<HorrorAnimationProps> = ({
  intensity,
}) => {
  const isReduced = intensity === 'reduced';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // 1. Play 👻-sound-horror.mp3 at 2.5x speed and stop cleanly at 1,650 ms
  useEffect(() => {
    try {
      const audio = new Audio(ghostAudioUrl);
      audio.playbackRate = 2.5;
      audio.volume = 0.9;
      audioRef.current = audio;
      audio.play().catch(() => {});
    } catch {
      // Safe fallback for autoplay policies in automated test runners
    }

    const stopTimer = setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
    }, TOTAL_DURATION_MS);

    return () => {
      clearTimeout(stopTimer);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
    };
  }, []);

  // 2. Smooth 60fps solid-opacity 1,650 ms ghost lunge animation on full-screen HD canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || PRELOADED_GHOST_IMAGES.length === 0) return;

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
    const totalFrames = PRELOADED_GHOST_IMAGES.length;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;

      const progress = Math.min(elapsed / TOTAL_DURATION_MS, 1);
      const frameIdx = Math.min(
        Math.floor(progress * totalFrames),
        totalFrames - 1
      );

      // Smooth fade-in (first 60ms) & fade-out (last 120ms)
      let masterAlpha = isReduced ? 0.65 : 1;
      if (elapsed < 60) {
        masterAlpha *= elapsed / 60;
      } else if (elapsed > TOTAL_DURATION_MS - 120) {
        masterAlpha *= Math.max(0, (TOTAL_DURATION_MS - elapsed) / 120);
      }

      // Continuous 60fps forward lunge zoom keeps motion seamless across all frames
      const lungeScale = isReduced ? 1.0 : 0.94 + progress * 0.16;

      ctx.clearRect(0, 0, vw, vh);

      const img = PRELOADED_GHOST_IMAGES[frameIdx];
      if (img && img.complete && img.naturalWidth > 0 && masterAlpha > 0.01) {
        const fitScale = Math.min(vw / img.naturalWidth, vh / img.naturalHeight) * lungeScale;
        const drawW = img.naturalWidth * fitScale;
        const drawH = img.naturalHeight * fitScale;
        const drawX = (vw - drawW) / 2;
        const drawY = vh - drawH;

        ctx.globalAlpha = masterAlpha;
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
      data-testid="horror-reaction-ghost"
      data-intensity={intensity}
      className="fixed inset-0 w-screen h-screen pointer-events-none select-none z-30 overflow-hidden"
    >
      {/* Subtle dark atmospheric vignette */}
      {!isReduced && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, transparent 35%, rgba(2, 6, 12, 0.72) 100%)',
          }}
        />
      )}

      <canvas
        ref={canvasRef}
        className="relative w-full h-full pointer-events-none select-none"
      />
    </div>
  );
};
