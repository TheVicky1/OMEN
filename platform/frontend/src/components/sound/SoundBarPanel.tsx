import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  Square,
  AlertCircle,
  Search,
} from 'lucide-react';
import { HORROR_SOUND_MANIFEST, type HorrorSoundEntry } from '../../services/horrorSoundManifest';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import type { ActiveSoundSnapshot } from '../../services/horrorAudioManager';
import { SoundCard } from './SoundCard';

export const COLLAPSED_SUGGESTED_SOUND_IDS = [
  'ghost-scream',
  'women-scream',
  'coming-for-you',
  'glitch',
  'music-box',
  'fm-static',
] as const;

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
  const [showAll, setShowAll] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useFocusTrap({
    isOpen,
    containerRef,
    triggerRef,
    onClose,
  });

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (containerRef.current?.contains(target)) return;
      if (triggerRef?.current?.contains(target)) return;
      onClose();
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [isOpen, onClose, triggerRef]);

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

  const soundMap = useMemo(() => {
    return new Map(HORROR_SOUND_MANIFEST.map((s) => [s.id, s]));
  }, []);

  const collapsedSounds = useMemo(() => {
    return COLLAPSED_SUGGESTED_SOUND_IDS.map((id) => soundMap.get(id)).filter(
      (s): s is HorrorSoundEntry => Boolean(s)
    );
  }, [soundMap]);

  if (!isOpen) return null;

  const activeIds = new Set(activeSounds.map((s) => s.soundId));
  const unavailableSet = new Set(unavailableSoundIds);
  const isExpanded = showAll || searchQuery.trim().length > 0;
  const displayedSounds = isExpanded ? filteredSounds : collapsedSounds;

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sound-bar-title"
      data-testid="sound-bar-panel"
      className="fixed inset-x-2 bottom-20 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:bottom-24 z-50 w-auto sm:w-[480px] max-w-[94vw] bg-[#1e1f22] border border-[#2b2d31] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] flex flex-col p-3 overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150 select-none"
    >
      {/* Discord Header: ✨ Suggested Sounds | See All */}
      <div className="flex items-center justify-between px-1 pb-1">
        <div className="flex items-center gap-1.5">
          <h2 id="sound-bar-title" className="text-xs font-semibold text-[#dbdee1] tracking-wide">
            Suggested Sounds
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Active Stop All Button */}
          {activeSounds.length > 0 && (
            <button
              type="button"
              onClick={onStopAll}
              aria-label="Stop all playing OMEN sounds"
              className="flex items-center gap-1 px-2 py-0.5 rounded bg-rose-950/80 hover:bg-rose-900 border border-rose-700/60 text-rose-200 text-[11px] font-mono shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-rose-500"
            >
              <Square className="w-2.5 h-2.5 fill-current text-rose-400" />
              <span>Stop ({activeSounds.length})</span>
            </button>
          )}

          {/* See All / Collapse Toggle */}
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="text-xs font-semibold text-[#5865f2] hover:text-[#7983f5] hover:underline cursor-pointer transition-colors focus-visible:outline-none"
          >
            {showAll ? 'Collapse' : 'See All'}
          </button>

          {/* Close Panel Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close horror sound bar"
            className="p-1 rounded text-zinc-400 hover:text-white hover:bg-[#2b2d31] transition-colors cursor-pointer focus-visible:outline-none"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Expanded Controls: Search & Volume */}
      <div className={isExpanded ? 'mt-2 mb-1 flex flex-col gap-2' : 'sr-only'}>
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search sounds..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#111214] border border-[#2b2d31] focus:border-[#5865f2] rounded-lg text-zinc-100 placeholder-zinc-500 focus:outline-none transition-colors"
          />
        </div>

        <div className="flex items-center justify-between px-1 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute OMEN sounds' : 'Mute incoming OMEN sounds'}
              aria-pressed={muted}
              className={`p-1 rounded transition-colors cursor-pointer ${
                muted ? 'text-rose-400' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <input
              id="omen-master-volume"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={masterVolume}
              onChange={(e) => onSetMasterVolume(parseFloat(e.target.value))}
              aria-label="OMEN sound master volume"
              className="w-24 accent-[#5865f2] cursor-pointer h-1 bg-zinc-700 rounded-lg"
            />
            <span className="text-[10px] font-mono text-zinc-400">
              {muted ? '0%' : `${Math.round(masterVolume * 100)}%`}
            </span>
          </div>
        </div>
      </div>

      {/* Autoplay Blocked Alert */}
      {autoplayBlocked && (
        <div className="mt-2 px-2.5 py-1.5 bg-amber-950/70 border border-amber-700/60 rounded-lg flex items-center justify-between gap-2">
          <p className="text-[11px] text-amber-200 font-medium">
            Browser blocked audio playback. Unlock to hear sounds.
          </p>
          <button
            type="button"
            onClick={onUnlockAudio}
            className="px-2 py-0.5 rounded bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-semibold shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400"
          >
            Enable OMEN Audio
          </button>
        </div>
      )}

      {/* Error Feedback */}
      {lastError && (
        <div
          role="alert"
          className="mt-2 px-2.5 py-1.5 bg-rose-950/70 border border-rose-800/60 rounded-lg flex items-center justify-between gap-2 text-[11px] text-rose-200"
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

      {/* 3-Column Sound Grid (Discord style: grid-cols-3) */}
      <div className={`mt-2 ${isExpanded ? 'max-h-[220px] overflow-y-auto no-scrollbar' : ''}`}>
        <div className="grid grid-cols-3 gap-2">
          {displayedSounds.length > 0 ? (
            displayedSounds.map((sound) => (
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
            <div className="col-span-3 py-6 text-center text-xs text-zinc-500">
              No sounds found matching "{searchQuery}".
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
