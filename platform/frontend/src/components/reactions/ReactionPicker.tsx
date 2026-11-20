import React, { useEffect, useRef } from 'react';
import { ALLOWED_EMOJIS, type AllowedEmoji } from '../../services/collaborationProtocol';

export interface ReactionPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectEmoji: (emoji: AllowedEmoji) => void;
  canSend: boolean;
}

export const ReactionPicker: React.FC<ReactionPickerProps> = ({
  isOpen,
  onClose,
  onSelectEmoji,
  canSend,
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

  return (
    <div
      ref={containerRef}
      className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 z-50 bg-zinc-900/95 backdrop-blur-md border border-zinc-700/80 rounded-full px-3 py-1.5 shadow-2xl flex items-center gap-1 animate-in fade-in zoom-in-95 duration-150"
      role="menu"
      aria-label="Send emoji reaction"
    >
      {ALLOWED_EMOJIS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          onClick={() => {
            if (canSend) {
              onSelectEmoji(emoji);
              onClose();
            }
          }}
          disabled={!canSend}
          className="w-9 h-9 flex items-center justify-center text-xl rounded-full hover:bg-zinc-800 hover:scale-125 active:scale-95 transition-all duration-150 disabled:opacity-40 disabled:hover:scale-100"
          aria-label={`React with ${emoji}`}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
};

