import React, { useState, useRef, useMemo } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  Square,
  AudioLines,
  AlertCircle,
  Search,
} from 'lucide-react';
import { HORROR_SOUND_MANIFEST } from '../../services/horrorSoundManifest';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import type { ActiveSoundSnapshot } from '../../services/horrorAudioManager';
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
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useFocusTrap({
    isOpen,
    containerRef,
    triggerRef,
    onClose,
  });

  const filteredSounds = useMemo(() => {
    let sounds = HORROR_SOUND_MANIFEST;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      sounds = sounds.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
      );
    }
    return sounds;
  }, [searchQuery]);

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
      className="fixed inset-x-2 bottom-20 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:bottom-24 z-50 w-auto sm:w-[860px] md:w-[960px] lg:w-[1080px] max-w-[96vw] max-h-[220px] sm:max-h-[240px] bg-[#1e1f22]/95 backdrop-blur-xl border border-[#313338] rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] ring-1 ring-white/5 flex flex-col overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150"
    >
      {/* Consolidated Top Bar: Title + Search + Volume + Actions (Ultra-sleek single row) */}
      <div className="flex items-center justify-between px-3.5 sm:px-4 py-2 border-b border-[#2b2d31] bg-[#18191c]/85 select-none gap-3">
        {/* Left: Branding & Count */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-6 h-6 rounded-md bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <AudioLines className="w-3.5 h-3.5" />
          </div>
          <div className="flex items-center gap-1.5">
            <h2 id="sound-bar-title" className="text-xs sm:text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
              <span>OMEN Soundboard</span>
              <span className="text-[9px] font-mono uppercase px-1 py-0.2 rounded bg-rose-600/20 text-rose-300 border border-rose-500/30 hidden sm:inline-block">
                {filteredSounds.length} sounds
              </span>
            </h2>
          </div>
        </div>

        {/* Center: Search Bar */}
        <div className="relative flex-1 max-w-xs min-w-[120px]">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search sounds..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-2.5 py-1 text-xs bg-[#111214] border border-[#2b2d31] focus:border-rose-500/80 rounded-lg text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-rose-500/50 transition-colors"
          />
        </div>

        {/* Right: Master Volume & Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Active Stop All Button */}
          {activeSounds.length > 0 && (
            <button
              type="button"
              onClick={onStopAll}
              aria-label="Stop all playing OMEN sounds"
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-700/60 text-rose-200 text-[11px] font-mono shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <Square className="w-2.5 h-2.5 fill-current text-rose-400" />
              <span>Stop ({activeSounds.length})</span>
            </button>
          )}

          {/* Volume Mute Toggle */}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute OMEN sounds' : 'Mute incoming OMEN sounds'}
            aria-pressed={muted}
            title={muted ? 'Unmute OMEN Audio' : 'Mute Incoming OMEN Audio'}
            className={`p-1.5 rounded-lg border text-xs transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
              muted
                ? 'bg-rose-950/80 border-rose-700/60 text-rose-300'
                : 'bg-[#2b2d31] border-[#383a40] text-zinc-300 hover:bg-[#35373c]'
            }`}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Volume Slider */}
          <div className="hidden sm:flex items-center gap-1.5 w-20 md:w-24">
            <input
              id="omen-master-volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={masterVolume}
              onChange={(e) => onSetMasterVolume(parseFloat(e.target.value))}
              aria-label="OMEN sound master volume"
              className="w-full accent-rose-600 cursor-pointer h-1.5 bg-zinc-700 rounded-lg"
            />
            <span className="text-[10px] font-mono text-zinc-400 w-6 text-right">
              {muted ? '0%' : `${Math.round(masterVolume * 100)}%`}
            </span>
          </div>

          {/* Close Panel Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close horror sound bar"
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-[#35373c] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Autoplay Blocked Alert */}
      {autoplayBlocked && (
        <div className="px-3.5 py-1.5 bg-amber-950/70 border-b border-amber-700/60 flex items-center justify-between gap-2">
          <p className="text-[11px] text-amber-200 font-medium">
            Browser blocked audio playback. Unlock to hear room sounds.
          </p>
          <button
            type="button"
            onClick={onUnlockAudio}
            className="px-2 py-0.5 rounded bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-semibold shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            Enable OMEN Audio
          </button>
        </div>
      )}

      {/* Error / Feedback Bar */}
      {lastError && (
        <div
          role="alert"
          className="px-3.5 py-1.5 bg-rose-950/70 border-b border-rose-800/60 flex items-center justify-between gap-2 text-[11px] text-rose-200"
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

      {/* Direct Sound Tiles Grid (Wide Multi-Column: 2 on mobile, up to 6 on desktop) */}
      <div className="flex-1 overflow-y-auto px-3.5 py-2.5 no-scrollbar">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
          {filteredSounds.length > 0 ? (
            filteredSounds.map((sound) => (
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
            ))
          ) : (
            <div className="col-span-full py-6 text-center text-xs text-zinc-500">
              No sound effects found matching "{searchQuery}".
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
