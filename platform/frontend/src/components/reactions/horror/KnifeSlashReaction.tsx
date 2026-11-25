import React, { useEffect, useRef, useState } from 'react';
import type { HorrorAnimationProps } from './types';
import knifeGifUrl from '../animations/🔪-horror-animation.gif';
import knifeAudioUrl from '../sound/🔪-sound-horror.mp3';

interface TileRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * 🔪 KNIFE — "The Sudden Slash" (3,200 ms)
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
          <div
            key={`slash-tile-${idx}`}
            className="fixed pointer-events-none select-none rounded-xl overflow-hidden flex items-center justify-center z-30 shadow-[0_0_20px_rgba(225,29,72,0.4)]"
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
            <img
              src={knifeGifUrl}
              alt="Knife Slash on Camera"
              className="w-full h-full object-cover pointer-events-none select-none filter contrast-125 drop-shadow-[0_0_15px_rgba(225,29,72,0.7)]"
              draggable={false}
            />
          </div>
        ))
      ) : (
        // Fallback for headless test environments (jsdom) or before first layout pass
        <div
          className="fixed inset-0 flex items-center justify-center pointer-events-none"
          style={{
            animation: isReduced
              ? `omen-reduced-fade ${duration}ms ease-in-out forwards`
              : undefined,
          }}
        >
          <div className="relative w-full max-w-3xl aspect-video rounded-xl overflow-hidden">
            <img
              src={knifeGifUrl}
              alt="Knife Slash on Camera"
              className="w-full h-full object-cover pointer-events-none select-none"
              draggable={false}
            />
          </div>
        </div>
      )}
    </div>
  );
};
