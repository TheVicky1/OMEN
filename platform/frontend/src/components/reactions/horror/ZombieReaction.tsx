import React, { useEffect, useRef, useState } from 'react';
import type { HorrorAnimationProps } from './types';
import zombieAudioUrl from '../sound/🧟-sound-horror.mp3';
import fallbackGifUrl from '../animations/🧟-horror-animation.gif';

// Eagerly load all 30 HD transparent zombie frames
const frameModules = import.meta.glob<string>('../animations/zombie_frames/*.png', {
  eager: true,
  import: 'default',
});

const ZOMBIE_FRAMES: string[] = Object.keys(frameModules)
  .sort()
  .map((key) => frameModules[key]);

// Preload & pre-decode all 30 zombie frames once globally to eliminate any decode stutter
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
 * 🧟 ZOMBIE — "The Undead Jumpscare"
 * - Live-action realistic undead zombie with decaying rotten flesh, crazy eyes, bloody torn shirt,
 *   and roaring gaping jaw.
 * - 30 HD transparent frames rendered at 60fps on a hardware-accelerated full-screen canvas.
 * - Synchronized real guttural undead voice: low throat rattle rising into an ear-piercing snarling roar.
 * - Cinematic bloody vignette, explosive forward lunge scaling, screen tremor, and visceral blood splatters.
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
  const [showBloodSplatter, setShowBloodSplatter] = useState(false);

  // 1. Play real undead voice audio track synchronized with reaction lifecycle
  useEffect(() => {
    try {
      const audio = new Audio(zombieAudioUrl);
      audio.volume = isReduced ? 0.6 : 0.95;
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

  // 2. Trigger stage shake and blood splatters right as the zombie lunges and roars
  useEffect(() => {
    if (isReduced) return;

    // The zombie's jaw snaps open at ~40% into the duration (around 1,100ms)
    const roarTime = duration * 0.4;
    const roarTimer = setTimeout(() => {
      setShowBloodSplatter(true);
      onTriggerStageShake?.();
    }, roarTime);

    return () => clearTimeout(roarTimer);
  }, [duration, isReduced, onTriggerStageShake]);

  // 3. Smooth 60fps canvas frame rendering with dynamic jumpscare forward lunge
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

      // Master opacity: quick 80ms fade-in, steady, then fade-out in last 180ms
      let masterAlpha = isReduced ? 0.75 : 1;
      if (elapsed < 80) {
        masterAlpha *= elapsed / 80;
      } else if (elapsed > duration - 180) {
        masterAlpha *= Math.max(0, (duration - elapsed) / 180);
      }

      // Dynamic cinematic jumpscare forward lunge:
      // - Phase 1 (progress < 0.38): slow menacing creep (scale 0.88 -> 0.95)
      // - Phase 2 (progress >= 0.38): explosive lunge forward (scale 0.95 -> 1.28) with screen shake
      let lungeScale = 1.0;
      let shakeX = 0;
      let shakeY = 0;

      if (!isReduced) {
        if (progress < 0.38) {
          lungeScale = 0.88 + (progress / 0.38) * 0.07;
        } else {
          const lungeProgress = (progress - 0.38) / 0.62;
          lungeScale = 0.95 + Math.pow(lungeProgress, 0.7) * 0.33;
          // Violent tremor during the roar
          if (lungeProgress < 0.75) {
            const tremor = (1 - lungeProgress / 0.75) * 8;
            shakeX = Math.sin(now * 0.08) * tremor;
            shakeY = Math.cos(now * 0.09) * tremor;
          }
        }
      }

      ctx.clearRect(0, 0, vw, vh);

      const img = PRELOADED_ZOMBIE_IMAGES[frameIdx];
      if (img && img.complete && img.naturalWidth > 0 && masterAlpha > 0.01) {
        const fitScale = Math.min(vw / img.naturalWidth, vh / img.naturalHeight) * lungeScale;
        const drawW = img.naturalWidth * fitScale;
        const drawH = img.naturalHeight * fitScale;
        const drawX = (vw - drawW) / 2 + shakeX;
        const drawY = (vh - drawH) / 2 + shakeY + 20;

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
      {/* 1. Cinematic dark blood-red horror vignette */}
      {!isReduced && (
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, transparent 30%, rgba(35, 4, 4, 0.65) 75%, rgba(10, 0, 0, 0.88) 100%)',
            animation: `omen-zombie-vignette ${duration}ms ease-in-out forwards`,
          }}
        />
      )}

      {/* 2. Realistic blood splatters across the screen when the zombie roars */}
      {showBloodSplatter && !isReduced && (
        <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
          {/* Top-left splatter */}
          <div
            className="absolute top-6 left-10 w-44 h-44 rounded-full pointer-events-none opacity-80 filter blur-[0.5px]"
            style={{
              background: 'radial-gradient(circle at 35% 35%, rgba(185, 28, 28, 0.85), rgba(127, 29, 29, 0.4) 65%, transparent 75%)',
              clipPath: 'polygon(20% 0%, 80% 10%, 100% 35%, 85% 70%, 95% 95%, 50% 80%, 15% 90%, 0% 50%, 10% 25%)',
              animation: 'omen-blood-spray 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            }}
          />
          {/* Bottom-right splatter */}
          <div
            className="absolute bottom-10 right-14 w-56 h-56 rounded-full pointer-events-none opacity-75 filter blur-[0.5px]"
            style={{
              background: 'radial-gradient(circle at 45% 45%, rgba(153, 27, 27, 0.9), rgba(100, 15, 15, 0.45) 60%, transparent 75%)',
              clipPath: 'polygon(30% 0%, 75% 15%, 90% 45%, 100% 85%, 65% 95%, 35% 85%, 10% 75%, 0% 30%, 15% 15%)',
              animation: 'omen-blood-spray 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            }}
          />
          {/* Center spray drops */}
          <div
            className="absolute top-1/3 right-1/4 w-20 h-20 rounded-full pointer-events-none opacity-70"
            style={{
              background: 'radial-gradient(circle, rgba(220, 38, 38, 0.8), transparent 70%)',
              animation: 'omen-blood-spray 1s ease-out forwards',
            }}
          />
        </div>
      )}

      {/* 3. Hardware-accelerated full-screen 60fps canvas */}
      <canvas
        ref={canvasRef}
        className="relative w-full h-full pointer-events-none select-none filter contrast-110 drop-shadow-[0_0_45px_rgba(185,28,28,0.35)]"
      />

      {/* 4. Headless fallback for jsdom / automated testing environments */}
      <noscript>
        <img
          src={fallbackGifUrl}
          alt="Zombie Jumpscare Reaction"
          className="w-auto h-[90vh] object-contain mx-auto"
        />
      </noscript>
    </div>
  );
};
