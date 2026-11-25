import React, { useEffect } from 'react';
import type { HorrorAnimationProps } from './types';

/**
 * 🔪 KNIFE — "The Sudden Slash" (3,200 ms)
 * Stylized metallic blade with specular steel reflections performs a fast diagonal slash
 * followed by a glowing crimson-white kinetic slash trail and a brief 180ms stage micro-shake.
 * Strictly non-graphic: zero blood splatter or gore.
 */
export const KnifeSlashReaction: React.FC<HorrorAnimationProps> = ({
  reaction,
  intensity,
  onTriggerStageShake,
}) => {
  const isReduced = intensity === 'reduced';
  const isRtl = reaction.seed % 2 === 1;
  const steelGradId = `knife-steel-${reaction.id}`;
  const edgeGradId = `knife-edge-${reaction.id}`;
  const arcGradId = `knife-arc-${reaction.id}`;

  // Trigger brief 180ms micro-shake precisely at slash impact (~22% of 3200ms = 700ms)
  useEffect(() => {
    if (isReduced || !onTriggerStageShake) return;
    const impactTimer = setTimeout(() => {
      onTriggerStageShake();
    }, 680);
    return () => clearTimeout(impactTimer);
  }, [isReduced, onTriggerStageShake]);

  if (isReduced) {
    return (
      <div
        data-testid="horror-reaction-knife"
        data-intensity="reduced"
        className="absolute inset-0 pointer-events-none flex items-center justify-center"
        style={{ animation: `omen-reduced-fade ${reaction.durationMs}ms ease-in-out forwards` }}
      >
        <svg className="w-64 h-64 opacity-85" viewBox="0 0 240 240" fill="none" aria-hidden="true">
          <path
            d="M40 200L200 40"
            stroke="#e11d48"
            strokeWidth="4"
            strokeLinecap="round"
            strokeOpacity="0.75"
          />
          <path d="M168 44L196 36L140 112L126 98L168 44Z" fill="#cbd5e1" />
        </svg>
      </div>
    );
  }

  return (
    <div
      data-testid="horror-reaction-knife"
      data-intensity="full"
      className="absolute inset-0 pointer-events-none overflow-hidden"
    >
      {/* Brief subtle crimson-dark distortion flash at impact */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(225, 29, 72, 0.14), rgba(10, 5, 10, 0.58) 85%)',
          animation: `omen-slash-flash ${reaction.durationMs}ms ease-out forwards`,
        }}
      />

      {/* Glowing kinetic slash arc across viewport */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={arcGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff1f2" stopOpacity="0" />
            <stop offset="35%" stopColor="#fecdd3" stopOpacity="0.95" />
            <stop offset="65%" stopColor="#e11d48" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#881337" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d={isRtl ? 'M 140 140 Q 520 460 880 860' : 'M 860 140 Q 480 460 120 860'}
          stroke={`url(#${arcGradId})`}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray="1200"
          style={{
            filter: 'drop-shadow(0 0 14px rgba(244, 63, 94, 0.85))',
            animation: `omen-slash-arc-draw ${reaction.durationMs}ms cubic-bezier(0.12, 0.9, 0.2, 1) forwards`,
          }}
        />
      </svg>

      {/* Stylized Metallic Knife SVG */}
      <div
        className="absolute left-0 top-0 pointer-events-none will-change-transform"
        style={{
          animation: `${isRtl ? 'omen-knife-blade-rtl' : 'omen-knife-blade-ltr'} ${reaction.durationMs}ms cubic-bezier(0.12, 0.9, 0.2, 1) forwards`,
        }}
      >
        <svg
          className="w-44 h-44 sm:w-56 sm:h-56 drop-shadow-[0_0_22px_rgba(255,255,255,0.3)]"
          viewBox="0 0 220 220"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={steelGradId} x1="40" y1="30" x2="160" y2="150" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="45%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <linearGradient id={edgeGradId} x1="30" y1="150" x2="170" y2="25" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="50%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>

          {/* Blade spine & body */}
          <path
            d="M174 22C134 40 84 82 54 134L82 162C126 124 162 72 174 22Z"
            fill={`url(#${steelGradId})`}
          />
          {/* Razor specular bevel */}
          <path
            d="M174 22C150 64 114 114 74 154L82 162C126 124 162 72 174 22Z"
            fill={`url(#${edgeGradId})`}
            fillOpacity="0.72"
          />
          {/* Bolster guard */}
          <path d="M50 130L86 166L78 174L42 138Z" fill="#475569" />
          {/* Dark handle */}
          <path
            d="M46 142L74 170L38 206C30 214 18 214 12 206C6 198 6 186 14 178L46 142Z"
            fill="#18181b"
            stroke="#3f3f46"
            strokeWidth="2"
          />
          {/* Handle rivets */}
          <circle cx="44" cy="168" r="2.8" fill="#a1a1aa" />
          <circle cx="30" cy="182" r="2.8" fill="#a1a1aa" />
        </svg>
      </div>
    </div>
  );
};

