import React, { useEffect, useRef } from 'react';
import type { HorrorAnimationProps } from './types';
import hangingSkeletonImg from './hanging-skeleton.png';
import skullAudioUrl from '../sound/💀-sound-horror.mp3';
import skullAudioExtraUrl from '../sound/💀-sound-extra.mp3';

/**
 * 💀 SKULL — "The Suspended Skeleton" (4,500 ms)
 * Drops from top-left suspended by rope, swinging with realistic
 * decaying pendulum physics via requestAnimationFrame, synchronized with layered eerie horror audio tracks.
 */
export const SkullReaction: React.FC<HorrorAnimationProps> = ({
  reaction,
  intensity,
}) => {
  const isReduced = intensity === 'reduced';
  const skeletonRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioExtraRef = useRef<HTMLAudioElement | null>(null);

  // Play synchronized horror audio tracks simultaneously on reaction trigger
  useEffect(() => {
    try {
      const audio = new Audio(skullAudioUrl);
      const audioExtra = new Audio(skullAudioExtraUrl);

      audioRef.current = audio;
      audioExtraRef.current = audioExtra;

      audio.volume = 0.85;
      audioExtra.volume = 0.85;

      audio.play().catch(() => {
        // Safe fallback for autoplay policies in automated test runners
      });
      audioExtra.play().catch(() => {
        // Safe fallback for autoplay policies in automated test runners
      });
    } catch {
      // Audio playback fallback
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
      if (audioExtraRef.current) {
        audioExtraRef.current.pause();
        audioExtraRef.current.currentTime = 0;
        audioExtraRef.current = null;
      }
    };
  }, []);

  // Delta-time pendulum swing physics loop
  useEffect(() => {
    if (isReduced) return;
    const el = skeletonRef.current;
    let rafId = 0;
    const startTime = performance.now();
    const duration = reaction.durationMs || 4500;

    const tick = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const progress = Math.min((now - startTime) / duration, 1);

      if (el) {
        // Drop phase (0 to 0.55s)
        const dropProgress = Math.min(elapsed / 0.55, 1);
        const yPercent = -120 * (1 - Math.sin((dropProgress * Math.PI) / 2));

        // Pendulum oscillation with natural decay
        const swingFreq = 2.4;
        const decay = Math.exp(-0.75 * elapsed);
        const angle = Math.sin(elapsed * swingFreq * Math.PI) * 16 * decay;

        // Fade-out phase at end
        let opacity = 1;
        if (progress > 0.85) {
          opacity = 1 - (progress - 0.85) / 0.15;
        }

        el.style.transform = `translate3d(0, ${yPercent.toFixed(1)}%, 0) rotate(${angle.toFixed(2)}deg)`;
        el.style.opacity = `${opacity.toFixed(3)}`;
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isReduced, reaction.durationMs]);

  return (
    <div
      data-testid="horror-reaction-skull"
      data-intensity={intensity}
      ref={skeletonRef}
      className="absolute top-0 pointer-events-none select-none z-30 flex flex-col items-center"
      style={{
        left: '8%',
        transformOrigin: '50% 0%',
        animation: isReduced
          ? `omen-hanging-skeleton-reduced ${reaction.durationMs}ms ease-in-out forwards`
          : undefined,
      }}
    >
      <div className="relative overflow-visible">
        <img
          src={hangingSkeletonImg}
          alt="Hanging Skeleton"
          className="h-[380px] sm:h-[480px] w-auto max-w-none object-contain filter drop-shadow-[0_12px_28px_rgba(185,28,28,0.75)] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)] contrast-125"
          draggable={false}
        />
      </div>
    </div>
  );
};
