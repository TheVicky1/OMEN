import { useState, useEffect, useRef, useCallback, useMemo, lazy, Suspense } from 'react';
import { LiveKitRoom, RoomAudioRenderer, useRoomContext, useParticipants } from '@livekit/components-react';
import type { Room, Participant } from 'livekit-client';
import { RoomEvent, ConnectionQuality, DisconnectReason, ConnectionErrorReason } from 'livekit-client';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { requestMeetingToken, ApiError } from '../../services/api.js';
import { createMediaCleanupCoordinator } from '../../services/mediaCleanup.js';
import type { JoinMeetingConfig } from '../lobby/LobbyView.js';
import { VideoGrid } from './VideoGrid.js';
import { MeetingControls } from './MeetingControls.js';
import { RoomConnectionManager } from './RoomConnectionManager.js';
import { useMeetingChat } from '../../hooks/useMeetingChat.js';
import { useMeetingReactions } from '../../hooks/useMeetingReactions.js';
import { useHorrorPreferences } from '../../hooks/useHorrorPreferences.js';
import { useHorrorSounds } from '../../hooks/useHorrorSounds.js';
import { useVisualEffects } from '../../hooks/useVisualEffects.js';
import { useOmenAgent } from '../../hooks/useOmenAgent.js';
import { MeetingSidebar, type SidebarTab } from '../chat/MeetingSidebar.js';
import { StageErrorBoundary } from '../common/StageErrorBoundary.js';
import { RoomFullModal } from './RoomFullModal.js';
import { VisualEffectsOverlay } from './VisualEffectsOverlay.js';
import { playUiSound, stopUiSound } from '../../services/uiAudio.js';

const HorrorReactionOverlay = lazy(() =>
  import('../reactions/HorrorReactionOverlay.js').then((m) => ({
    default: m.HorrorReactionOverlay,
  }))
);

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
  roomToken,
  participantName,
  onLeave,
}: {
  meetingId: string;
  roomToken: string;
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
    closeChat,
    openChat,
    sendMessage,
    retryMessage,
    canSend: canSendChat,
  } = useMeetingChat({ room, localParticipantName: participantName });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('chat');
  const chatTriggerRef = useRef<HTMLButtonElement>(null);
  const peopleTriggerRef = useRef<HTMLButtonElement>(null);
  const [activeTriggerRef, setActiveTriggerRef] = useState<React.RefObject<HTMLButtonElement | null>>(chatTriggerRef);

  const handleToggleChat = useCallback(() => {
    setActiveTriggerRef(chatTriggerRef);
    if (!isSidebarOpen) {
      setIsSidebarOpen(true);
      setSidebarTab('chat');
      openChat();
    } else if (sidebarTab === 'chat') {
      setIsSidebarOpen(false);
      closeChat();
    } else {
      setSidebarTab('chat');
      openChat();
    }
  }, [isSidebarOpen, sidebarTab, openChat, closeChat]);

  const handleTogglePeople = useCallback(() => {
    setActiveTriggerRef(peopleTriggerRef);
    if (!isSidebarOpen) {
      setIsSidebarOpen(true);
      setSidebarTab('people');
      closeChat();
    } else if (sidebarTab === 'people') {
      setIsSidebarOpen(false);
    } else {
      setSidebarTab('people');
      closeChat();
    }
  }, [isSidebarOpen, sidebarTab, closeChat]);

  const handleTabChange = useCallback((tab: SidebarTab) => {
    setSidebarTab(tab);
    if (tab === 'chat') {
      setActiveTriggerRef(chatTriggerRef);
      openChat();
    } else {
      setActiveTriggerRef(peopleTriggerRef);
      closeChat();
    }
  }, [openChat, closeChat]);

  const handleCloseSidebar = useCallback(() => {
    playUiSound('latch', 0.65);
    setIsSidebarOpen(false);
    closeChat();
  }, [closeChat]);

  const {
    activeReactions,
    sendReaction,
    canSend: canSendReaction,
    isCooldownActive: isReactionCooldownActive,
  } = useMeetingReactions({ room, localParticipantName: participantName });

  const soundBar = useHorrorSounds({ room });

  const {
    enabled: horrorEnabled,
    intensity: horrorIntensity,
    effectiveIntensity: effectiveHorrorIntensity,
    prefersReducedMotion,
    setEnabled: setHorrorEnabled,
    setIntensity: setHorrorIntensity,
  } = useHorrorPreferences();

  const liveParticipants = useParticipants();
  const participantRoster = useMemo(
    () =>
      liveParticipants.map((p) => ({
        identity: p.identity,
        name: p.name || p.identity,
      })),
    [liveParticipants]
  );

  const visualEffects = useVisualEffects({
    horrorEnabled,
    effectiveIntensity: effectiveHorrorIntensity,
  });

  const omenAgent = useOmenAgent({
    room,
    meetingId,
    roomToken,
    localParticipantIdentity: room?.localParticipant?.identity ?? '',
    localParticipantName: participantName,
    participants: participantRoster,
    horrorEnabled,
    horrorIntensity: effectiveHorrorIntensity,
    prefersReducedMotion,
    activeVisualEffects: visualEffects.activeEffects,
    triggerVisualEffect: visualEffects.triggerVisualEffect,
    stopVisualEffectByType: visualEffects.stopVisualEffectByType,
    clearAllVisualEffects: visualEffects.clearAllVisualEffects,
    soundBar,
    sendReaction,
  });

  const prevAgentStateRef = useRef(omenAgent.agentState);
  useEffect(() => {
    if (prevAgentStateRef.current !== 'active' && omenAgent.agentState === 'active') {
      playUiSound('agentSummon', 0.78, 1500);
    }
    prevAgentStateRef.current = omenAgent.agentState;
  }, [omenAgent.agentState]);

  useEffect(() => {
    if (!room) return;
    const handleParticipantConnected = () => {
      playUiSound('participantJoin', 0.65, 800);
    };
    room.on(RoomEvent.ParticipantConnected, handleParticipantConnected);
    return () => {
      room.off(RoomEvent.ParticipantConnected, handleParticipantConnected);
    };
  }, [room]);

  const [isStageShaking, setIsStageShaking] = useState(false);
  const stageShakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  );

  useEffect(() => {
    const id = setInterval(() => {
      setClockText(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
    }, 15_000);
    return () => clearInterval(id);
  }, []);

  const handleTriggerStageShake = useCallback(() => {
    setIsStageShaking(true);
    if (stageShakeTimerRef.current) {
      clearTimeout(stageShakeTimerRef.current);
    }
    stageShakeTimerRef.current = setTimeout(() => {
      setIsStageShaking(false);
      stageShakeTimerRef.current = null;
    }, 200);
  }, []);

  useEffect(() => {
    return () => {
      if (stageShakeTimerRef.current) {
        clearTimeout(stageShakeTimerRef.current);
      }
    };
  }, []);

  // Local network degradation warning monitor (M5-FR-006)
  const [showNetworkWarning, setShowNetworkWarning] = useState(false);
  const networkWarningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!room) return;

    const checkLocalQuality = (quality: ConnectionQuality) => {
      if (quality === ConnectionQuality.Poor || quality === ConnectionQuality.Lost) {
        if (!networkWarningTimerRef.current) {
          networkWarningTimerRef.current = setTimeout(() => {
            setShowNetworkWarning(true);
          }, 5000);
        }
      } else {
        if (networkWarningTimerRef.current) {
          clearTimeout(networkWarningTimerRef.current);
          networkWarningTimerRef.current = null;
        }
        setShowNetworkWarning(false);
      }
    };

    const handleQualityChange = (quality: ConnectionQuality, p: Participant) => {
      if (p === room.localParticipant) {
        checkLocalQuality(quality);
      }
    };

    room.on(RoomEvent.ConnectionQualityChanged, handleQualityChange);
    if (room.localParticipant) {
      checkLocalQuality(room.localParticipant.connectionQuality);
    }

    return () => {
      room.off(RoomEvent.ConnectionQualityChanged, handleQualityChange);
      if (networkWarningTimerRef.current) {
        clearTimeout(networkWarningTimerRef.current);
        networkWarningTimerRef.current = null;
      }
    };
  }, [room]);

  return (
    <>
      {/* Non-blocking local network warning banner (M5-FR-006) */}
      {showNetworkWarning && (
        <div
          role="alert"
          className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-amber-950/90 border border-amber-600/60 text-amber-200 px-4 py-2 rounded-xl text-xs font-mono flex items-center space-x-2 backdrop-blur-md shadow-xl animate-fadeIn max-w-[90vw]"
        >
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Your network connection is unstable. Video quality has been adjusted automatically.</span>
          <button
            type="button"
            onClick={() => setShowNetworkWarning(false)}
            aria-label="Dismiss network warning"
            className="p-1 text-amber-300 hover:text-white rounded-lg transition-colors cursor-pointer ml-1"
          >
            <span aria-hidden="true">&times;</span>
          </button>
        </div>
      )}

      {/* Horror Reactions Overlay (Code-split, pointer-events-none, z-30) */}
      {horrorEnabled && activeReactions.length > 0 && (
        <Suspense fallback={null}>
          <HorrorReactionOverlay
            activeReactions={activeReactions}
            enabled={horrorEnabled}
            intensity={effectiveHorrorIntensity}
            onTriggerStageShake={handleTriggerStageShake}
          />
        </Suspense>
      )}

      {/* OMEN Agent Visual Effects Overlay (GPU-composited, pointer-events-none, z-20) */}
      <VisualEffectsOverlay effects={visualEffects.activeEffects} />

      {/* Main Interactive Stage & Video Grid */}
      <main className={`flex-1 w-full h-[calc(100vh-80px)] overflow-hidden relative ${isStageShaking ? 'animate-omen-stage-shake' : ''}`}>
        {/* Top-left Google Meet-style live time & meeting ID */}
        <div
          aria-label="Meeting time and ID"
          className="absolute top-4 left-5 z-20 hidden sm:flex items-center gap-2.5 text-xs font-mono text-neutral-300/90"
        >
          <span className="select-none">{clockText}</span>
          <span className="text-red-500/60 select-none">|</span>
          <span className="text-xs text-neutral-400 hover:text-white select-text cursor-text transition-colors">
            {meetingId}
          </span>
        </div>

        <StageErrorBoundary meetingId={meetingId}>
          <VideoGrid />
        </StageErrorBoundary>
      </main>

      {/* Unified Meeting Sidebar (Chat & People) */}
      <MeetingSidebar
        isOpen={isSidebarOpen}
        onClose={handleCloseSidebar}
        activeTab={sidebarTab}
        onTabChange={handleTabChange}
        triggerRef={activeTriggerRef}
        messages={messages}
        onSendMessage={sendMessage}
        onRetryMessage={retryMessage}
        canSend={canSendChat}
        unreadCount={unreadCount}
        agentState={omenAgent.agentState}
        agentTimeline={omenAgent.timeline}
        hasRunningSequence={omenAgent.hasRunningSequence}
        onAgentOrChatSubmit={omenAgent.handleChatSubmit}
        onCancelAgentSequence={omenAgent.cancelActiveSequence}
        onDeactivateAgent={omenAgent.deactivateAgent}
      />

      {/* Floating Bottom Control Bar */}
      <MeetingControls
        onLeaveMeeting={onLeave}
        unreadChatCount={unreadCount}
        isChatOpen={isSidebarOpen && sidebarTab === 'chat'}
        onToggleChat={handleToggleChat}
        isPeopleOpen={isSidebarOpen && sidebarTab === 'people'}
        onTogglePeople={handleTogglePeople}
        chatTriggerRef={chatTriggerRef}
        peopleTriggerRef={peopleTriggerRef}
        onSendReaction={sendReaction}
        canSendReaction={canSendReaction}
        isReactionCooldownActive={isReactionCooldownActive}
        horrorEnabled={horrorEnabled}
        horrorIntensity={horrorIntensity}
        prefersReducedMotion={prefersReducedMotion}
        onToggleHorrorEnabled={setHorrorEnabled}
        onChangeHorrorIntensity={setHorrorIntensity}
        soundBar={soundBar}
        meetingId={meetingId}
      />

      {/* Screen reader announcements for remote sound broadcasts */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {soundBar.lastAnnouncement}
      </div>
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
  const [isRoomFull, setIsRoomFull] = useState<boolean>(false);
  const [isRetryingJoin, setIsRetryingJoin] = useState<boolean>(false);
  const [hasConnected, setHasConnected] = useState<boolean>(false);
  const [showRealmCurtain, setShowRealmCurtain] = useState<boolean>(true);
  const [curtainOpacity, setCurtainOpacity] = useState<number>(1);

  const roomRef = useRef<Room | null>(null);
  // Session-scoped cleanup coordinator to prevent cross-meeting state leakage
  const cleanupCoordinatorRef = useRef(createMediaCleanupCoordinator());

  // Fetch LiveKit Token & wsUrl from Backend Single Source of Truth
  const acquireToken = useCallback(async () => {
    setIsLoadingToken(true);
    setHasConnected(false);
    setShowRealmCurtain(true);
    setCurtainOpacity(1);
    setError(null);
    setIsRoomFull(false);

    try {
      const res = await requestMeetingToken(meetingId, config.participantName);
      setToken(res.token);
      setWsUrl(res.wsUrl || (import.meta.env?.VITE_LIVEKIT_URL as string) || '');
    } catch (err: unknown) {
      const isCapacity =
        (err instanceof ApiError && (err.status === 403 || err.code === 'ROOM_AT_CAPACITY')) ||
        (typeof err === 'object' &&
          err !== null &&
          (('status' in err && (err as { status: unknown }).status === 403) ||
            ('code' in err && (err as { code: unknown }).code === 'ROOM_AT_CAPACITY')));

      if (isCapacity) {
        setIsRoomFull(true);
        setError('ROOM_AT_CAPACITY');
      } else {
        const message = err instanceof Error ? err.message : 'Failed to obtain meeting token';
        setError(message);
      }
    } finally {
      setIsLoadingToken(false);
      setIsRetryingJoin(false);
    }
  }, [meetingId, config.participantName]);

  useEffect(() => {
    cleanupCoordinatorRef.current.reset();
    acquireToken();
  }, [acquireToken]);

  // Smoothly dissolve the WELCOME TO THE OMEN'S REALM curtain once LiveKit is connected
  useEffect(() => {
    if (!hasConnected) return;
    stopUiSound('enterRealmSwell', 600);
    const fadeTimer = window.setTimeout(() => {
      setCurtainOpacity(0);
    }, 120);
    const unmountTimer = window.setTimeout(() => {
      setShowRealmCurtain(false);
    }, 850);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(unmountTimer);
    };
  }, [hasConnected]);

  useEffect(() => {
    if (isLoadingToken) {
      playUiSound('enterRealmSwell', 0.85, 2000);
    }
  }, [isLoadingToken]);

  useEffect(() => {
    if (!isLoadingToken && !isRoomFull && (error || !token || !wsUrl)) {
      playUiSound('error', 0.75, 1500);
    }
  }, [isLoadingToken, isRoomFull, error, token, wsUrl]);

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

  // User-initiated bounded retry for capacity rejection (TASK-506)
  const handleRetryCapacityJoin = useCallback(async () => {
    setIsRetryingJoin(true);
    cleanupCoordinatorRef.current.reset();
    await acquireToken();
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
      <div
        className="min-h-screen bg-[#030204] text-white flex flex-col items-center justify-center space-y-4 p-6 relative overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 48% 34% at 50% 50%, rgba(165, 14, 24, 0.42) 0%, rgba(85, 8, 16, 0.24) 45%, rgba(3, 2, 4, 0) 78%)',
        }}
      >
        <div className="text-center relative z-10">
          <h2
            className="text-lg sm:text-2xl font-bold uppercase tracking-[0.22em] text-[#F5EFE6] drop-shadow-[0_0_24px_rgba(220,38,38,0.6)]"
            style={{ fontFamily: '"Cinzel", Georgia, serif' }}
          >
            WELCOME TO THE OMEN&apos;S REALM
          </h2>
        </div>
      </div>
    );
  }

  // Dedicated Room Capacity Rejection State (TASK-506)
  if (isRoomFull) {
    return (
      <div className="min-h-screen bg-[#050507] text-white flex flex-col items-center justify-center p-6">
        <RoomFullModal
          isOpen={true}
          onRetry={handleRetryCapacityJoin}
          onLeave={handleLeave}
          isRetrying={isRetryingJoin}
        />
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
      onConnected={() => setHasConnected(true)}
      onDisconnected={(reason?: DisconnectReason) => {
        roomRef.current = null;
        if (reason === DisconnectReason.USER_REJECTED) {
          setIsRoomFull(true);
          setError('ROOM_AT_CAPACITY');
        }
      }}
      onError={(err: Error) => {
        console.error('[OMEN:Room] LiveKit room error:', err);
        const msg = err.message || '';
        const isCapacityError =
          /capacity|room is full|max participants/i.test(msg) ||
          ('reason' in err && (err as { reason: number }).reason === ConnectionErrorReason.NotAllowed && /capacity|full/i.test(msg));

        if (isCapacityError) {
          setIsRoomFull(true);
          setError('ROOM_AT_CAPACITY');
        }
      }}
      className="w-screen h-screen bg-[#030204] flex flex-col overflow-hidden relative selection:bg-[#dc2626] selection:text-white"
    >
      {/* Synchronize internal room instance */}
      <RoomBridge onRoom={(r) => { roomRef.current = r; }} />

      {/* Remote Audio Track Pipeline */}
      <RoomAudioRenderer />

      {/* Connection State Monitor (suppressed until initial connection completes) */}
      <RoomConnectionManager
        isInitialConnecting={!hasConnected}
        onRejoin={handleRejoin}
        onExit={handleLeave}
      />

      {/* Smooth Realm Entry Curtain (stays visible until WebRTC handshake completes, then fades out cleanly) */}
      {showRealmCurtain && (
        <div
          aria-hidden={!hasConnected ? undefined : true}
          className="fixed inset-0 z-[100] bg-[#030204] text-white flex flex-col items-center justify-center p-6 overflow-hidden transition-opacity duration-700 ease-out"
          style={{
            opacity: curtainOpacity,
            pointerEvents: hasConnected ? 'none' : 'all',
          }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(ellipse 48% 34% at 50% 50%, rgba(165, 14, 24, 0.42) 0%, rgba(85, 8, 16, 0.24) 45%, rgba(3, 2, 4, 0) 78%)',
            }}
          />
          <div className="text-center relative z-10">
            <h2
              className="text-lg sm:text-2xl font-bold uppercase tracking-[0.22em] text-[#F5EFE6] drop-shadow-[0_0_24px_rgba(220,38,38,0.6)]"
              style={{ fontFamily: '"Cinzel", Georgia, serif' }}
            >
              WELCOME TO THE OMEN&apos;S REALM
            </h2>
          </div>
        </div>
      )}

      {/* Main Interactive Stage & Collaboration Components */}
      <MeetingContent
        meetingId={meetingId}
        roomToken={token}
        participantName={config.participantName}
        onLeave={handleLeave}
      />
    </LiveKitRoom>
  );
}
