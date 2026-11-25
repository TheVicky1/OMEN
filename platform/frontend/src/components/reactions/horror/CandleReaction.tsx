import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { HorrorAnimationProps } from './types';
import candleAudioUrl from '../sound/🕯️-sound-horror.mp3';

// Eagerly load all 30 cropped, watermark-free transparent PNG frames
const frameModules = import.meta.glob<string>('../animations/candle_frames/*.png', {
  eager: true,
  import: 'default',
});

const CANDLE_FRAMES: string[] = Object.keys(frameModules)
  .sort()
  .map((key) => frameModules[key]);

// Preload all 30 candle frames once globally for instant 60fps playback
const PRELOADED_CANDLE_IMAGES: HTMLImageElement[] = [];
if (typeof window !== 'undefined') {
  CANDLE_FRAMES.forEach((src) => {
    const img = new Image();
    img.src = src;
    PRELOADED_CANDLE_IMAGES.push(img);
  });
}

// Track latest cursor position globally so the candle spawns right under the pointer on click
let lastKnownMouseX: number | null = null;
let lastKnownMouseY: number | null = null;

if (typeof window !== 'undefined') {
  window.addEventListener(
    'mousemove',
    (e) => {
      lastKnownMouseX = e.clientX;
      lastKnownMouseY = e.clientY;
    },
    { passive: true }
  );
}

const EFFECT_DURATION_MS = 5000;
const CURSOR_AUDIO_DELAY_MS = 100;

/**
 * 🕯️ CANDLE — "The Haunted Flame" (5,000 ms)
 * - Immediately dims the entire screen to 100% darkness at t = 0ms.
 * - After 100ms:
 *   1. Replaces the native cursor with the animated 🕯️-horror-animation.
 *   2. Plays 🕯️-sound-horror.mp3.
 *   3. Casts a small circular candle glow / spotlight following the cursor wherever it goes.
 * - Lasts 5,000ms total for both the animation and sound, then restores everything cleanly.
 */
export const CandleReaction: React.FC<HorrorAnimationProps> = ({
  intensity,
}) => {
  const isReduced = intensity === 'reduced';
  const [cursorActive, setCursorActive] = useState(false);
  const [isExpired, setIsExpired] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const cursorWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const initialX =
    lastKnownMouseX ?? (typeof window !== 'undefined' ? window.innerWidth / 2 : 400);
  const initialY =
    lastKnownMouseY ?? (typeof window !== 'undefined' ? window.innerHeight / 2 : 300);

  // 1. Orchestrate 100ms delay for cursor + sound and exact 5000ms termination
  useEffect(() => {
    const startDelayTimer = setTimeout(() => {
      setCursorActive(true);
      try {
        const audio = new Audio(candleAudioUrl);
        audio.volume = 0.9;
        audioRef.current = audio;
        audio.play().catch(() => {});
      } catch {
        // Safe fallback for autoplay policies in automated test runners
      }
    }, CURSOR_AUDIO_DELAY_MS);

    const endTimer = setTimeout(() => {
      setIsExpired(true);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
    }, EFFECT_DURATION_MS);

    return () => {
      clearTimeout(startDelayTimer);
      clearTimeout(endTimer);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
    };
  }, []);

  // 2. Track cursor position at 60fps via CSS variables + direct transform (zero React re-renders)
  useEffect(() => {
    if (isExpired) return;

    const updatePosition = (x: number, y: number) => {
      lastKnownMouseX = x;
      lastKnownMouseY = y;
      if (overlayRef.current) {
        overlayRef.current.style.setProperty('--cx', `${x}px`);
        overlayRef.current.style.setProperty('--cy', `${y}px`);
      }
      if (cursorWrapRef.current) {
        cursorWrapRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -42%)`;
      }
    };

    updatePosition(initialX, initialY);

    const onMouseMove = (e: MouseEvent) => {
      updatePosition(e.clientX, e.clientY);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [initialX, initialY, isExpired, cursorActive]);

  // 3. Animate the 30 candle frames on canvas once cursorActive is true (t = 100ms -> 5000ms)
  useEffect(() => {
    if (!cursorActive || isExpired) return;
    const canvas = canvasRef.current;
    if (!canvas || PRELOADED_CANDLE_IMAGES.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startTime = performance.now();
    const totalFrames = PRELOADED_CANDLE_IMAGES.length;
    const loopDuration = 1500; // 30 frames @ 50ms -> 20fps smooth looping flicker

    const drawFrame = (index: number) => {
      const img = PRELOADED_CANDLE_IMAGES[index];
      if (img && img.complete) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      }
    };

    drawFrame(0);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const frameIdx = Math.floor(((elapsed % loopDuration) / loopDuration) * totalFrames);
      drawFrame(Math.min(frameIdx, totalFrames - 1));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [cursorActive, isExpired]);

  if (isExpired) {
    return (
      <div
        data-testid="horror-reaction-candle"
        data-intensity={intensity}
        className="hidden"
      />
    );
  }

  const darknessContent = (
    <div
      ref={overlayRef}
      data-testid="horror-reaction-candle"
      data-intensity={intensity}
      className="fixed inset-0 pointer-events-none select-none z-[9999] overflow-hidden"
      style={
        {
          '--cx': `${initialX}px`,
          '--cy': `${initialY}px`,
        } as React.CSSProperties
      }
    >
      {/* Hide native browser cursor across the entire page while candle cursor is active */}
      {cursorActive && <style>{`* { cursor: none !important; }`}</style>}

      {/* 90% Full-screen dimness with 30%-smaller circular glow spotlight centered near the flame */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            !cursorActive || isReduced
              ? 'rgba(0, 0, 0, 0.9)'
              : 'radial-gradient(circle 91px at var(--cx) calc(var(--cy) - 17px), rgba(251, 146, 60, 0.05) 0%, rgba(12, 6, 2, 0.22) 42%, rgba(0, 0, 0, 0.86) 80%, rgba(0, 0, 0, 0.9) 100%)',
        }}
      />

      {/* Warm flickering candle-light aura circle centered on the flame */}
      {cursorActive && !isReduced && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle 80px at var(--cx) calc(var(--cy) - 17px), rgba(251, 191, 36, 0.28) 0%, rgba(234, 88, 12, 0.14) 45%, rgba(0, 0, 0, 0) 78%)',
          }}
        />
      )}

      {/* Custom animated candle cursor replacing the pointer after 100ms */}
      {cursorActive && (
        <div
          ref={cursorWrapRef}
          className="fixed top-0 left-0 pointer-events-none select-none will-change-transform"
          style={{
            transform: `translate3d(${initialX}px, ${initialY}px, 0) translate(-50%, -42%)`,
          }}
        >
          <canvas
            ref={canvasRef}
            width={310}
            height={360}
            className="w-[64px] h-[120px] pointer-events-none select-none drop-shadow-[0_0_14px_rgba(251,191,36,0.55)]"
          />
        </div>
      )}
    </div>
  );

  // Portal to document.body so the 100% dimness and candle cursor sit above all meeting controls & modals
  if (typeof document !== 'undefined') {
    return createPortal(darknessContent, document.body);
  }

  return darknessContent;
};
