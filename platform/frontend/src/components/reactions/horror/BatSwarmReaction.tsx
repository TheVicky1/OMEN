import React, { useEffect, useRef } from 'react';
import type { HorrorAnimationProps } from './types';
import batAudio1Url from '../sound/🦇-1.mpeg?url';
import batAudio2Url from '../sound/🦇-2.mpeg?url';
import batAudio3Url from '../sound/🦇-3.mpeg?url';

// Eagerly load all 30 HD 1280x720 chroma-keyed transparent bat frames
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

interface SwarmWave {
  startMs: number;
  endMs: number;
  fadeInMs: number;
  fadeOutMs: number;
}

// Three overlapping left-to-right waves ensure 100% continuous bat flight for the full 5,000 ms
const SWARM_WAVES: SwarmWave[] = [
  { startMs: 0, endMs: 2600, fadeInMs: 0, fadeOutMs: 450 },
  { startMs: 1200, endMs: 3800, fadeInMs: 300, fadeOutMs: 450 },
  { startMs: 2400, endMs: 5000, fadeInMs: 300, fadeOutMs: 500 },
];

/**
 * 🦇 BAT — "The Midnight Swarm" (5,000 ms)
 * - Full-screen transparent bat swarm (green background & watermark completely removed).
 * - Continuous 5,000ms multi-wave bat flight across the entire viewport.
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

  // 2. Render continuous overlapping bat swarm waves on full-screen HD canvas for 5,000 ms
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || PRELOADED_BAT_IMAGES.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    let rafId = 0;
    const startTime = performance.now();
    const totalFrames = PRELOADED_BAT_IMAGES.length;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const wave of SWARM_WAVES) {
        if (elapsed < wave.startMs || elapsed > wave.endMs) continue;

        const waveElapsed = elapsed - wave.startMs;
        const waveDuration = wave.endMs - wave.startMs;
        const waveProgress = Math.min(waveElapsed / waveDuration, 1);
        const frameIdx = Math.min(
          Math.floor(waveProgress * totalFrames),
          totalFrames - 1
        );

        let alpha = 1;
        if (wave.fadeInMs > 0 && waveElapsed < wave.fadeInMs) {
          alpha = waveElapsed / wave.fadeInMs;
        } else if (wave.fadeOutMs > 0 && waveElapsed > waveDuration - wave.fadeOutMs) {
          alpha = Math.max(0, (waveDuration - waveElapsed) / wave.fadeOutMs);
        }

        const img = PRELOADED_BAT_IMAGES[frameIdx];
        if (img && img.complete && img.naturalWidth > 0 && alpha > 0.01) {
          ctx.globalAlpha = isReduced ? alpha * 0.65 : alpha;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
      }

      ctx.globalAlpha = 1;

      if (elapsed < TOTAL_DURATION_MS) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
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
        width={1280}
        height={720}
        className="w-full h-full object-cover pointer-events-none select-none"
      />
    </div>
  );
};
