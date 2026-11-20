import { useState, useEffect, useRef, useCallback } from 'react';
import { LiveKitRoom, RoomAudioRenderer, useRoomContext } from '@livekit/components-react';
import type { Room } from 'livekit-client';
import { Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
import { requestMeetingToken } from '../../services/api.js';
import { createMediaCleanupCoordinator } from '../../services/mediaCleanup.js';
import type { JoinMeetingConfig } from '../lobby/LobbyView.js';
import { VideoGrid } from './VideoGrid.js';
import { MeetingControls } from './MeetingControls.js';
import { RoomConnectionManager } from './RoomConnectionManager.js';
import { useMeetingChat } from '../../hooks/useMeetingChat.js';
import { useMeetingReactions } from '../../hooks/useMeetingReactions.js';
import { ChatPanel } from '../chat/ChatPanel.js';
import { FloatingReactionsOverlay } from '../reactions/FloatingReactionsOverlay.js';
import { StageErrorBoundary } from '../common/StageErrorBoundary.js';

function RoomBridge({ onRoom }: { onRoom: (room: Room | null) => void }) {
  const room = useRoomContext();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as unknown as { __omenRoom?: Room | null }).__omenRoom = room;
    }
    return () => {
      if (typeof window !== 'undefined') {
        delete (window as unknown as { __omenRoom?: Room | null }).__omenRoom;
      }
    };
  }, [room]);
  useEffect(() => {
    onRoom(room);
    return () => {
      onRoom(null);
    };
  }, [room, onRoom]);
  return null;
}

function MeetingContent({
  meetingId,
  participantName,
  onLeave,
}: {
  meetingId: string;
  participantName: string;
  onLeave: () => void;
}) {
  const room = useRoomContext();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as unknown as { __omenRoom?: Room | null }).__omenRoom = room;
    }
    return () => {
      if (typeof window !== 'undefined') {
        delete (window as unknown as { __omenRoom?: Room | null }).__omenRoom;
      }
    };
  }, [room]);

  const {
    messages,
    unreadCount,
    isChatOpen,
    toggleChat,
    closeChat,
    sendMessage,
    retryMessage,
    canSend: canSendChat,
  } = useMeetingChat({ room, localParticipantName: participantName });

  const {
    activeReactions,
    sendReaction,
    canSend: canSendReaction,
  } = useMeetingReactions({ room, localParticipantName: participantName });

  return (
    <>
      {/* Floating Reactions Overlay (pointer-events-none, z-40) */}
      <FloatingReactionsOverlay activeReactions={activeReactions} />

      {/* Main Interactive Stage & Video Grid */}
      <main className="flex-1 w-full h-[calc(100vh-80px)] overflow-hidden relative">
        <StageErrorBoundary meetingId={meetingId}>
          <VideoGrid />
        </StageErrorBoundary>
      </main>

      {/* Ephemeral Chat Drawer (z-50) */}
      <ChatPanel
        isOpen={isChatOpen}
        onClose={closeChat}
        messages={messages}
        onSendMessage={sendMessage}
        onRetryMessage={retryMessage}
        canSend={canSendChat}
      />

      {/* Floating Bottom Control Bar */}
      <MeetingControls
        onLeaveMeeting={onLeave}
        unreadChatCount={unreadCount}
        isChatOpen={isChatOpen}
        onToggleChat={toggleChat}
        onSendReaction={sendReaction}
        canSendReaction={canSendReaction}
        meetingId={meetingId}
      />
    </>
  );
}

interface MeetingRoomProps {
  meetingId: string;
  config: JoinMeetingConfig;
  onLeave: () => void;
}

export function MeetingRoom({ meetingId, config, onLeave }: MeetingRoomProps) {
  const [token, setToken] = useState<string | null>(null);
  const [wsUrl, setWsUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingToken, setIsLoadingToken] = useState<boolean>(true);

  const roomRef = useRef<Room | null>(null);
  // Session-scoped cleanup coordinator to prevent cross-meeting state leakage
  const cleanupCoordinatorRef = useRef(createMediaCleanupCoordinator());

  // Fetch LiveKit Token & wsUrl from Backend Single Source of Truth
  const acquireToken = useCallback(async () => {
    setIsLoadingToken(true);
    setError(null);

    try {
      const res = await requestMeetingToken(meetingId, config.participantName);
      setToken(res.token);
      setWsUrl(res.wsUrl || (import.meta.env?.VITE_LIVEKIT_URL as string) || '');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to obtain meeting token';
      setError(message);
    } finally {
      setIsLoadingToken(false);
    }
  }, [meetingId, config.participantName]);

  useEffect(() => {
    cleanupCoordinatorRef.current.reset();
    acquireToken();
  }, [acquireToken]);

  // Centralized Exit Handler: coordinates async teardown before routing away
  const handleLeave = useCallback(async () => {
    await cleanupCoordinatorRef.current.disconnectAndCleanup({
      room: roomRef.current,
    });
    onLeave();
  }, [onLeave]);

  // Rejoin handler: resets cleanup coordinator for a fresh session before acquiring token
  const handleRejoin = useCallback(() => {
    cleanupCoordinatorRef.current.reset();
    acquireToken();
  }, [acquireToken]);

  // Handle window unload and unmount
  useEffect(() => {
    // 1. Synchronous emergency stop on browser unload
    const handleBeforeUnload = () => {
      cleanupCoordinatorRef.current.emergencySyncCleanup({
        room: roomRef.current,
      });
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', handleBeforeUnload);
      // 2. Normal React lifecycle unmount cleanup
      cleanupCoordinatorRef.current.disconnectAndCleanup({
        room: roomRef.current,
      });
    };
  }, []);

  // Loading State
  if (isLoadingToken) {
    return (
      <div className="min-h-screen bg-[#050507] text-white flex flex-col items-center justify-center space-y-4 p-6">
        <Loader2 className="w-8 h-8 text-[#e50914] animate-spin" />
        <div className="text-center">
          <h2 className="text-sm font-mono font-medium text-white mb-1">
            Establishing Secure Session
          </h2>
          <p className="text-xs text-neutral-500 font-mono">
            Requesting token from backend service...
          </p>
        </div>
      </div>
    );
  }

  // Error State (e.g. rate limit, backend down)
  if (error || !token || !wsUrl) {
    return (
      <div className="min-h-screen bg-[#050507] text-white flex flex-col items-center justify-center space-y-5 p-6 text-center">
        <div className="w-14 h-14 rounded-full bg-red-950/40 border border-red-800/40 flex items-center justify-center text-red-400">
          <AlertCircle className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white mb-1">
            Failed to Join Meeting
          </h2>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto font-mono">
            {error || 'Unable to resolve connection endpoint.'}
          </p>
        </div>
        <div className="flex items-center space-x-3 pt-2">
          <button
            type="button"
            onClick={acquireToken}
            className="px-5 py-2.5 rounded-xl bg-[#e50914] hover:bg-[#c80812] text-white text-xs font-medium transition-colors cursor-pointer"
          >
            Retry Connection
          </button>
          <button
            type="button"
            onClick={handleLeave}
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-medium transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <LiveKitRoom
      token={token}
      serverUrl={wsUrl}
      connect={true}
      video={config.initialCamera}
      audio={config.initialMicrophone}
      onDisconnected={() => {
        roomRef.current = null;
      }}
      onError={(err: Error) => {
        console.error('[OMEN:Room] LiveKit room error:', err);
      }}
      className="w-screen h-screen bg-[#050507] flex flex-col overflow-hidden relative selection:bg-[#e50914] selection:text-white"
    >
      {/* Synchronize internal room instance */}
      <RoomBridge onRoom={(r) => { roomRef.current = r; }} />

      {/* Remote Audio Track Pipeline */}
      <RoomAudioRenderer />

      {/* Connection State Monitor */}
      <RoomConnectionManager onRejoin={handleRejoin} onExit={handleLeave} />

      {/* Main Interactive Stage & Collaboration Components */}
      <MeetingContent
        meetingId={meetingId}
        participantName={config.participantName}
        onLeave={handleLeave}
      />
    </LiveKitRoom>
  );
}
