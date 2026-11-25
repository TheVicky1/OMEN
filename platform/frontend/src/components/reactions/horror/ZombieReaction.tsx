import React, { useEffect, useRef } from 'react';
import type { HorrorAnimationProps } from './types';
import zombieAudioUrl from '../sound/🧟-sound-horror.mp3';
import fallbackGifUrl from '../animations/🧟-horror-animation.gif';

// Eagerly load all 23 unbroken HD 1280x720 transparent zombie frames (zombie_07..zombie_29)
const frameModules = import.meta.glob<string>('../animations/zombie_frames/*.png', {
  eager: true,
  import: 'default',
});

const ZOMBIE_FRAMES: string[] = Object.keys(frameModules)
  .sort()
  .map((key) => frameModules[key]);

// Preload & pre-decode all zombie frames once globally to eliminate decode stutter
const PRELOADED_ZOMBIE_IMAGES: HTMLImageElement[] = [];
if (typeof window !== 'undefined') {
  ZOMBIE_FRAMES.forEach((src) => {
    const img = new Image();
    img.src = src;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
    PRELOADED_ZOMBIE_IMAGES.push(img);
  });
}

/**
 * 🧟 ZOMBIE — "The Undead Jumpscare" (2,800 ms)
 * - 23 unbroken HD 1280x720 transparent frames rendered at 60fps on a DPR-aware canvas,
 *   anchored flush to the bottom-center of the viewport with feathered edges.
 * - Synchronized scary possession roar audio track (`🧟-sound-horror.mp3`).
 */
export const ZombieReaction: React.FC<HorrorAnimationProps> = ({
  reaction,
  intensity,
  onTriggerStageShake,
}) => {
  const isReduced = intensity === 'reduced';
  const duration = reaction.durationMs || 2800;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // 1. Play synchronized scary zombie roar audio
  useEffect(() => {
    try {
      const audio = new Audio(zombieAudioUrl);
      audio.volume = isReduced ? 0.55 : 0.92;
      audio.playbackRate = 1.3;
      audioRef.current = audio;
      audio.play().catch(() => {
        // Safe fallback for autoplay policies in automated test runners
      });
    } catch {
      // Audio playback fallback
    }

    const stopTimer = setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
    }, duration);

    return () => {
      clearTimeout(stopTimer);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
    };
  }, [duration, isReduced]);

  // 2. Trigger subtle stage shake when the zombie lunges into full roar
  useEffect(() => {
    if (isReduced) return;
    const roarTimer = setTimeout(() => {
      onTriggerStageShake?.();
    }, Math.round(duration * 0.4));

    return () => clearTimeout(roarTimer);
  }, [duration, isReduced, onTriggerStageShake]);

  // 3. Smooth 60fps DPR-aware canvas rendering anchored flush at bottom center
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || PRELOADED_ZOMBIE_IMAGES.length === 0) return;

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
    const totalFrames = PRELOADED_ZOMBIE_IMAGES.length;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;

      const progress = Math.min(elapsed / duration, 1);
      const frameIdx = Math.min(
        Math.floor(progress * totalFrames),
        totalFrames - 1
      );

      // Smooth fade-in (first 100ms) and fade-out (last 200ms)
      let masterAlpha = isReduced ? 0.72 : 1;
      if (elapsed < 100) {
        masterAlpha *= elapsed / 100;
      } else if (elapsed > duration - 200) {
        masterAlpha *= Math.max(0, (duration - elapsed) / 200);
      }

      // Crisp, restrained forward lunge (0.86 -> 1.04) so HD resolution stays sharp
      let lungeScale = 0.92;
      let shakeX = 0;
      let shakeY = 0;

      if (!isReduced) {
        if (progress < 0.38) {
          lungeScale = 0.86 + (progress / 0.38) * 0.06;
        } else {
          const lungeProgress = (progress - 0.38) / 0.62;
          lungeScale = 0.92 + Math.pow(lungeProgress, 0.75) * 0.12;
          if (lungeProgress < 0.7) {
            const tremor = (1 - lungeProgress / 0.7) * 4;
            shakeX = Math.sin(now * 0.08) * tremor;
            shakeY = Math.cos(now * 0.09) * (tremor * 0.5);
          }
        }
      }

      ctx.clearRect(0, 0, vw, vh);

      const img = PRELOADED_ZOMBIE_IMAGES[frameIdx];
      if (img && img.complete && img.naturalWidth > 0 && masterAlpha > 0.01) {
        const fitScale =
          Math.min((vw * 0.9) / img.naturalWidth, (vh * 0.9) / img.naturalHeight) *
          lungeScale;
        const drawW = img.naturalWidth * fitScale;
        const drawH = img.naturalHeight * fitScale;
        const drawX = (vw - drawW) / 2 + shakeX;
        const drawY = vh - drawH + Math.max(0, shakeY);

        ctx.globalAlpha = masterAlpha;
        ctx.drawImage(img, drawX, drawY, drawW, drawH);
      }

      ctx.globalAlpha = 1;

      if (elapsed < duration) {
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
  }, [duration, isReduced]);

  return (
    <div
      data-testid="horror-reaction-zombie"
      data-intensity={intensity}
      className="fixed inset-0 w-screen h-screen pointer-events-none select-none z-30 overflow-hidden"
    >
      {/* Clean, subtle dark edge vignette */}
      {!isReduced && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 55%, transparent 42%, rgba(0, 0, 0, 0.58) 100%)',
          }}
        />
      )}

      {/* Hardware-accelerated full-screen 60fps canvas */}
      <canvas
        ref={canvasRef}
        className="relative w-full h-full pointer-events-none select-none"
      />

      {/* Headless fallback for jsdom / automated testing environments */}
      <noscript>
        <img
          src={fallbackGifUrl}
          alt="Zombie Jumpscare Reaction"
          className="w-auto h-[85vh] object-contain mx-auto"
        />
      </noscript>
    </div>
  );
};
