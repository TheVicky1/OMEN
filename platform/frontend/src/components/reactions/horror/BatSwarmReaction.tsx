import React, { useMemo } from 'react';
import type { HorrorAnimationProps } from './types';

interface BatConfig {
  id: number;
  animationName: string;
  delayMs: number;
  durationMs: number;
  flapMs: number;
  sizePx: number;
  topOffsetVh: number;
  opacity: number;
  blurPx: number;
}

/**
 * 🦇 BAT — "The Midnight Swarm" (4,600 ms)
 * Briefly darkens screen edges and unleashes a swarm of articulated bat silhouettes
 * along curved multi-directional trajectories with desynchronized wing flaps and depth tiers.
 */
export const BatSwarmReaction: React.FC<HorrorAnimationProps> = ({
  reaction,
  intensity,
  isLowPower,
}) => {
  const isReduced = intensity === 'reduced';
  const batCount = isReduced ? 4 : isLowPower ? 6 : 10;

  const bats = useMemo<BatConfig[]>(() => {
    const paths = ['omen-bat-swoop-a', 'omen-bat-swoop-b', 'omen-bat-swoop-c'];
    return Array.from({ length: batCount }).map((_, i) => {
      const s = (reaction.seed + i * 7919) % 1000;
      const isForeground = i >= batCount - 2; // 2 foreground fly-by bats
      return {
        id: i,
        animationName: paths[(s + i) % paths.length],
        delayMs: (i * 115 + (s % 160)) % 950,
        durationMs: 2800 + (s % 900),
        flapMs: 170 + ((s + i * 37) % 95),
        sizePx: isForeground ? 96 + (s % 28) : 44 + (s % 32),
        topOffsetVh: -12 + ((s % 28) - 14),
        opacity: isForeground ? 0.96 : 0.72 + (s % 20) / 100,
        blurPx: isForeground && !isLowPower ? 0.6 : 0,
      };
    });
  }, [batCount, reaction.seed]);

  if (isReduced) {
    return (
      <div
        data-testid="horror-reaction-bat"
        data-intensity="reduced"
        className="absolute inset-0 pointer-events-none flex items-center justify-center"
        style={{ animation: `omen-reduced-fade ${reaction.durationMs}ms ease-in-out forwards` }}
      >
        <div className="flex items-center gap-6">
          {bats.slice(0, 3).map((b) => (
            <svg key={b.id} width="64" height="36" viewBox="0 0 80 44" fill="#0f172a" aria-hidden="true">
              <path d="M40 16C34 10 18 4 4 14C12 18 16 26 14 34C24 28 32 28 40 34C48 28 56 28 66 34C64 26 68 18 76 14C62 4 46 10 40 16Z" />
              <circle cx="37" cy="18" r="1.4" fill="#f43f5e" />
              <circle cx="43" cy="18" r="1.4" fill="#f43f5e" />
            </svg>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="horror-reaction-bat"
      data-intensity="full"
      className="absolute inset-0 pointer-events-none overflow-hidden"
    >
      {/* Atmospheric edge darkening */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 42%, rgba(5, 5, 10, 0.78) 100%)',
          animation: `omen-vignette-pulse ${reaction.durationMs}ms ease-in-out forwards`,
        }}
      />

      {/* Articulated Bat Swarm */}
      {bats.map((bat) => (
        <div
          key={bat.id}
          className="absolute left-0 top-0 pointer-events-none will-change-transform"
          style={{
            marginTop: `${bat.topOffsetVh}vh`,
            opacity: 0,
            filter: bat.blurPx ? `blur(${bat.blurPx}px)` : undefined,
            animation: `${bat.animationName} ${bat.durationMs}ms cubic-bezier(0.32, 0.08, 0.24, 1) ${bat.delayMs}ms forwards`,
          }}
        >
          <svg
            width={bat.sizePx}
            height={bat.sizePx * 0.56}
            viewBox="0 0 100 56"
            fill="none"
            aria-hidden="true"
            style={{ opacity: bat.opacity }}
          >
            {/* Left articulated wing */}
            <g
              style={{
                transformOrigin: '45px 24px',
                animation: `omen-bat-flap-left ${bat.flapMs}ms ease-in-out infinite`,
              }}
            >
              <path
                d="M46 24C36 10 18 4 2 14C12 19 16 28 13 38C22 31 32 30 39 36C41 31 44 27 46 24Z"
                fill="#09090d"
                stroke="#1e1b2e"
                strokeWidth="1"
              />
            </g>

            {/* Right articulated wing */}
            <g
              style={{
                transformOrigin: '55px 24px',
                animation: `omen-bat-flap-right ${bat.flapMs}ms ease-in-out infinite`,
              }}
            >
              <path
                d="M54 24C64 10 82 4 98 14C88 19 84 28 87 38C78 31 68 30 61 36C59 31 56 27 54 24Z"
                fill="#09090d"
                stroke="#1e1b2e"
                strokeWidth="1"
              />
            </g>

            {/* Bat torso, ears & subtle crimson eyes */}
            <ellipse cx="50" cy="26" rx="5.5" ry="9" fill="#09090d" />
            <path d="M46 18L44 10L49 16Z" fill="#09090d" />
            <path d="M54 18L56 10L51 16Z" fill="#09090d" />
            <circle cx="48" cy="22" r="1.2" fill="#f43f5e" />
            <circle cx="52" cy="22" r="1.2" fill="#f43f5e" />
          </svg>
        </div>
      ))}
    </div>
  );
};

