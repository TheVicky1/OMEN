import React from 'react';
import type { HorrorAnimationProps } from './types';

/**
 * 🧟 ZOMBIE — "The Undead Awakening" (5,200 ms)
 * Non-graphic, desaturated green undead figure crawling up from the bottom edge
 * through rising ground fog: hands emerge first, followed by tilted head & torso,
 * eerie glowing eyes, unnatural head twitch, forward reach, and sink-back exit.
 */
export const ZombieReaction: React.FC<HorrorAnimationProps> = ({
  reaction,
  intensity,
  isLowPower,
}) => {
  const isReduced = intensity === 'reduced';
  const leftPercent = 24 + (reaction.seed % 52); // 24% - 75%
  const skinGradId = `zombie-skin-${reaction.id}`;
  const fogGradId = `zombie-fog-${reaction.id}`;

  return (
    <div
      data-testid="horror-reaction-zombie"
      data-intensity={intensity}
      className="absolute bottom-0 inset-x-0 h-72 sm:h-80 pointer-events-none overflow-hidden"
    >
      {/* Layer 1: Low-lying ground mist along bottom edge */}
      {!isReduced && (
        <div
          className="absolute inset-x-0 bottom-0 h-28 pointer-events-none"
          style={{
            background: 'linear-gradient(to top, rgba(20, 40, 28, 0.72), rgba(15, 23, 20, 0.25) 60%, transparent)',
            animation: `omen-zombie-fog ${reaction.durationMs}ms ease-in-out forwards`,
          }}
        />
      )}

      {/* Positioned emergence anchor */}
      <div
        className="absolute bottom-0 -translate-x-1/2 w-64 h-64 sm:w-72 sm:h-72 flex items-end justify-center"
        style={{ left: `${leftPercent}%` }}
      >
        <svg
          className="w-full h-full drop-shadow-[0_0_18px_rgba(34,197,94,0.22)]"
          viewBox="0 0 240 240"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={skinGradId} x1="120" y1="60" x2="120" y2="235" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6b8e78" />
              <stop offset="55%" stopColor="#435e4d" />
              <stop offset="100%" stopColor="#1e2b23" />
            </linearGradient>
            <radialGradient id={fogGradId} cx="50%" cy="100%" r="70%">
              <stop offset="0%" stopColor="#4ade80" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#050507" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ambient mist aura */}
          {!isLowPower && <ellipse cx="120" cy="225" rx="110" ry="30" fill={`url(#${fogGradId})`} />}

          {/* Layer 2: Upper torso & head (rises after hands) */}
          <g
            style={{
              transformOrigin: '120px 230px',
              animation: isReduced
                ? `omen-reduced-fade ${reaction.durationMs}ms ease-in-out forwards`
                : `omen-zombie-body ${reaction.durationMs}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
            }}
          >
            {/* Tattered dark shoulders */}
            <path
              d="M52 240C54 190 74 166 120 166C166 166 186 190 188 240H52Z"
              fill="#1f2924"
              stroke="#0f1512"
              strokeWidth="2"
            />
            {/* Neck */}
            <rect x="104" y="144" width="32" height="30" rx="6" fill="#3a5243" />

            {/* Head with independent unnatural twitch */}
            <g
              style={{
                transformOrigin: '120px 146px',
                animation: isReduced ? undefined : `omen-zombie-twitch ${reaction.durationMs}ms linear forwards`,
              }}
            >
              {/* Stylized gaunt skull/face */}
              <path
                d="M120 72C94 72 78 92 78 118C78 138 92 158 120 158C148 158 162 138 162 118C162 92 146 72 120 72Z"
                fill={`url(#${skinGradId})`}
                stroke="#18241d"
                strokeWidth="2.5"
              />
              {/* Gaunt cheekbone shadows */}
              <path d="M84 126C92 132 96 138 96 144" stroke="#26382d" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M156 126C148 132 144 138 144 144" stroke="#26382d" strokeWidth="2.5" strokeLinecap="round" />

              {/* Dark sunken eye sockets */}
              <ellipse cx="102" cy="112" rx="10" ry="9" fill="#111a14" />
              <ellipse cx="138" cy="112" rx="10" ry="9" fill="#111a14" />

              {/* Eerie glowing pale-lime eyes */}
              <circle cx="102" cy="112" r="4" fill="#bef264" />
              <circle cx="138" cy="112" r="4" fill="#bef264" />

              {/* Gritted stylized mouth */}
              <path
                d="M104 138C112 135 128 135 136 138"
                stroke="#111a14"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </g>
          </g>

          {/* Layer 3: Clawed hands (emerge FIRST from the ground) */}
          <g
            style={{
              transformOrigin: '120px 235px',
              animation: isReduced
                ? `omen-reduced-fade ${reaction.durationMs}ms ease-in-out forwards`
                : `omen-zombie-hands ${reaction.durationMs}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
            }}
          >
            {/* Left grasping hand */}
            <path
              d="M44 235L48 176L36 146L44 144L54 166L58 136L66 138L65 166L75 142L82 146L74 176L70 235Z"
              fill={`url(#${skinGradId})`}
              stroke="#142019"
              strokeWidth="2"
            />
            {/* Right grasping hand */}
            <path
              d="M170 235L166 176L158 146L165 142L175 166L174 138L182 136L186 166L196 144L204 146L192 176L196 235Z"
              fill={`url(#${skinGradId})`}
              stroke="#142019"
              strokeWidth="2"
            />
          </g>
        </svg>
      </div>
    </div>
  );
};

