import { useState, useRef, lazy, Suspense } from 'react';
import { useLocalParticipant, useParticipants } from '@livekit/components-react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor,
  Phone,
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
import { playUiSound } from '../../services/uiAudio.js';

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
      playUiSound('copyLinkPing', 0.72);
      setIsCopied(true);
      setAriaAnnouncement('Meeting link copied to clipboard');
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.warn('[OMEN:Controls] Failed to copy URL:', err);
      playUiSound('error', 0.72);
      setAriaAnnouncement('Failed to copy meeting link');
    }
  };

  return (
    <>
      <footer className="w-full flex items-center justify-between px-3 sm:px-6 py-3 bg-[#060408]/95 border-t border-white/[0.08] backdrop-blur-xl relative z-40 gap-2 sm:gap-4">
        {/* Left: Meeting Info, Copy URL & Schedule */}
        <div className="flex items-center space-x-2 sm:space-x-2.5 shrink-0">
          <button
            type="button"
            data-sound="none"
            onClick={handleCopyLink}
            title="Copy Meeting Link"
            aria-label={isCopied ? 'Copied!' : 'Copy Link'}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#09070b] border border-white/[0.09] hover:bg-white/[0.08] hover:border-white/20 hover:-translate-y-0.5 active:scale-95 text-neutral-300 hover:text-white text-xs font-mono transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            {isCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-red-400" />
                <span className="hidden sm:inline">Copy Link</span>
              </>
            )}
          </button>

          <button
            ref={scheduleTriggerRef}
            type="button"
            data-sound="latch"
            onClick={() => setIsScheduleOpen(true)}
            title="Schedule Meeting"
            aria-label="Schedule meeting"
            className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#09070b] border border-white/[0.09] hover:bg-white/[0.08] hover:border-white/20 hover:-translate-y-0.5 active:scale-95 text-neutral-300 hover:text-white text-xs font-mono transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <Calendar className="w-3.5 h-3.5 text-red-400" />
            <span className="hidden md:inline">Schedule</span>
          </button>
        </div>

        {/* Center: Core Media Controls & Collaboration Dock */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 bg-[#09070b]/95 border border-white/[0.09] rounded-2xl px-3.5 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.85)]">
          {/* Mic Button */}
          <button
            type="button"
            data-sound="micToggle"
            onClick={handleToggleMic}
            title={isMicEnabled ? 'Mute Microphone' : 'Unmute Microphone'}
            aria-label={isMicEnabled ? 'Mute microphone' : 'Unmute microphone'}
            aria-pressed={isMicEnabled}
            className={`p-2.5 sm:p-3 rounded-xl transition-all duration-150 cursor-pointer hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isMicEnabled
                ? 'bg-white/[0.06] hover:bg-white/[0.14] text-white'
                : 'bg-red-600 hover:bg-red-500 text-white shadow-[0_4px_14px_rgba(220,38,38,0.4)]'
            }`}
          >
            {isMicEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>

          {/* Camera Button */}
          <button
            type="button"
            data-sound="camToggle"
            onClick={handleToggleCam}
            title={isCamEnabled ? 'Turn Off Camera' : 'Turn On Camera'}
            aria-label={isCamEnabled ? 'Turn off camera' : 'Turn on camera'}
            aria-pressed={isCamEnabled}
            className={`p-2.5 sm:p-3 rounded-xl transition-all duration-150 cursor-pointer hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isCamEnabled
                ? 'bg-white/[0.06] hover:bg-white/[0.14] text-white'
                : 'bg-red-600 hover:bg-red-500 text-white shadow-[0_4px_14px_rgba(220,38,38,0.4)]'
            }`}
          >
            {isCamEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>

          {/* Screen Share Button */}
          <button
            type="button"
            data-sound="screenshareToggle"
            onClick={handleToggleScreenShare}
            disabled={isTransitioning}
            title={isSharing ? 'Stop Screen Sharing' : 'Share Screen'}
            aria-label={isSharing ? 'Stop screen sharing' : 'Share screen'}
            aria-pressed={isSharing}
            className={`p-2.5 sm:p-3 rounded-xl transition-all duration-150 cursor-pointer hover:-translate-y-0.5 active:scale-95 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isSharing
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-white/[0.06] hover:bg-white/[0.14] text-white'
            }`}
          >
            <Monitor className="w-5 h-5" />
          </button>

          <span aria-hidden="true" className="hidden sm:block w-px h-6 bg-white/[0.08] mx-0.5" />

          {/* Emoji Reactions Trigger */}
          <div className="relative">
            <button
              type="button"
              data-sound="none"
              onClick={() => {
                setIsReactionPickerOpen((v) => {
                  const next = !v;
                  playUiSound(next ? 'pickerOpen' : 'latch', next ? 0.68 : 0.55);
                  return next;
                });
              }}
              title="Send Reaction"
              aria-label="Send reaction"
              aria-haspopup="dialog"
              aria-expanded={isReactionPickerOpen}
              className={`p-2.5 sm:p-3 rounded-xl transition-all duration-150 cursor-pointer hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                isReactionPickerOpen
                  ? 'bg-[#b91c1c]/30 text-red-300 border border-red-500/50'
                  : 'bg-white/[0.06] hover:bg-white/[0.14] text-white'
              }`}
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

          {/* Sound Bar Trigger */}
          {soundBar && (
            <button
              ref={soundBarTriggerRef}
              type="button"
              data-sound="latch"
              onClick={() => setIsSoundBarOpen((v) => !v)}
              title="Horror Sound Bar"
              aria-label={isSoundBarOpen ? 'Close horror sound bar' : 'Open horror sound bar'}
              aria-haspopup="dialog"
              aria-expanded={isSoundBarOpen}
              className={`relative p-2.5 sm:p-3 rounded-xl transition-all duration-150 cursor-pointer hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                isSoundBarOpen
                  ? 'bg-[#b91c1c] hover:bg-[#dc2626] text-white'
                  : 'bg-white/[0.06] hover:bg-white/[0.14] text-white'
              }`}
            >
              <AudioLines className="w-5 h-5" />
              {soundBar.activeSounds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              )}
            </button>
          )}

          {/* Settings Button */}
          <button
            ref={settingsTriggerRef}
            type="button"
            data-sound="latch"
            onClick={() => setIsSettingsOpen(true)}
            title="Device Settings"
            aria-label="Device settings"
            aria-haspopup="dialog"
            aria-expanded={isSettingsOpen}
            className="p-2.5 sm:p-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] text-white transition-all duration-150 cursor-pointer hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Settings className="w-5 h-5" />
          </button>

          <span aria-hidden="true" className="hidden sm:block w-px h-6 bg-white/[0.08] mx-0.5" />

          {/* Leave Button */}
          <button
            type="button"
            data-sound="leaveCall"
            onClick={onLeaveMeeting}
            title="Leave Meeting"
            aria-label="Leave meeting"
            className="flex items-center justify-center py-2.5 sm:py-3 px-5 sm:px-6 rounded-full bg-[#ea4335] hover:bg-[#d93025] hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(234,67,53,0.45)] text-white transition-all duration-150 cursor-pointer active:scale-95 ml-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ea4335]"
          >
            <Phone className="w-5 h-5 rotate-[135deg]" />
          </button>
        </div>

        {/* Right: Chat & Participant Count / People Toggle */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            ref={chatTriggerRef}
            type="button"
            data-sound="latch"
            onClick={onToggleChat}
            title={isChatOpen ? 'Close Chat' : 'Open Chat'}
            aria-label={unreadChatCount > 0 ? `Open chat (${unreadChatCount} unread)` : isChatOpen ? 'Close chat' : 'Open chat'}
            aria-pressed={isChatOpen}
            className={`relative p-2.5 rounded-lg transition-all duration-150 cursor-pointer border hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
              isChatOpen
                ? 'bg-[#b91c1c] text-white border-red-500/60'
                : 'bg-[#09070b] border-white/[0.09] text-neutral-300 hover:text-white hover:bg-white/[0.08] hover:border-white/20'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            {unreadChatCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center border border-[#09070b]">
                {unreadChatCount > 99 ? '99+' : unreadChatCount}
              </span>
            )}
          </button>

          <button
            ref={peopleTriggerRef}
            type="button"
            data-sound="latch"
            onClick={onTogglePeople}
            title={isPeopleOpen ? 'Close People list' : 'View People in meeting'}
            aria-label={isPeopleOpen ? 'Close people roster' : `View ${participants.length} people in meeting`}
            aria-pressed={isPeopleOpen}
            className={`flex items-center space-x-2 text-xs font-mono px-3 py-2.5 rounded-lg shrink-0 transition-all duration-150 cursor-pointer border hover:-translate-y-0.5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
              isPeopleOpen
                ? 'bg-[#b91c1c] text-white border-red-500/60'
                : 'bg-[#09070b] border-white/[0.09] text-neutral-300 hover:text-white hover:bg-white/[0.08] hover:border-white/20'
            }`}
          >
            <Users className="w-4 h-4 text-red-400" />
            <span>{participants.length}</span>
          </button>
        </div>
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
            onClose={() => {
              playUiSound('latch', 0.65);
              setIsSettingsOpen(false);
            }}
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
            onClose={() => {
              playUiSound('latch', 0.65);
              setIsScheduleOpen(false);
            }}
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
            onClose={() => {
              playUiSound('latch', 0.65);
              setIsSoundBarOpen(false);
            }}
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
