import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  Square,
  AlertCircle,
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
  const isExpanded = showAll;
  const displayedSounds = isExpanded ? HORROR_SOUND_MANIFEST : collapsedSounds;

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sound-bar-title"
      data-testid="sound-bar-panel"
      className="fixed inset-x-2 bottom-20 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:bottom-24 z-50 w-auto sm:w-[490px] max-w-[94vw] bg-[#09070b]/95 border border-white/[0.09] rounded-xl shadow-[0_28px_80px_rgba(0,0,0,0.92)] backdrop-blur-md flex flex-col p-4 sm:p-5 overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150 select-none"
    >
      {/* Header */}
      <div className="flex items-start justify-between pb-3 border-b border-white/[0.08]">
        <div>
          <p
            className="text-[10px] uppercase tracking-[0.26em] text-red-500/90 font-semibold mb-0.5"
            style={{ fontFamily: '"Cinzel", Georgia, serif' }}
          >
            Omen Soundboard
          </p>
          <h2
            id="sound-bar-title"
            className="text-base font-bold text-white tracking-wide"
            style={{ fontFamily: '"Cinzel", Georgia, serif' }}
          >
            Suggested Sounds
          </h2>
        </div>

        <div className="flex items-center gap-2.5 pt-0.5">
          {/* Active Stop All Button */}
          {activeSounds.length > 0 && (
            <button
              type="button"
              onClick={onStopAll}
              aria-label="Stop all playing OMEN sounds"
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#b91c1c]/20 hover:bg-[#b91c1c]/40 border border-red-500/40 text-red-200 text-[11px] font-mono shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-500"
            >
              <Square className="w-2.5 h-2.5 fill-current text-red-400" />
              <span>Stop ({activeSounds.length})</span>
            </button>
          )}

          {/* See All / Collapse Toggle */}
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="text-xs font-mono text-red-400 hover:text-red-300 cursor-pointer transition-colors focus-visible:outline-none"
          >
            {showAll ? 'Collapse' : 'See All'}
          </button>

          {/* Close Panel Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close horror sound bar"
            className="p-1.5 rounded-lg text-neutral-500 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer focus-visible:outline-none"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Expanded Controls: Master Volume */}
      <div className={isExpanded ? 'mt-3 mb-1 flex items-center justify-between px-1 text-xs text-neutral-400' : 'sr-only'}>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute OMEN sounds' : 'Mute incoming OMEN sounds'}
            aria-pressed={muted}
            className={`p-1 rounded-md transition-colors cursor-pointer ${
              muted ? 'text-red-400' : 'text-neutral-400 hover:text-white'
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
            className="w-28 accent-[#b91c1c] cursor-pointer h-1 bg-white/[0.12] rounded-lg"
          />
          <span className="text-[11px] font-mono text-neutral-400">
            {muted ? '0%' : `${Math.round(masterVolume * 100)}%`}
          </span>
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

      {/* 3-Column Sound Grid */}
      <div className={`mt-3 ${isExpanded ? 'max-h-[240px] overflow-y-auto no-scrollbar' : ''}`}>
        <div className="grid grid-cols-3 gap-2">
          {displayedSounds.map((sound) => (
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
    </div>
  );
};
