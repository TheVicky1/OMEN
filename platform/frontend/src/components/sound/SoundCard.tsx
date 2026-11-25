import React from 'react';
import { Headphones, Radio, AlertTriangle } from 'lucide-react';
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
  const durationSec = (sound.durationMs / 1000).toFixed(1);
  const broadcastDisabled = !canBroadcast || isCooldownActive || isUnavailable;

  return (
    <div
      data-testid={`sound-card-${sound.id}`}
      className={`p-3 rounded-xl border transition-all ${
        isPlaying
          ? 'bg-rose-950/35 border-rose-500/70 shadow-[0_0_18px_rgba(225,29,72,0.2)]'
          : 'bg-zinc-900/70 border-zinc-800/90 hover:border-zinc-700'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-xs font-semibold text-zinc-100 truncate">{sound.name}</h3>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-300">
              {sound.kind === 'ambience' ? 'Ambience' : 'SFX'} · {durationSec}s
            </span>
            {isPlaying && (
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-rose-600/30 text-rose-300 animate-pulse">
                Playing
              </span>
            )}
          </div>
          <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2">{sound.description}</p>
        </div>
      </div>

      {isUnavailable && (
        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-300 bg-amber-950/40 border border-amber-800/50 rounded-lg px-2 py-1">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>Audio asset pending</span>
        </div>
      )}

      <div className="mt-2.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPreview(sound.id)}
          aria-label={`Preview ${sound.name} privately`}
          title="Preview privately (only you hear this)"
          className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <Headphones className="w-3.5 h-3.5 text-sky-400" />
          <span>Preview</span>
        </button>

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
                : 'Play for everyone in room'
          }
          className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-500 disabled:opacity-45 disabled:cursor-not-allowed text-white text-[11px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Play for Room</span>
        </button>
      </div>
    </div>
  );
};

