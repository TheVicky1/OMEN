import React, { useEffect, useRef } from 'react';
import type { HorrorAnimationProps } from './types';

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  hue: number;
}

/**
 * 💀 SKULL — "The Flaming Skull" (4,500 ms)
 * Dramatic skull with forward lunge, glowing orange-red eye sockets,
 * 3 independent flame corona layers, delta-time canvas ember scatter,
 * and flame-consumption exit.
 */
export const SkullReaction: React.FC<HorrorAnimationProps> = ({
  reaction,
  intensity,
  isLowPower,
}) => {
  const isReduced = intensity === 'reduced';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const leftPercent = 36 + (reaction.seed % 28); // 36% - 63%
  const topPercent = 32 + ((reaction.seed >> 4) % 20); // 32% - 51%

  const outerFlameId = `skull-flame-out-${reaction.id}`;
  const midFlameId = `skull-flame-mid-${reaction.id}`;
  const boneGradId = `skull-bone-${reaction.id}`;

  // Delta-time ember & spark scatter on lightweight canvas
  useEffect(() => {
    if (isReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const maxParticles = isLowPower ? 16 : 32;
    const particles: EmberParticle[] = [];
    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const spawnEmber = (): EmberParticle => ({
      x: 130 + (Math.random() - 0.5) * 90,
      y: 155 + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 55,
      vy: -(70 + Math.random() * 110),
      size: 1.5 + Math.random() * 2.8,
      life: 0,
      maxLife: 0.7 + Math.random() * 0.85,
      hue: 12 + Math.random() * 34, // Red-orange to gold
    });

    for (let i = 0; i < Math.floor(maxParticles / 2); i++) {
      particles.push(spawnEmber());
    }

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = now - startTime;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Stop spawning during final fade-out
      if (elapsed < reaction.durationMs * 0.82 && particles.length < maxParticles && Math.random() < 0.45) {
        particles.push(spawnEmber());
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt + Math.sin(p.life * 8) * 0.4;
        p.y += p.vy * dt;
        const alpha = 1 - p.life / p.maxLife;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - p.life / (p.maxLife * 1.4)), 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 100%, 60%, ${alpha})`;
        ctx.fill();
      }

      if (elapsed < reaction.durationMs) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isReduced, isLowPower, reaction.durationMs]);

  return (
    <div
      data-testid="horror-reaction-skull"
      data-intensity={intensity}
      className="absolute pointer-events-none will-change-transform"
      style={{
        left: `${leftPercent}%`,
        top: `${topPercent}%`,
        animation: isReduced
          ? `omen-reduced-fade ${reaction.durationMs}ms ease-in-out forwards`
          : `omen-skull-stage ${reaction.durationMs}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
        transform: isReduced ? 'translate3d(-50%, -50%, 0)' : undefined,
      }}
    >
      <div className="relative w-56 h-60 sm:w-72 sm:h-72 flex items-center justify-center">
        {/* Ember canvas overlay */}
        {!isReduced && (
          <canvas
            ref={canvasRef}
            width={260}
            height={260}
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          />
        )}

        <svg
          className="w-48 h-52 sm:w-60 sm:h-64 drop-shadow-[0_0_28px_rgba(249,115,22,0.55)]"
          viewBox="0 0 220 240"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={outerFlameId} x1="110" y1="10" x2="110" y2="210" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="45%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#991b1b" stopOpacity="0.15" />
            </linearGradient>
            <linearGradient id={midFlameId} x1="110" y1="30" x2="110" y2="205" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="55%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#dc2626" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id={boneGradId} x1="110" y1="55" x2="110" y2="205" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#e7e5e4" />
              <stop offset="60%" stopColor="#a8a29e" />
              <stop offset="100%" stopColor="#44403c" />
            </linearGradient>
          </defs>

          {/* Layer 1: Outer Crimson-Orange Flame Corona */}
          {!isReduced && (
            <g
              style={{
                transformOrigin: '110px 185px',
                animation: 'omen-flame-lick 420ms ease-in-out infinite',
              }}
            >
              <path
                d="M110 12C94 42 64 56 58 92C50 76 40 94 46 122C32 138 38 176 66 196H154C182 176 188 138 174 122C180 94 170 76 162 92C156 56 126 42 110 12Z"
                fill={`url(#${outerFlameId})`}
                fillOpacity="0.78"
              />
            </g>
          )}

          {/* Layer 2: Mid Amber-Orange Flame Tongues */}
          {!isReduced && (
            <g
              style={{
                transformOrigin: '110px 185px',
                animation: 'omen-flame-lick 340ms ease-in-out 110ms infinite',
              }}
            >
              <path
                d="M110 34C96 64 76 74 74 104C66 96 58 112 64 134C54 150 62 180 82 192H138C158 180 166 150 156 134C162 112 154 96 146 104C144 74 124 64 110 34Z"
                fill={`url(#${midFlameId})`}
                fillOpacity="0.88"
              />
            </g>
          )}

          {/* Layer 3: Detailed Dark-Bone Skull */}
          <g>
            {/* Cranium */}
            <path
              d="M110 62C76 62 56 84 56 116C56 132 62 146 72 154L76 184C76 192 84 198 110 198C136 198 144 192 144 184L148 154C158 146 164 132 164 116C164 84 144 62 110 62Z"
              fill={`url(#${boneGradId})`}
              stroke="#292524"
              strokeWidth="2.5"
            />
            {/* Cheekbone contour lines */}
            <path d="M62 134C72 140 78 148 80 156" stroke="#57534e" strokeWidth="2" strokeLinecap="round" />
            <path d="M158 134C148 140 142 148 140 156" stroke="#57534e" strokeWidth="2" strokeLinecap="round" />

            {/* Deep eye sockets */}
            <ellipse cx="88" cy="118" rx="14" ry="16" fill="#1c1917" />
            <ellipse cx="132" cy="118" rx="14" ry="16" fill="#1c1917" />

            {/* Intense glowing eye cores */}
            <g
              style={{
                transformOrigin: '110px 118px',
                animation: isReduced ? undefined : 'omen-eye-ignite 500ms ease-in-out infinite',
              }}
            >
              <circle cx="88" cy="118" r="7" fill="#f97316" />
              <circle cx="88" cy="118" r="3.5" fill="#fef08a" />
              <circle cx="132" cy="118" r="7" fill="#f97316" />
              <circle cx="132" cy="118" r="3.5" fill="#fef08a" />
            </g>

            {/* Nasal cavity */}
            <path d="M110 132L103 148H117L110 132Z" fill="#1c1917" />

            {/* Teeth / Jaw */}
            <path d="M84 174H136" stroke="#1c1917" strokeWidth="2.5" />
            <path
              d="M92 166V184M104 166V186M116 166V186M128 166V184"
              stroke="#1c1917"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>
    </div>
  );
};

