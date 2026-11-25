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

const TOTAL_DURATION_MS = 900;

/**
 * 👻 GHOST — "The Phantom Crossing" (900 ms)
 * - Plays 👻-horror-animation smoothly across 900ms with 60fps cross-blended frames
 *   and continuous forward lunge scaling.
 * - Plays 👻-sound-horror.mp3 at 2.5x speed synchronized with the animation.
 */
export const GhostReaction: React.FC<HorrorAnimationProps> = ({
  intensity,
}) => {
  const isReduced = intensity === 'reduced';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // 1. Play 👻-sound-horror.mp3 at 2.5x speed and stop cleanly at 900 ms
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

  // 2. Smooth 60fps cross-blended 3,500 ms ghost lunge animation on full-screen HD canvas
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

      // Continuous fractional frame position for buttery 60fps cross-blending across 9 frames
      const exactFrame = progress * (totalFrames - 1);
      const idxA = Math.min(Math.floor(exactFrame), totalFrames - 1);
      const idxB = Math.min(idxA + 1, totalFrames - 1);
      const blend = exactFrame - idxA;

      // Smooth fade-in (first 60ms) & fade-out (last 110ms)
      let masterAlpha = isReduced ? 0.65 : 1;
      if (elapsed < 60) {
        masterAlpha *= elapsed / 60;
      } else if (elapsed > TOTAL_DURATION_MS - 110) {
        masterAlpha *= Math.max(0, (TOTAL_DURATION_MS - elapsed) / 110);
      }

      // Subtle continuous forward lunge zoom
      const lungeScale = isReduced ? 1.0 : 0.94 + progress * 0.14;

      ctx.clearRect(0, 0, vw, vh);

      const drawGhostImage = (img: HTMLImageElement | undefined, alpha: number) => {
        if (!img || !img.complete || img.naturalWidth === 0 || alpha <= 0.01) return;
        const fitScale = Math.min(vw / img.naturalWidth, vh / img.naturalHeight) * lungeScale;
        const drawW = img.naturalWidth * fitScale;
        const drawH = img.naturalHeight * fitScale;
        const drawX = (vw - drawW) / 2;
        const drawY = vh - drawH; // anchor bottom so ghost rises/lunges naturally from floor

        ctx.globalAlpha = alpha;
        ctx.drawImage(img, drawX, drawY, drawW, drawH);
      };

      drawGhostImage(PRELOADED_GHOST_IMAGES[idxA], masterAlpha * (1 - blend));
      if (idxB !== idxA) {
        drawGhostImage(PRELOADED_GHOST_IMAGES[idxB], masterAlpha * blend);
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
