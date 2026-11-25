import React, { useEffect, useRef, useState } from 'react';
import type { HorrorAnimationProps } from './types';
import knifeAudioUrl from '../sound/🔪-sound-horror.mp3';

// Eagerly load all 30 perfectly keyed transparent PNG frames
const frameModules = import.meta.glob<string>('../animations/knife_frames/*.png', {
  eager: true,
  import: 'default',
});

const KNIFE_FRAMES: string[] = Object.keys(frameModules)
  .sort()
  .map((key) => frameModules[key]);

interface TileRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * Individual Camera Block Knife Slash Player
 * Uses HTML5 Canvas for true 32-bit alpha transparency (ZERO green screen, ZERO palette artifacts).
 */
const KnifeCameraTilePlayer: React.FC<{
  rect: TileRect;
  duration: number;
  isReduced: boolean;
}> = ({ rect, duration, isReduced }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || KNIFE_FRAMES.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Preload all 30 frames in advance to ensure 60fps zero-decode playback
    const images: HTMLImageElement[] = [];
    KNIFE_FRAMES.forEach((src, idx) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        if (idx === 0 && ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
      };
      images.push(img);
    });

    let rafId = 0;
    const startTime = performance.now();
    const animDuration = Math.min(duration, 3000); // 30 frames @ 100ms
    const totalFrames = KNIFE_FRAMES.length;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / animDuration, 1);
      const targetIndex = Math.min(
        Math.floor(progress * totalFrames),
        totalFrames - 1
      );

      const currentImg = images[targetIndex];
      if (currentImg && currentImg.complete && ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(currentImg, 0, 0, canvas.width, canvas.height);
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [duration]);

  return (
    <div
      className="fixed pointer-events-none select-none rounded-xl overflow-hidden z-40"
      style={{
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        animation: isReduced
          ? `omen-reduced-fade ${duration}ms ease-in-out forwards`
          : undefined,
      }}
    >
      <canvas
        ref={canvasRef}
        width={640}
        height={360}
        className="w-full h-full object-cover pointer-events-none select-none filter drop-shadow-[0_0_12px_rgba(225,29,72,0.65)]"
      />
    </div>
  );
};

/**
 * 🔪 KNIFE — "The Sudden Slash" (3,200 ms)
 * - 100% Transparent: Zero green screen, zero watermark.
 * - Targets ONLY the camera blocks (participant video tiles) on screen.
 * - If multiple users are in the meeting, slashes all camera blocks simultaneously.
 * - Plays 🔪-sound-horror.mp3 after exactly 100 milliseconds delay.
 * - Triggers stage shake on impact in full intensity mode.
 */
export const KnifeSlashReaction: React.FC<HorrorAnimationProps> = ({
  reaction,
  intensity,
  onTriggerStageShake,
}) => {
  const isReduced = intensity === 'reduced';
  const duration = reaction.durationMs || 3200;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [tileRects, setTileRects] = useState<TileRect[]>([]);

  // 1. Play audio after EXACTLY 100 milliseconds
  useEffect(() => {
    const audioTimer = setTimeout(() => {
      try {
        const audio = new Audio(knifeAudioUrl);
        audio.volume = 0.9;
        audioRef.current = audio;
        audio.play().catch(() => {});
      } catch {
        // Safe fallback for autoplay policies in automated test runners
      }
    }, 100);

    return () => {
      clearTimeout(audioTimer);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
    };
  }, []);

  // 2. Trigger brief stage micro-shake precisely at slash impact
  useEffect(() => {
    if (isReduced || !onTriggerStageShake) return;
    const impactTimer = setTimeout(() => {
      onTriggerStageShake();
    }, 680);
    return () => clearTimeout(impactTimer);
  }, [isReduced, onTriggerStageShake]);

  // 3. Query all participant camera blocks on screen
  useEffect(() => {
    const updateTiles = () => {
      const candidates = document.querySelectorAll(
        '.aspect-video, [data-participant-id], .rounded-xl.overflow-hidden'
      );
      
      const found: TileRect[] = [];
      const seen = new Set<string>();

      candidates.forEach((el) => {
        const tile = el.closest('.aspect-video') || el;
        const r = tile.getBoundingClientRect();
        
        // Match visible participant video tiles
        if (r.width > 80 && r.height > 60) {
          const key = `${Math.round(r.left)}-${Math.round(r.top)}-${Math.round(r.width)}`;
          if (!seen.has(key)) {
            seen.add(key);
            found.push({
              top: r.top,
              left: r.left,
              width: r.width,
              height: r.height,
            });
          }
        }
      });

      setTileRects(found);
    };

    updateTiles();
    window.addEventListener('resize', updateTiles);
    return () => window.removeEventListener('resize', updateTiles);
  }, []);

  return (
    <div
      data-testid="horror-reaction-knife"
      data-intensity={intensity}
      className="fixed inset-0 pointer-events-none select-none z-30"
    >
      {tileRects.length > 0 ? (
        // Render slashing knife & dripping blood cut on every camera block simultaneously
        tileRects.map((rect, idx) => (
          <KnifeCameraTilePlayer
            key={`slash-tile-${idx}`}
            rect={rect}
            duration={duration}
            isReduced={isReduced}
          />
        ))
      ) : (
        // Fallback for headless test environments (jsdom) or before first layout pass
        <KnifeCameraTilePlayer
          rect={{
            top: 0,
            left: 0,
            width: typeof window !== 'undefined' ? window.innerWidth : 800,
            height: typeof window !== 'undefined' ? window.innerHeight : 600,
          }}
          duration={duration}
          isReduced={isReduced}
        />
      )}
    </div>
  );
};
