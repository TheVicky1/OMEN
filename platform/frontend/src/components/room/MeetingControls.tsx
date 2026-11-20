import { useState } from 'react';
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
} from 'lucide-react';
import { useScreenShareHandler } from '../../hooks/useScreenShareHandler.js';
import { DeviceSettingsModal } from './DeviceSettingsModal.js';
import { ReactionPicker } from '../reactions/ReactionPicker.js';
import { ScheduleMeetingModal } from '../schedule/ScheduleMeetingModal.js';
import type { AllowedEmoji } from '../../services/collaborationProtocol.js';

interface MeetingControlsProps {
  onLeaveMeeting: () => void;
  unreadChatCount?: number;
  isChatOpen?: boolean;
  onToggleChat?: () => void;
  onSendReaction?: (emoji: AllowedEmoji) => void;
  canSendReaction?: boolean;
  meetingId?: string;
}

export function MeetingControls({
  onLeaveMeeting,
  unreadChatCount = 0,
  isChatOpen = false,
  onToggleChat,
  onSendReaction,
  canSendReaction = true,
  meetingId,
}: MeetingControlsProps) {
  const { localParticipant } = useLocalParticipant();
  const participants = useParticipants();

  const [isCopied, setIsCopied] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isReactionPickerOpen, setIsReactionPickerOpen] = useState(false);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);

  const { isSharing, isTransitioning, startScreenShare, stopScreenShare } =
    useScreenShareHandler(localParticipant);

  const isMicEnabled = localParticipant?.isMicrophoneEnabled ?? false;
  const isCamEnabled = localParticipant?.isCameraEnabled ?? false;

  const handleToggleMic = async () => {
    if (!localParticipant) return;
    try {
      await localParticipant.setMicrophoneEnabled(!isMicEnabled);
    } catch (err) {
      console.error('[OMEN:Controls] Failed to toggle mic:', err);
    }
  };

  const handleToggleCam = async () => {
    if (!localParticipant) return;
    try {
      await localParticipant.setCameraEnabled(!isCamEnabled);
    } catch (err) {
      console.error('[OMEN:Controls] Failed to toggle camera:', err);
    }
  };

  const handleToggleScreenShare = async () => {
    if (isSharing) {
      await stopScreenShare();
    } else {
      await startScreenShare();
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.warn('[OMEN:Controls] Failed to copy URL:', err);
    }
  };

  return (
    <>
      <footer className="w-full flex items-center justify-between px-4 sm:px-6 py-4 bg-[#08080c]/90 border-t border-[#1a1a26] backdrop-blur-md z-40">
        {/* Left: Meeting Info, Copy URL & Schedule */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <button
            type="button"
            onClick={handleCopyLink}
            title="Copy Meeting Link"
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-[#12121c] border border-[#232336] hover:bg-[#1a1a28] text-neutral-300 hover:text-white text-xs font-mono transition-colors cursor-pointer"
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
            type="button"
            onClick={() => setIsScheduleOpen(true)}
            title="Schedule Meeting"
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-[#12121c] border border-[#232336] hover:bg-[#1a1a28] text-neutral-300 hover:text-white text-xs font-mono transition-colors cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden md:inline">Schedule</span>
          </button>
        </div>

        {/* Center: Core Media Controls & Collaboration */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Mic Button */}
          <button
            type="button"
            onClick={handleToggleMic}
            title={isMicEnabled ? 'Mute Microphone' : 'Unmute Microphone'}
            className={`p-3 sm:p-3.5 rounded-full transition-all duration-150 cursor-pointer shadow-md ${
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
            className={`p-3 sm:p-3.5 rounded-full transition-all duration-150 cursor-pointer shadow-md ${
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
            className={`p-3 sm:p-3.5 rounded-full transition-all duration-150 cursor-pointer shadow-md ${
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
              className={`p-3 sm:p-3.5 rounded-full transition-all duration-150 cursor-pointer shadow-md ${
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
            />
          </div>

          {/* In-Meeting Chat Toggle Button */}
          <button
            type="button"
            onClick={onToggleChat}
            title={isChatOpen ? 'Close Chat' : 'Open Chat'}
            className={`relative p-3 sm:p-3.5 rounded-full transition-all duration-150 cursor-pointer shadow-md ${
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
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            title="Device Settings"
            className="p-3 sm:p-3.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-white transition-all duration-150 cursor-pointer active:scale-95 shadow-md"
          >
            <Settings className="w-5 h-5" />
          </button>

          {/* Leave Button */}
          <button
            type="button"
            onClick={onLeaveMeeting}
            title="Leave Meeting"
            className="flex items-center space-x-2 py-2.5 sm:py-3 px-4 sm:px-5 rounded-full bg-[#e50914] hover:bg-[#c80812] text-white font-medium text-sm transition-all duration-150 cursor-pointer active:scale-95 shadow-lg shadow-[#e50914]/25 ml-1 sm:ml-2"
          >
            <PhoneOff className="w-5 h-5" />
            <span className="hidden sm:inline">Leave</span>
          </button>
        </div>

        {/* Right: Participant Count */}
        <div className="flex items-center space-x-2 text-xs font-mono text-neutral-400 bg-[#12121c] border border-[#232336] px-3 py-2 rounded-xl">
          <Users className="w-4 h-4 text-neutral-500" />
          <span>{participants.length}</span>
        </div>
      </footer>

      {/* In-Call Settings Modal */}
      <DeviceSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* Schedule Meeting Modal */}
      <ScheduleMeetingModal
        isOpen={isScheduleOpen}
        onClose={() => setIsScheduleOpen(false)}
        meetingId={meetingId}
      />
    </>
  );
}
