import React from 'react';
import type { ActiveReaction } from '../../hooks/useMeetingReactions';

export interface FloatingReactionsOverlayProps {
  activeReactions: ActiveReaction[];
}

export const FloatingReactionsOverlay: React.FC<FloatingReactionsOverlayProps> = ({
  activeReactions,
}) => {
  if (activeReactions.length === 0) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-40 overflow-hidden"
      aria-hidden="true"
    >
      {activeReactions.map((reaction) => (
        <div
          key={reaction.id}
          className="absolute flex flex-col items-center animate-omen-float-up"
          style={{
            left: `${reaction.xOffsetPercent}%`,
            bottom: '90px',
          }}
        >
          <span className="text-3xl sm:text-4xl select-none filter drop-shadow-md">
            {reaction.emoji}
          </span>
          <span className="text-[10px] font-medium text-zinc-300 bg-zinc-950/80 border border-zinc-800 px-1.5 py-0.5 rounded-full mt-1 select-none shadow-sm whitespace-nowrap">
            {reaction.isLocal ? 'You' : reaction.senderName}
          </span>
        </div>
      ))}
    </div>
  );
};

