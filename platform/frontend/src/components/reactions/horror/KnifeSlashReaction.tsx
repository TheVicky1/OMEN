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
 * Preload and pre-decode all 30 HD PNG frames once globally to eliminate playback stutter
 */
const PRELOADED_KNIFE_IMAGES: HTMLImageElement[] = [];
if (typeof window !== 'undefined') {
  KNIFE_FRAMES.forEach((src) => {
    const img = new Image();
    img.src = src;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
    PRELOADED_KNIFE_IMAGES.push(img);
  });
}

/**
 * Individual Camera Block Knife Slash Player
 * Uses 1280x720 HD HTML5 Canvas for true 32-bit alpha transparency and buttery-smooth playback.
 */
const KnifeCameraTilePlayer: React.FC<{
  rect: TileRect;
  duration: number;
  isReduced: boolean;
}> = ({ rect, duration, isReduced }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || PRELOADED_KNIFE_IMAGES.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    let rafId = 0;
    let lastDrawnIndex = -1;
    const startTime = performance.now();
    const animDuration = Math.min(duration, 3000); // 30 frames @ 100ms
    const totalFrames = PRELOADED_KNIFE_IMAGES.length;

    const drawIndex = (idx: number) => {
      if (idx === lastDrawnIndex) return;
      const img = PRELOADED_KNIFE_IMAGES[idx];
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        lastDrawnIndex = idx;
      }
    };

    // Draw initial frame immediately
    drawIndex(0);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / animDuration, 1);
      const targetIndex = Math.min(
        Math.floor(progress * totalFrames),
        totalFrames - 1
      );

      drawIndex(targetIndex);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        // Cleanly wipe canvas at completion of animation
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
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
        width={1280}
        height={720}
        className="w-full h-full object-cover pointer-events-none select-none"
      />
    </div>
  );
};

/**
 * Safely query exactly one bounding rect per participant camera tile
 */
function queryCameraTiles(): TileRect[] {
  if (typeof document === 'undefined') return [];

  // Target exclusively the top-level participant aspect-video containers
  const tiles = document.querySelectorAll('.aspect-video');
  const found: TileRect[] = [];
  const seen = new Set<string>();

  tiles.forEach((tile) => {
    const r = tile.getBoundingClientRect();
    // Validate visible camera tile dimensions on screen
    if (r.width > 80 && r.height > 60) {
      // Coarse grid bucket to guarantee zero duplicate registrations
      const key = `${Math.round(r.left / 20)}_${Math.round(r.top / 20)}`;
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

  return found;
}

/**
 * 🔪 KNIFE — "The Sudden Slash" (3,200 ms)
 * - Targets ONLY the camera blocks (participant video tiles) on screen.
 * - Slashes all camera blocks simultaneously with exactly ONE instance per camera block.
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

  // Synchronously compute tiles on initial mount to eliminate duplicate / delayed player mount
  const [tileRects, setTileRects] = useState<TileRect[]>(() => queryCameraTiles());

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

  // 3. Keep tile coordinates updated on viewport resize
  useEffect(() => {
    const updateTiles = () => {
      const updated = queryCameraTiles();
      if (updated.length > 0) {
        setTileRects(updated);
      }
    };

    // If initial query didn't find tiles (e.g. initial DOM layout settling), check once more next tick
    if (tileRects.length === 0) {
      const settleTimer = setTimeout(updateTiles, 30);
      return () => clearTimeout(settleTimer);
    }

    window.addEventListener('resize', updateTiles);
    return () => window.removeEventListener('resize', updateTiles);
  }, [tileRects.length]);

  return (
    <div
      data-testid="horror-reaction-knife"
      data-intensity={intensity}
      className="fixed inset-0 pointer-events-none select-none z-30"
    >
      {tileRects.map((rect, idx) => (
        <KnifeCameraTilePlayer
          key={`slash-tile-${idx}`}
          rect={rect}
          duration={duration}
          isReduced={isReduced}
        />
      ))}
    </div>
  );
};
