import React, { useState, useRef, useMemo } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  Square,
  AudioLines,
  AlertCircle,
} from 'lucide-react';
import { HORROR_SOUND_MANIFEST } from '../../services/horrorSoundManifest';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import type { ActiveSoundSnapshot } from '../../services/horrorAudioManager';
import { SoundCategoryTabs, type SoundCategoryFilter } from './SoundCategoryTabs';
import { SoundCard } from './SoundCard';

export interface SoundBarPanelProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
  activeSounds: ActiveSoundSnapshot[];
  autoplayBlocked: boolean;
  unavailableSoundIds: string[];
  masterVolume: number;
  muted: boolean;
  canBroadcast: boolean;
  isCooldownActive: boolean;
  lastError: string | null;
  onSetMasterVolume: (volume: number) => void;
  onToggleMute: () => void;
  onUnlockAudio: () => void;
  onPreviewSound: (soundId: string) => void;
  onBroadcastSound: (soundId: string) => void;
  onStopAll: () => void;
  onClearError: () => void;
}

export const SoundBarPanel: React.FC<SoundBarPanelProps> = ({
  isOpen,
  onClose,
  triggerRef,
  activeSounds,
  autoplayBlocked,
  unavailableSoundIds,
  masterVolume,
  muted,
  canBroadcast,
  isCooldownActive,
  lastError,
  onSetMasterVolume,
  onToggleMute,
  onUnlockAudio,
  onPreviewSound,
  onBroadcastSound,
  onStopAll,
  onClearError,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<SoundCategoryFilter>('all');
  const containerRef = useRef<HTMLDivElement>(null);

  useFocusTrap({
    isOpen,
    containerRef,
    triggerRef,
    onClose,
  });

  const filteredSounds = useMemo(() => {
    if (selectedCategory === 'all') return HORROR_SOUND_MANIFEST;
    return HORROR_SOUND_MANIFEST.filter((s) => s.category === selectedCategory);
  }, [selectedCategory]);

  if (!isOpen) return null;

  const activeIds = new Set(activeSounds.map((s) => s.soundId));
  const unavailableSet = new Set(unavailableSoundIds);

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sound-bar-title"
      data-testid="sound-bar-panel"
      className="fixed inset-x-2 bottom-20 sm:inset-x-auto sm:right-6 sm:bottom-24 z-50 w-auto sm:w-[420px] max-h-[75dvh] bg-zinc-950/95 backdrop-blur-md border border-rose-900/60 rounded-2xl shadow-[0_16px_50px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900/70">
        <div className="flex items-center gap-2">
          <AudioLines className="w-4 h-4 text-rose-400" />
          <div>
            <h2 id="sound-bar-title" className="text-sm font-semibold text-zinc-100">
              OMEN Sound Bar
            </h2>
            <p className="text-[11px] text-zinc-400">
              Preview privately or broadcast to the room
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close horror sound bar"
          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Autoplay Blocked Prompt */}
      {autoplayBlocked && (
        <div className="px-4 py-2.5 bg-amber-950/60 border-b border-amber-700/50 flex items-center justify-between gap-2">
          <p className="text-[11px] text-amber-200">
            Browser blocked audio playback. Unlock to hear room sounds.
          </p>
          <button
            type="button"
            onClick={onUnlockAudio}
            className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-semibold shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            Enable OMEN Audio
          </button>
        </div>
      )}

      {/* Error / Asset Pending Feedback */}
      {lastError && (
        <div
          role="alert"
          className="px-4 py-2 bg-rose-950/60 border-b border-rose-800/50 flex items-center justify-between gap-2 text-[11px] text-rose-200"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span className="truncate">{lastError}</span>
          </div>
          <button
            type="button"
            onClick={onClearError}
            aria-label="Dismiss audio error"
            className="text-rose-300 hover:text-white px-1 cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}

      {/* Master Volume, Mute & Stop Controls */}
      <div className="px-4 py-2.5 border-b border-zinc-800/80 bg-zinc-900/40 flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute OMEN sounds' : 'Mute incoming OMEN sounds'}
          aria-pressed={muted}
          title={muted ? 'Unmute OMEN Audio' : 'Mute Incoming OMEN Audio'}
          className={`p-2 rounded-lg border text-xs transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
            muted
              ? 'bg-rose-950/80 border-rose-700/60 text-rose-300'
              : 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:bg-zinc-800'
          }`}
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <div className="flex-1 flex items-center gap-2 min-w-0">
          <label htmlFor="omen-master-volume" className="text-[11px] font-mono text-zinc-400 shrink-0">
            {muted ? 'Muted' : `${Math.round(masterVolume * 100)}%`}
          </label>
          <input
            id="omen-master-volume"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={masterVolume}
            onChange={(e) => onSetMasterVolume(parseFloat(e.target.value))}
            aria-label="OMEN sound master volume"
            className="w-full accent-rose-600 cursor-pointer"
          />
        </div>

        {activeSounds.length > 0 && (
          <button
            type="button"
            onClick={onStopAll}
            aria-label="Stop all playing OMEN sounds"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-[11px] font-mono shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <Square className="w-3 h-3 fill-current text-rose-400" />
            <span>Stop ({activeSounds.length})</span>
          </button>
        )}
      </div>

      {/* Category Filter Tabs */}
      <div className="px-4 pt-2.5 pb-1 border-b border-zinc-800/60">
        <SoundCategoryTabs selected={selectedCategory} onSelect={setSelectedCategory} />
      </div>

      {/* Scrollable Sound Cards Grid */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {filteredSounds.map((sound) => (
          <SoundCard
            key={sound.id}
            sound={sound}
            isPlaying={activeIds.has(sound.id)}
            isUnavailable={unavailableSet.has(sound.id)}
            canBroadcast={canBroadcast}
            isCooldownActive={isCooldownActive}
            onPreview={onPreviewSound}
            onBroadcast={onBroadcastSound}
          />
        ))}
      </div>
    </div>
  );
};

