import React from 'react';
import type { ActiveVisualEffect } from '../../hooks/useVisualEffects.js';

interface VisualEffectsOverlayProps {
  effects: ActiveVisualEffect[];
}

export const VisualEffectsOverlay: React.FC<VisualEffectsOverlayProps> = ({ effects }) => {
  if (effects.length === 0) return null;

  return (
    <>
      <style>{`
        @keyframes omen-fx-flicker {
          0%, 100% { opacity: 0; }
          15% { opacity: 0.78; }
          30% { opacity: 0.1; }
          50% { opacity: 0.85; }
          68% { opacity: 0.15; }
          82% { opacity: 0.68; }
        }
        @keyframes omen-fx-flash {
          0% { opacity: 0; }
          15% { opacity: 0.65; }
          45% { opacity: 0.12; }
          100% { opacity: 0; }
        }
        @keyframes omen-fx-glitch {
          0%, 100% { opacity: 0; transform: translate3d(0, 0, 0); }
          15% { opacity: 0.65; transform: translate3d(-4px, 2px, 0); }
          35% { opacity: 0.45; transform: translate3d(5px, -2px, 0); }
          55% { opacity: 0.72; transform: translate3d(-3px, -1px, 0); }
          80% { opacity: 0.35; transform: translate3d(3px, 2px, 0); }
        }
        @keyframes omen-fx-vignette-pulse {
          0%, 100% { opacity: 0.25; }
          50% { opacity: 0.85; }
        }
      `}</style>
      <div
        data-testid="visual-effects-overlay"
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none select-none z-20 overflow-hidden"
      >
        {effects.map((effect) => {
          const isReduced = effect.intensity === 'reduced';
          if (effect.type === 'flicker') {
            const perCycleMs = Math.max(180, Math.floor(effect.durationMs / effect.count));
            return (
              <div
                key={effect.id}
                data-testid="visual-effect-flicker"
                className="absolute inset-0 bg-black"
                style={{
                  opacity: isReduced ? 0.45 : undefined,
                  animation: isReduced
                    ? undefined
                    : `omen-fx-flicker ${perCycleMs}ms ease-in-out ${effect.count}`,
                }}
              />
            );
          }

          if (effect.type === 'flash') {
            const perCycleMs = Math.max(200, Math.floor(effect.durationMs / effect.count));
            return (
              <div
                key={effect.id}
                data-testid="visual-effect-flash"
                className="absolute inset-0"
                style={{
                  background: isReduced
                    ? 'rgba(185, 28, 28, 0.18)'
                    : 'radial-gradient(circle at center, rgba(255,255,255,0.45), rgba(185,28,28,0.55))',
                  animation: isReduced
                    ? undefined
                    : `omen-fx-flash ${perCycleMs}ms ease-out ${effect.count}`,
                }}
              />
            );
          }

          if (effect.type === 'dark_atmosphere') {
            return (
              <div
                key={effect.id}
                data-testid="visual-effect-dark_atmosphere"
                className="absolute inset-0 transition-opacity duration-700"
                style={{
                  background: isReduced
                    ? 'radial-gradient(ellipse at center, rgba(0,0,0,0.22) 25%, rgba(0,0,0,0.68) 100%)'
                    : 'radial-gradient(ellipse at center, rgba(8,0,4,0.35) 18%, rgba(0,0,0,0.88) 100%)',
                }}
              />
            );
          }

          if (effect.type === 'glitch') {
            return (
              <div
                key={effect.id}
                data-testid="visual-effect-glitch"
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, rgba(220,38,38,0.16) 0px, rgba(220,38,38,0.16) 2px, transparent 2px, transparent 6px)',
                  animation: isReduced
                    ? undefined
                    : `omen-fx-glitch 220ms steps(2) ${Math.max(2, Math.floor(effect.durationMs / 220))}`,
                }}
              />
            );
          }

          return (
            <div
              key={effect.id}
              data-testid="visual-effect-vignette_pulse"
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at center, transparent 40%, rgba(165, 10, 22, 0.55) 100%)',
                animation: isReduced
                  ? undefined
                  : `omen-fx-vignette-pulse 900ms ease-in-out ${Math.max(1, Math.floor(effect.durationMs / 900))}`,
              }}
            />
          );
        })}
      </div>
    </>
  );
};

