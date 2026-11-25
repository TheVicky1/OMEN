import React from 'react';
import type { HorrorAnimationProps } from './types';

/**
 * 👻 GHOST — "The Phantom Crossing" (4,800 ms)
 * Layered phantom crossing the meeting stage with independent bobbing,
 * tattered hem undulation, glowing cyan eyes, mid-air teleportation flicker,
 * and trailing smoky mist wisps.
 */
export const GhostReaction: React.FC<HorrorAnimationProps> = ({
  reaction,
  intensity,
  isLowPower,
}) => {
  const isReduced = intensity === 'reduced';
  const isRtl = reaction.seed % 2 === 1;
  const topPercent = 14 + (reaction.seed % 38); // 14% - 51% vertical lane
  const gradId = `ghost-body-${reaction.id}`;
  const glowId = `ghost-glow-${reaction.id}`;
  const wispCount = isLowPower ? 3 : 6;

  if (isReduced) {
    return (
      <div
        data-testid="horror-reaction-ghost"
        data-intensity="reduced"
        className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
        style={{
          top: `${topPercent}%`,
          animation: `omen-reduced-fade ${reaction.durationMs}ms ease-in-out forwards`,
        }}
      >
        <svg width="130" height="160" viewBox="0 0 140 170" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="70" y1="10" x2="70" y2="165" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f0f9ff" stopOpacity="0.92" />
              <stop offset="65%" stopColor="#bae6fd" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M70 12C40 12 22 36 22 72C22 104 16 138 14 156C26 146 36 160 48 152C60 144 64 162 74 154C84 146 92 162 104 152C114 144 122 156 126 156C124 136 118 104 118 72C118 36 100 12 70 12Z"
            fill={`url(#${gradId})`}
          />
          <ellipse cx="53" cy="64" rx="7" ry="10" fill="#082f49" />
          <ellipse cx="87" cy="64" rx="7" ry="10" fill="#082f49" />
          <circle cx="53" cy="64" r="3" fill="#e0f2fe" />
          <circle cx="87" cy="64" r="3" fill="#e0f2fe" />
        </svg>
      </div>
    );
  }

  return (
    <div
      data-testid="horror-reaction-ghost"
      data-intensity="full"
      className="absolute left-0 pointer-events-none will-change-transform"
      style={{
        top: `${topPercent}%`,
        animation: `${isRtl ? 'omen-ghost-cross-rtl' : 'omen-ghost-cross-ltr'} ${reaction.durationMs}ms cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards`,
      }}
    >
      {/* Independent sinusoidal float & tilt */}
      <div
        className="relative flex items-center"
        style={{
          animation: 'omen-ghost-bob 1.5s ease-in-out infinite',
        }}
      >
        {/* Smoky mist trail lagging behind */}
        {Array.from({ length: wispCount }).map((_, idx) => (
          <span
            key={idx}
            className={`absolute rounded-full bg-sky-200/20 pointer-events-none ${
              isLowPower ? '' : 'blur-xl'
            }`}
            style={{
              width: `${34 + idx * 10}px`,
              height: `${28 + idx * 8}px`,
              left: `${-20 - idx * 24}px`,
              top: `${36 + (idx % 2 === 0 ? -10 : 12)}px`,
              animation: `omen-ghost-wisp ${1.1 + idx * 0.18}s ease-out ${idx * 120}ms infinite`,
            }}
          />
        ))}

        {/* Layered Spectral Phantom SVG */}
        <svg
          className="w-36 h-44 sm:w-48 sm:h-56 drop-shadow-[0_0_24px_rgba(125,211,252,0.45)]"
          viewBox="0 0 160 190"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="80" y1="12" x2="80" y2="182" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.96" />
              <stop offset="48%" stopColor="#bae6fd" stopOpacity="0.78" />
              <stop offset="85%" stopColor="#38bdf8" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
            </linearGradient>
            <filter id={glowId} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer ethereal aura */}
          <ellipse cx="80" cy="74" rx="52" ry="62" fill="#7dd3fc" fillOpacity="0.14" filter={`url(#${glowId})`} />

          {/* Upper shroud + head */}
          <path
            d="M80 14C46 14 26 42 26 82C26 102 24 122 20 142L140 142C136 122 134 102 134 82C134 42 114 14 80 14Z"
            fill={`url(#${gradId})`}
          />

          {/* Independent flowing tattered lower hem */}
          <g style={{ transformOrigin: '80px 140px', animation: 'omen-ghost-hem 1.1s ease-in-out infinite' }}>
            <path
              d="M20 140C18 156 14 170 16 178C28 164 38 180 50 168C62 156 68 182 80 170C92 158 100 180 112 168C124 156 134 176 144 176C144 166 142 152 140 140Z"
              fill={`url(#${gradId})`}
            />
          </g>

          {/* Spectral arms */}
          <path
            d="M28 84C14 92 8 106 14 114C20 120 30 110 34 100"
            fill="#e0f2fe"
            fillOpacity="0.55"
          />
          <path
            d="M132 84C146 92 152 106 146 114C140 120 130 110 126 100"
            fill="#e0f2fe"
            fillOpacity="0.55"
          />

          {/* Hollow eye sockets & eerie glowing pupils */}
          <ellipse cx="62" cy="70" rx="8.5" ry="12" fill="#082f49" fillOpacity="0.88" />
          <ellipse cx="98" cy="70" rx="8.5" ry="12" fill="#082f49" fillOpacity="0.88" />
          <g style={{ animation: 'omen-eye-ignite 1.2s ease-in-out infinite', transformOrigin: '80px 70px' }}>
            <circle cx="62" cy="70" r="4" fill="#e0f2fe" filter={`url(#${glowId})`} />
            <circle cx="98" cy="70" r="4" fill="#e0f2fe" filter={`url(#${glowId})`} />
          </g>

          {/* Subtle hollow mouth */}
          <ellipse cx="80" cy="96" rx="5.5" ry="9" fill="#0c4a6e" fillOpacity="0.72" />
        </svg>
      </div>
    </div>
  );
};

