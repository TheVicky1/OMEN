import { useState, useRef, lazy, Suspense } from 'react';
import { useLocalParticipant, useParticipants } from '@livekit/components-react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor,
  PhoneOff,
  Settings,
  Copy,
  Check,
  Users,
  MessageSquare,
  Smile,
  Calendar,
  AudioLines,
} from 'lucide-react';
import { useScreenShareHandler } from '../../hooks/useScreenShareHandler.js';
import type { HorrorIntensity } from '../../hooks/useHorrorPreferences.js';
import type { UseHorrorSoundsReturn } from '../../hooks/useHorrorSounds.js';
import { ReactionPicker } from '../reactions/ReactionPicker.js';
import type { AllowedEmoji } from '../../services/collaborationProtocol.js';

const DeviceSettingsModal = lazy(() =>
  import('./DeviceSettingsModal.js').then((m) => ({ default: m.DeviceSettingsModal }))
);
const ScheduleMeetingModal = lazy(() =>
  import('../schedule/ScheduleMeetingModal.js').then((m) => ({ default: m.ScheduleMeetingModal }))
);
const SoundBarPanel = lazy(() =>
  import('../sound/SoundBarPanel.js').then((m) => ({ default: m.SoundBarPanel }))
);

interface MeetingControlsProps {
  onLeaveMeeting: () => void;
  unreadChatCount?: number;
  isChatOpen?: boolean;
  onToggleChat?: () => void;
  isPeopleOpen?: boolean;
  onTogglePeople?: () => void;
  chatTriggerRef?: React.RefObject<HTMLButtonElement | null>;
  peopleTriggerRef?: React.RefObject<HTMLButtonElement | null>;
  onSendReaction?: (emoji: AllowedEmoji) => void;
  canSendReaction?: boolean;
  isReactionCooldownActive?: boolean;
  horrorEnabled?: boolean;
  horrorIntensity?: HorrorIntensity;
  prefersReducedMotion?: boolean;
  onToggleHorrorEnabled?: (enabled: boolean) => void;
  onChangeHorrorIntensity?: (intensity: HorrorIntensity) => void;
  soundBar?: UseHorrorSoundsReturn;
  meetingId?: string;
}

export function MeetingControls({
  onLeaveMeeting,
  unreadChatCount = 0,
  isChatOpen = false,
  onToggleChat,
  isPeopleOpen = false,
  onTogglePeople,
  chatTriggerRef,
  peopleTriggerRef,
  onSendReaction,
  canSendReaction = true,
  isReactionCooldownActive = false,
  horrorEnabled = true,
  horrorIntensity = 'full',
  prefersReducedMotion = false,
  onToggleHorrorEnabled,
  onChangeHorrorIntensity,
  soundBar,
  meetingId,
}: MeetingControlsProps) {
  const { localParticipant } = useLocalParticipant();
  const participants = useParticipants();

  const [isCopied, setIsCopied] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isReactionPickerOpen, setIsReactionPickerOpen] = useState(false);
  const [isSoundBarOpen, setIsSoundBarOpen] = useState(false);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [ariaAnnouncement, setAriaAnnouncement] = useState('');

  const settingsTriggerRef = useRef<HTMLButtonElement>(null);
  const scheduleTriggerRef = useRef<HTMLButtonElement>(null);
  const soundBarTriggerRef = useRef<HTMLButtonElement>(null);

  const { isSharing, isTransitioning, startScreenShare, stopScreenShare } =
    useScreenShareHandler(localParticipant);

  const isMicEnabled = localParticipant?.isMicrophoneEnabled ?? false;
  const isCamEnabled = localParticipant?.isCameraEnabled ?? false;

  const handleToggleMic = async () => {
    if (!localParticipant) return;
    try {
      const next = !isMicEnabled;
      await localParticipant.setMicrophoneEnabled(next);
      setAriaAnnouncement(next ? 'Microphone unmuted' : 'Microphone muted');
    } catch (err) {
      console.error('[OMEN:Controls] Failed to toggle mic:', err);
      setAriaAnnouncement('Failed to toggle microphone');
    }
  };

  const handleToggleCam = async () => {
    if (!localParticipant) return;
    try {
      const next = !isCamEnabled;
      await localParticipant.setCameraEnabled(next);
      setAriaAnnouncement(next ? 'Camera turned on' : 'Camera turned off');
    } catch (err) {
      console.error('[OMEN:Controls] Failed to toggle cam:', err);
      setAriaAnnouncement('Failed to toggle camera');
    }
  };

  const handleToggleScreenShare = async () => {
    if (isSharing) {
      await stopScreenShare();
      setAriaAnnouncement('Screen sharing stopped');
    } else {
      await startScreenShare();
      setAriaAnnouncement('Screen sharing started');
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setAriaAnnouncement('Meeting link copied to clipboard');
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.warn('[OMEN:Controls] Failed to copy URL:', err);
      setAriaAnnouncement('Failed to copy meeting link');
    }
  };

  return (
    <>
      <footer className="w-full flex items-center justify-between px-3 sm:px-6 py-3 sm:py-4 bg-[#08080c]/90 border-t border-[#1a1a26] backdrop-blur-md relative z-40 gap-2 sm:gap-4">
        {/* Left: Meeting Info, Copy URL & Schedule */}
        <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
          <button
            type="button"
            onClick={handleCopyLink}
            title="Copy Meeting Link"
            aria-label={isCopied ? 'Copied!' : 'Copy Link'}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-[#12121c] border border-[#232336] hover:bg-[#1a1a28] text-neutral-300 hover:text-white text-xs font-mono transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            {isCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Copy Link</span>
              </>
            )}
          </button>

          <button
            ref={scheduleTriggerRef}
            type="button"
            onClick={() => setIsScheduleOpen(true)}
            title="Schedule Meeting"
            aria-label="Schedule meeting"
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-[#12121c] border border-[#232336] hover:bg-[#1a1a28] text-neutral-300 hover:text-white text-xs font-mono transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <Calendar className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden md:inline">Schedule</span>
          </button>
        </div>

        {/* Center: Core Media Controls & Collaboration */}
        <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
          {/* Mic Button */}
          <button
            type="button"
            onClick={handleToggleMic}
            title={isMicEnabled ? 'Mute Microphone' : 'Unmute Microphone'}
            aria-label={isMicEnabled ? 'Mute microphone' : 'Unmute microphone'}
            aria-pressed={isMicEnabled}
            className={`p-3 sm:p-3.5 rounded-full transition-all duration-150 cursor-pointer shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
              isMicEnabled
                ? 'bg-neutral-800 hover:bg-neutral-700 text-white'
                : 'bg-[#e50914] hover:bg-[#c80812] text-white'
            } active:scale-95`}
          >
            {isMicEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>

          {/* Camera Button */}
          <button
            type="button"
            onClick={handleToggleCam}
            title={isCamEnabled ? 'Turn Off Camera' : 'Turn On Camera'}
            aria-label={isCamEnabled ? 'Turn off camera' : 'Turn on camera'}
            aria-pressed={isCamEnabled}
            className={`p-3 sm:p-3.5 rounded-full transition-all duration-150 cursor-pointer shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
              isCamEnabled
                ? 'bg-neutral-800 hover:bg-neutral-700 text-white'
                : 'bg-[#e50914] hover:bg-[#c80812] text-white'
            } active:scale-95`}
          >
            {isCamEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>

          {/* Screen Share Button */}
          <button
            type="button"
            onClick={handleToggleScreenShare}
            disabled={isTransitioning}
            title={isSharing ? 'Stop Screen Sharing' : 'Share Screen'}
            aria-label={isSharing ? 'Stop screen sharing' : 'Share screen'}
            aria-pressed={isSharing}
            className={`p-3 sm:p-3.5 rounded-full transition-all duration-150 cursor-pointer shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
              isSharing
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white animate-pulse'
                : 'bg-neutral-800 hover:bg-neutral-700 text-white'
            } active:scale-95 disabled:opacity-40`}
          >
            <Monitor className="w-5 h-5" />
          </button>

          {/* Emoji Reactions Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsReactionPickerOpen((v) => !v)}
              title="Send Reaction"
              aria-label="Send reaction"
              aria-haspopup="dialog"
              aria-expanded={isReactionPickerOpen}
              className={`p-3 sm:p-3.5 rounded-full transition-all duration-150 cursor-pointer shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                isReactionPickerOpen
                  ? 'bg-rose-950/80 text-rose-300 border border-rose-600/50'
                  : 'bg-neutral-800 hover:bg-neutral-700 text-white'
              } active:scale-95`}
            >
              <Smile className="w-5 h-5" />
            </button>
            <ReactionPicker
              isOpen={isReactionPickerOpen}
              onClose={() => setIsReactionPickerOpen(false)}
              onSelectEmoji={(emoji) => onSendReaction?.(emoji)}
              canSend={canSendReaction}
              isCooldownActive={isReactionCooldownActive}
            />
          </div>

          {/* Horror Sound Bar Trigger */}
          {soundBar && (
            <button
              ref={soundBarTriggerRef}
              type="button"
              onClick={() => setIsSoundBarOpen((v) => !v)}
              title="Horror Sound Bar"
              aria-label={isSoundBarOpen ? 'Close horror sound bar' : 'Open horror sound bar'}
              aria-haspopup="dialog"
              aria-expanded={isSoundBarOpen}
              className={`relative p-3 sm:p-3.5 rounded-full transition-all duration-150 cursor-pointer shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                isSoundBarOpen
                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                  : 'bg-neutral-800 hover:bg-neutral-700 text-white'
              } active:scale-95`}
            >
              <AudioLines className="w-5 h-5" />
              {soundBar.activeSounds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              )}
            </button>
          )}

          {/* In-Meeting Chat Toggle Button */}
          <button
            ref={chatTriggerRef}
            type="button"
            onClick={onToggleChat}
            title={isChatOpen ? 'Close Chat' : 'Open Chat'}
            aria-label={unreadChatCount > 0 ? `Open chat (${unreadChatCount} unread)` : isChatOpen ? 'Close chat' : 'Open chat'}
            aria-pressed={isChatOpen}
            className={`relative p-3 sm:p-3.5 rounded-full transition-all duration-150 cursor-pointer shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
              isChatOpen
                ? 'bg-rose-600 hover:bg-rose-500 text-white'
                : 'bg-neutral-800 hover:bg-neutral-700 text-white'
            } active:scale-95`}
          >
            <MessageSquare className="w-5 h-5" />
            {unreadChatCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse border-2 border-[#08080c]">
                {unreadChatCount > 99 ? '99+' : unreadChatCount}
              </span>
            )}
          </button>

          {/* Settings Button */}
          <button
            ref={settingsTriggerRef}
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            title="Device Settings"
            aria-label="Device settings"
            aria-haspopup="dialog"
            aria-expanded={isSettingsOpen}
            className="p-3 sm:p-3.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-white transition-all duration-150 cursor-pointer active:scale-95 shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <Settings className="w-5 h-5" />
          </button>

          {/* Leave Button */}
          <button
            type="button"
            onClick={onLeaveMeeting}
            title="Leave Meeting"
            aria-label="Leave meeting"
            className="flex items-center space-x-2 py-2.5 sm:py-3 px-4 sm:px-5 rounded-full bg-[#e50914] hover:bg-[#c80812] text-white font-medium text-sm transition-all duration-150 cursor-pointer active:scale-95 shadow-lg shadow-[#e50914]/25 ml-1 sm:ml-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <PhoneOff className="w-5 h-5" />
            <span className="hidden sm:inline">Leave</span>
          </button>
        </div>

        {/* Right: Participant Count / People Toggle */}
        <button
          ref={peopleTriggerRef}
          type="button"
          onClick={onTogglePeople}
          title={isPeopleOpen ? 'Close People list' : 'View People in meeting'}
          aria-label={isPeopleOpen ? 'Close people roster' : `View ${participants.length} people in meeting`}
          aria-pressed={isPeopleOpen}
          className={`flex items-center space-x-2 text-xs font-mono px-3 py-2 rounded-xl shrink-0 transition-colors cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
            isPeopleOpen
              ? 'bg-rose-600/90 text-white border-rose-500/80 shadow-sm shadow-rose-950'
              : 'bg-[#12121c] border-[#232336] text-neutral-400 hover:text-white hover:bg-neutral-800/80'
          }`}
        >
          <Users className="w-4 h-4 text-neutral-400" />
          <span>{participants.length}</span>
        </button>
      </footer>

      {/* Screen reader live announcements */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {ariaAnnouncement}
      </div>

      {/* In-Call Settings Modal (Code-split) */}
      {isSettingsOpen && (
        <Suspense fallback={null}>
          <DeviceSettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            triggerRef={settingsTriggerRef}
            horrorEnabled={horrorEnabled}
            horrorIntensity={horrorIntensity}
            prefersReducedMotion={prefersReducedMotion}
            onToggleHorrorEnabled={onToggleHorrorEnabled}
            onChangeHorrorIntensity={onChangeHorrorIntensity}
          />
        </Suspense>
      )}

      {/* Schedule Meeting Modal (Code-split) */}
      {isScheduleOpen && (
        <Suspense fallback={null}>
          <ScheduleMeetingModal
            isOpen={isScheduleOpen}
            onClose={() => setIsScheduleOpen(false)}
            triggerRef={scheduleTriggerRef}
            meetingId={meetingId}
          />
        </Suspense>
      )}

      {/* Horror Sound Bar Panel (Code-split) */}
      {isSoundBarOpen && soundBar && (
        <Suspense fallback={null}>
          <SoundBarPanel
            isOpen={isSoundBarOpen}
            onClose={() => setIsSoundBarOpen(false)}
            triggerRef={soundBarTriggerRef}
            activeSounds={soundBar.activeSounds}
            autoplayBlocked={soundBar.autoplayBlocked}
            unavailableSoundIds={soundBar.unavailableSoundIds}
            masterVolume={soundBar.masterVolume}
            muted={soundBar.muted}
            canBroadcast={soundBar.canBroadcast}
            isCooldownActive={soundBar.isCooldownActive}
            lastError={soundBar.lastError}
            onSetMasterVolume={soundBar.setMasterVolume}
            onToggleMute={soundBar.toggleMute}
            onUnlockAudio={soundBar.unlockAudio}
            onPreviewSound={soundBar.previewSound}
            onBroadcastSound={soundBar.broadcastSound}
            onStopAll={soundBar.stopAll}
            onClearError={soundBar.clearError}
          />
        </Suspense>
      )}
    </>
  );
}
