import React, { useMemo } from 'react';
import type { ActiveReaction } from '../../hooks/useMeetingReactions';
import type { HorrorIntensity } from '../../hooks/useHorrorPreferences';
import { HORROR_REACTION_META } from '../../services/collaborationProtocol';
import { isLowPowerDevice } from './horror/types';
import { GhostReaction } from './horror/GhostReaction';
import { SkullReaction } from './horror/SkullReaction';
import { ZombieReaction } from './horror/ZombieReaction';
import { BatSwarmReaction } from './horror/BatSwarmReaction';
import { KnifeSlashReaction } from './horror/KnifeSlashReaction';
import { CandleReaction } from './horror/CandleReaction';
import './horror-reactions.css';

export interface HorrorReactionOverlayProps {
  activeReactions: ActiveReaction[];
  enabled?: boolean;
  intensity?: HorrorIntensity;
  onTriggerStageShake?: () => void;
}

/**
 * Central HorrorReactionManager overlay.
 * Renders at z-30 with pointer-events-none so animations sweep across the video stage
 * without ever obstructing MeetingControls (z-40) or MeetingSidebar/Modals (z-50).
 */
export const HorrorReactionOverlay: React.FC<HorrorReactionOverlayProps> = ({
  activeReactions,
  enabled = true,
  intensity = 'full',
  onTriggerStageShake,
}) => {
  const isLowPower = useMemo(() => isLowPowerDevice(), []);

  if (!enabled || activeReactions.length === 0) {
    return null;
  }

  const latest = activeReactions[activeReactions.length - 1];
  const latestMeta = latest ? HORROR_REACTION_META[latest.emoji] : null;

  return (
    <>
      {/* Polite screen reader announcement for active horror reactions */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {latest && latestMeta
          ? `${latest.isLocal ? 'You' : latest.senderName} triggered ${latestMeta.label}`
          : ''}
      </div>

      {/* Non-blocking visual animation stage */}
      <div
        className="fixed inset-0 pointer-events-none z-30 overflow-hidden"
        aria-hidden="true"
        data-testid="horror-reaction-overlay"
      >
        {/* Subtle top-left sender attribution pills */}
        <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-30 pointer-events-none">
          {activeReactions.map((reaction) => {
            const meta = HORROR_REACTION_META[reaction.emoji];
            return (
              <div
                key={`badge-${reaction.id}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-950/85 border border-rose-900/50 text-[11px] font-mono text-zinc-200 shadow-md ${
                  isLowPower ? '' : 'backdrop-blur-sm'
                }`}
              >
                <span>{reaction.emoji}</span>
                <span className="text-zinc-300">
                  {reaction.isLocal ? 'You' : reaction.senderName}
                </span>
                <span className="text-rose-400/80 hidden sm:inline">• {meta.label}</span>
              </div>
            );
          })}
        </div>

        {/* Dedicated custom horror animation per reaction */}
        {activeReactions.map((reaction) => {
          switch (reaction.emoji) {
            case '👻':
              return (
                <GhostReaction
                  key={reaction.id}
                  reaction={reaction}
                  intensity={intensity}
                  isLowPower={isLowPower}
                />
              );
            case '💀':
              return (
                <SkullReaction
                  key={reaction.id}
                  reaction={reaction}
                  intensity={intensity}
                  isLowPower={isLowPower}
                />
              );
            case '🧟':
              return (
                <ZombieReaction
                  key={reaction.id}
                  reaction={reaction}
                  intensity={intensity}
                  isLowPower={isLowPower}
                  onTriggerStageShake={onTriggerStageShake}
                />
              );
            case '🦇':
              return (
                <BatSwarmReaction
                  key={reaction.id}
                  reaction={reaction}
                  intensity={intensity}
                  isLowPower={isLowPower}
                />
              );
            case '🔪':
              return (
                <KnifeSlashReaction
                  key={reaction.id}
                  reaction={reaction}
                  intensity={intensity}
                  isLowPower={isLowPower}
                  onTriggerStageShake={onTriggerStageShake}
                />
              );
            case '🕯️':
              return (
                <CandleReaction
                  key={reaction.id}
                  reaction={reaction}
                  intensity={intensity}
                  isLowPower={isLowPower}
                />
              );
            default:
              return null;
          }
        })}
      </div>
    </>
  );
};

