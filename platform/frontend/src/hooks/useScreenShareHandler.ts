import { useState, useRef, useCallback } from 'react';
import type { LocalParticipant } from 'livekit-client';

export interface ScreenShareHandlerResult {
  isSharing: boolean;
  isTransitioning: boolean;
  startScreenShare: (captureAudio?: boolean) => Promise<void>;
  stopScreenShare: () => Promise<void>;
}

export function useScreenShareHandler(localParticipant?: LocalParticipant | null): ScreenShareHandlerResult {
  const [isSharing, setIsSharing] = useState<boolean>(false);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const isTransitioningRef = useRef<boolean>(false);

  const stopScreenShare = useCallback(async () => {
    if (!localParticipant || isTransitioningRef.current) {
      return;
    }
    isTransitioningRef.current = true;
    setIsTransitioning(true);

    try {
      await localParticipant.setScreenShareEnabled(false);
    } catch (err) {
      console.warn('[OMEN:ScreenShare] Error stopping screen share:', err);
    } finally {
      setIsSharing(false);
      isTransitioningRef.current = false;
      setIsTransitioning(false);
    }
  }, [localParticipant]);

  // Dedicated uninhibited teardown for native browser "Stop sharing" event
  const handleNativeTrackEnded = useCallback(async () => {
    // Reset any transition lock so native onended is never blocked
    isTransitioningRef.current = false;
    setIsTransitioning(false);
    setIsSharing(false);

    if (localParticipant) {
      try {
        await localParticipant.setScreenShareEnabled(false);
      } catch (err) {
        console.warn('[OMEN:ScreenShare] Error in native onended cleanup:', err);
      }
    }
  }, [localParticipant]);

  const startScreenShare = useCallback(async (captureAudio: boolean = true) => {
    if (!localParticipant || isTransitioningRef.current || isSharing) {
      return;
    }
    isTransitioningRef.current = true;
    setIsTransitioning(true);

    let publication;

    try {
      // 1. Attempt screen sharing with audio if requested
      try {
        publication = await localParticipant.setScreenShareEnabled(true, { audio: captureAudio });
      } catch (audioErr) {
        // 2. If capture failed and audio was requested, gracefully retry without audio capture
        // (handles browsers/OS without system audio support like macOS window share)
        if (captureAudio) {
          console.warn('[OMEN:ScreenShare] Audio capture unsupported on this source; retrying video-only:', audioErr);
          publication = await localParticipant.setScreenShareEnabled(true, { audio: false });
        } else {
          throw audioErr;
        }
      }

      if (publication && publication.track) {
        // Wire native browser floating bar cancellation without deadlock
        publication.track.mediaStreamTrack.onended = () => {
          handleNativeTrackEnded();
        };
        setIsSharing(true);
      }
    } catch (err: unknown) {
      // User cancelled browser window picker -> normal cancellation, not a failure
      if (err instanceof Error && err.name === 'NotAllowedError') {
        // Normal user cancellation
      } else {
        console.error('[OMEN:ScreenShare] Failed to start screen share:', err);
      }
    } finally {
      isTransitioningRef.current = false;
      setIsTransitioning(false);
    }
  }, [localParticipant, isSharing, handleNativeTrackEnded]);

  return {
    isSharing,
    isTransitioning,
    startScreenShare,
    stopScreenShare,
  };
}
