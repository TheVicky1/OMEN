import React, { useEffect, useRef } from 'react';
import {
  ALLOWED_EMOJIS,
  HORROR_REACTION_META,
  type AllowedEmoji,
} from '../../services/collaborationProtocol';

export interface ReactionPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectEmoji: (emoji: AllowedEmoji) => void;
  canSend: boolean;
  isCooldownActive?: boolean;
}

export const ReactionPicker: React.FC<ReactionPickerProps> = ({
  isOpen,
  onClose,
  onSelectEmoji,
  canSend,
  isCooldownActive = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on Escape or click outside
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isActionDisabled = !canSend || isCooldownActive;

  return (
    <div
      ref={containerRef}
      className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 z-50 bg-zinc-950/95 backdrop-blur-md border border-rose-900/60 rounded-full px-3 py-1.5 shadow-[0_8px_30px_rgba(229,9,20,0.22)] flex items-center gap-1"
      role="menu"
      aria-label="Send horror reaction"
      data-testid="reaction-picker"
    >
      {ALLOWED_EMOJIS.map((emoji) => {
        const meta = HORROR_REACTION_META[emoji];
        const tooltip = isCooldownActive
          ? 'Cooldown active — wait a moment'
          : `${meta.label}: ${meta.title}`;

        return (
          <button
            key={emoji}
            type="button"
            role="menuitem"
            data-sound="none"
            onClick={() => {
              if (!isActionDisabled) {
                onSelectEmoji(emoji);
                onClose();
              }
            }}
            disabled={!canSend}
            aria-disabled={isActionDisabled}
            title={tooltip}
            aria-label={`React with ${meta.label}`}
            className={`w-9 h-9 flex items-center justify-center text-xl rounded-full transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
              isActionDisabled
                ? 'opacity-50 cursor-not-allowed'
                : 'hover:bg-rose-950/70 hover:scale-125 active:scale-95 cursor-pointer'
            }`}
          >
            {emoji}
          </button>
        );
      })}
    </div>
  );
};
