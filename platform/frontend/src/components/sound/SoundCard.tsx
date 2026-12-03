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
      className={`group relative flex items-center h-10 px-2 rounded-lg border transition-all duration-150 select-none overflow-hidden ${
        isPlaying
          ? 'bg-[#b91c1c]/20 border-red-500/80 ring-1 ring-red-500/40 shadow-[0_0_12px_rgba(220,38,38,0.35)]'
          : isUnavailable
            ? 'bg-black/40 border-white/[0.05] opacity-55'
            : 'bg-black/60 hover:bg-white/[0.07] active:bg-white/[0.11] border-white/[0.08] hover:border-red-500/35'
      }`}
    >
      {/* Main Broadcast Button */}
      <button
        type="button"
        data-sound="none"
        onClick={() => onBroadcast(sound.id)}
        disabled={broadcastDisabled}
        aria-label={`Play ${sound.name} for everyone`}
        title={
          isUnavailable
            ? 'Audio asset pending — cannot broadcast'
            : isCooldownActive
              ? 'Cooldown active — wait a moment'
              : `Play ${sound.name} for everyone`
        }
        className="w-full h-full flex items-center justify-center gap-2 px-2 text-center cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none"
      >
        {/* Resonant Emoji */}
        <span className="text-base shrink-0 select-none transition-transform duration-150 group-hover:scale-110">
          {sound.emoji || '🔊'}
        </span>

        {/* Sound Name */}
        <span className="text-xs font-medium text-neutral-200 group-hover:text-white capitalize truncate">
          {sound.name}
        </span>
      </button>

      {/* Trailing Controls: Status Badge & Private Preview */}
      <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
        {isPlaying ? (
          <span
            title="Playing in room"
            className="flex items-center text-red-400 animate-pulse px-1"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </span>
        ) : (
          /* Private Preview Button (Audition headphone icon visible on hover) */
          <button
            type="button"
            data-sound="none"
            onClick={(e) => {
              e.stopPropagation();
              onPreview(sound.id);
            }}
            aria-label={`Preview ${sound.name} privately`}
            title="Preview privately"
            className="p-1 rounded text-neutral-400 hover:text-white bg-[#120e16]/95 hover:bg-white/[0.12] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer focus-visible:outline-none shadow-sm"
          >
            <Headphones className="w-3.5 h-3.5" />
          </button>
        )}

        {isUnavailable && (
          <span
            title="Audio asset pending"
            className="flex items-center gap-1 text-[9px] font-medium text-amber-300 bg-amber-950/80 border border-amber-800/60 rounded px-1 py-0.2 shrink-0"
          >
            <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
            <span className="sr-only sm:not-sr-only">Audio asset pending</span>
          </span>
        )}
      </div>
    </div>
  );
};
