import React from 'react';
import { Headphones, AlertTriangle, Volume2 } from 'lucide-react';
import type { HorrorSoundEntry } from '../../services/horrorSoundManifest';

interface SoundCardProps {
  sound: HorrorSoundEntry;
  isPlaying: boolean;
  isUnavailable: boolean;
  canBroadcast: boolean;
  isCooldownActive: boolean;
  onPreview: (soundId: string) => void;
  onBroadcast: (soundId: string) => void;
}

export const SoundCard: React.FC<SoundCardProps> = ({
  sound,
  isPlaying,
  isUnavailable,
  canBroadcast,
  isCooldownActive,
  onPreview,
  onBroadcast,
}) => {
  const broadcastDisabled = !canBroadcast || isCooldownActive || isUnavailable;

  return (
    <div
      data-testid={`sound-card-${sound.id}`}
      className={`group relative flex items-center h-11 px-2.5 rounded-lg border transition-all duration-150 select-none ${
        isPlaying
          ? 'bg-rose-950/70 border-rose-500 shadow-[0_0_14px_rgba(225,29,72,0.4)] ring-1 ring-rose-500/50'
          : isUnavailable
            ? 'bg-[#2b2d31]/50 border-[#383a40]/30 opacity-70 hover:opacity-85'
            : 'bg-[#2b2d31] hover:bg-[#35373c] active:bg-[#3b3e45] border-[#383a40]/60 hover:border-zinc-500/40'
      }`}
    >
      {/* Main Broadcast Button (Discord-style Sound Tile) */}
      <button
        type="button"
        onClick={() => onBroadcast(sound.id)}
        disabled={broadcastDisabled}
        aria-label={`Play ${sound.name} for everyone`}
        title={
          isUnavailable
            ? 'Audio asset pending — cannot broadcast'
            : isCooldownActive
              ? 'Cooldown active — wait a moment'
              : `Play ${sound.name} for everyone in room`
        }
        className="flex-1 flex items-center min-w-0 h-full text-left cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none"
      >
        {/* Resonant Icon / Emoji */}
        <span className="text-lg sm:text-xl mr-2 shrink-0 transition-transform duration-150 group-hover:scale-110">
          {sound.emoji || '🔊'}
        </span>

        {/* Sound Name (Discord typography) */}
        <span className="text-xs sm:text-[13px] font-medium text-[#dbdee1] group-hover:text-white truncate">
          {sound.name.toLowerCase()}
        </span>
      </button>

      {/* Trailing Controls: Status Badge & Private Preview */}
      <div className="flex items-center gap-1 shrink-0 ml-1">
        {isPlaying ? (
          <span
            title="Playing in room"
            className="flex items-center text-rose-400 animate-pulse px-1"
          >
            <Volume2 className="w-3.5 h-3.5 animate-bounce" />
          </span>
        ) : (
          /* Private Preview Button (Discord-style headphone audition icon) */
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPreview(sound.id);
            }}
            aria-label={`Preview ${sound.name} privately`}
            title="Preview privately (only you hear this)"
            className="p-1 rounded text-zinc-400 hover:text-sky-300 hover:bg-zinc-700/60 opacity-60 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer focus-visible:outline-none"
          >
            <Headphones className="w-3.5 h-3.5" />
          </button>
        )}

        {isUnavailable && (
          <span
            title="Audio asset pending"
            className="flex items-center gap-1 text-[10px] font-medium text-amber-300 bg-amber-950/70 border border-amber-800/60 rounded px-1 py-0.2 shrink-0"
          >
            <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
            <span className="text-[9px]">Audio asset pending</span>
          </span>
        )}
      </div>
    </div>
  );
};
