import React from 'react';
import type { HorrorAnimationProps } from './types';

/**
 * 🕯️ CANDLE — "The Haunted Flame" (5,500 ms)
 * Screen dims gently, a foreground pillar candle materializes with warm candlelight,
 * flickers organically, surges and gutters as a mysterious dark shadow passes behind it,
 * then extinguishes instantaneously, leaving a rising curling smoke trail.
 */
export const CandleReaction: React.FC<HorrorAnimationProps> = ({
  reaction,
  intensity,
  isLowPower,
}) => {
  const isReduced = intensity === 'reduced';
  const leftPercent = 44 + (reaction.seed % 12); // 44% - 55% foreground center
  const waxGradId = `candle-wax-${reaction.id}`;
  const auraGradId = `candle-aura-${reaction.id}`;
  const flameGradId = `candle-flame-${reaction.id}`;

  return (
    <div
      data-testid="horror-reaction-candle"
      data-intensity={intensity}
      className="absolute inset-0 pointer-events-none overflow-hidden"
    >
      {/* Subtle warm dark surround */}
      {!isReduced && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 72%, rgba(245, 158, 11, 0.08), rgba(5, 5, 8, 0.78) 72%)',
            animation: `omen-vignette-pulse ${reaction.durationMs}ms ease-in-out forwards`,
          }}
        />
      )}

      {/* Mysterious shadow silhouette passing behind candle */}
      {!isReduced && (
        <div
          className="absolute bottom-28 left-1/2 -translate-x-1/2 w-56 h-72 pointer-events-none"
          style={{
            animation: `omen-candle-shadow-pass ${reaction.durationMs}ms ease-in-out forwards`,
          }}
        >
          <svg viewBox="0 0 180 240" className="w-full h-full blur-[2px]" fill="none" aria-hidden="true">
            <path
              d="M90 18C66 18 52 38 54 64C55 78 62 88 52 104C34 128 24 178 24 235H156C156 178 146 128 128 104C118 88 125 78 126 64C128 38 114 18 90 18Z"
              fill="#020204"
              fillOpacity="0.88"
            />
          </svg>
        </div>
      )}

      {/* Foreground Candle Stage */}
      <div
        className="absolute bottom-16 sm:bottom-20 pointer-events-none will-change-transform"
        style={{
          left: `${leftPercent}%`,
          animation: isReduced
            ? `omen-reduced-fade ${reaction.durationMs}ms ease-in-out forwards`
            : `omen-candle-stage ${reaction.durationMs}ms ease-in-out forwards`,
          transform: isReduced ? 'translate3d(-50%, 0, 0)' : undefined,
        }}
      >
        <svg
          className="w-40 h-56 sm:w-48 sm:h-64 drop-shadow-[0_0_24px_rgba(245,158,11,0.28)]"
          viewBox="0 0 180 240"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={auraGradId} cx="50%" cy="35%" r="50%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#ea580c" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#050507" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={waxGradId} x1="90" y1="115" x2="90" y2="230" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f5f5f4" />
              <stop offset="45%" stopColor="#d6d3d1" />
              <stop offset="100%" stopColor="#57534e" />
            </linearGradient>
            <linearGradient id={flameGradId} x1="90" y1="54" x2="90" y2="106" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
          </defs>

          {/* Warm ambient light aura (dims when flame extinguishes) */}
          <g
            style={{
              transformOrigin: '90px 82px',
              animation: isReduced
                ? undefined
                : `omen-candle-flame-life ${reaction.durationMs}ms ease-in-out forwards`,
            }}
          >
            {!isLowPower && <circle cx="90" cy="82" r="76" fill={`url(#${auraGradId})`} />}

            {/* Outer flame teardrop */}
            <path
              d="M90 50C80 70 72 84 72 95C72 105 80 112 90 112C100 112 108 105 108 95C108 84 100 70 90 50Z"
              fill={`url(#${flameGradId})`}
            />
            {/* Hot inner core */}
            <path
              d="M90 68C85 78 81 88 81 95C81 101 85 105 90 105C95 105 99 101 99 95C99 88 95 78 90 68Z"
              fill="#fffbeb"
            />
          </g>

          {/* Rising curling smoke trail after extinguish (~70% -> 100%) */}
          {!isReduced && (
            <g
              style={{
                transformOrigin: '90px 104px',
                animation: `omen-candle-smoke ${reaction.durationMs}ms ease-out forwards`,
              }}
            >
              <path
                d="M90 104C82 88 98 74 88 56C78 40 98 24 86 10"
                stroke="#cbd5e1"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeOpacity="0.65"
                fill="none"
              />
              <path
                d="M92 102C98 86 84 72 94 54"
                stroke="#94a3b8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeOpacity="0.45"
                fill="none"
              />
            </g>
          )}

          {/* Wick */}
          <path d="M90 104V118" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />

          {/* Pillar Candle Body with melted wax drips */}
          <rect x="60" y="118" width="60" height="110" rx="8" fill={`url(#${waxGradId})`} />
          <ellipse cx="90" cy="119" rx="30" ry="6" fill="#e7e5e4" />
          <ellipse cx="90" cy="119" rx="20" ry="3.5" fill="#a8a29e" fillOpacity="0.6" />
          {/* Melted wax drips */}
          <path
            d="M66 122V150C66 153 71 153 71 150V124M104 123V164C104 168 110 168 110 164V123M82 124V140C82 143 86 143 86 140V124"
            stroke="#f5f5f4"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
};

