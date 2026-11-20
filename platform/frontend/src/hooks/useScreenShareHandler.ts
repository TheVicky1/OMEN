import { useState, useRef, useCallback } from 'react';
import type { LocalParticipant } from 'livekit-client';

export interface ScreenShareHandlerResult {
  isSharing: boolean;
  isTransitioning: boolean;
  startScreenShare: () => Promise<void>;
  stopScreenShare: () => Promise<void>;
}

export function useScreenShareHandler(localParticipant?: LocalParticipant | null): ScreenShareHandlerResult {
  const [isSharing, setIsSharing] = useState<boolean>(false);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const isTransitioningRef = useRef<boolean>(false);

  const stopScreenShare = useCallback(async () => {
    if (!localParticipant || isTransitioningRef.current || !isSharing) {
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
  }, [localParticipant, isSharing]);

  const startScreenShare = useCallback(async () => {
    if (!localParticipant || isTransitioningRef.current || isSharing) {
      return;
    }
    isTransitioningRef.current = true;
    setIsTransitioning(true);

    try {
      const publication = await localParticipant.setScreenShareEnabled(true, { audio: true });
      if (publication && publication.track) {
        // Intercept native browser "Stop sharing" floating bar
        publication.track.mediaStreamTrack.onended = () => {
          stopScreenShare();
        };
        setIsSharing(true);
      }
    } catch (err: unknown) {
      // User cancelled browser window picker -> ignore without error
      if (err instanceof Error && err.name === 'NotAllowedError') {
        // Normal cancellation
      } else {
        console.error('[OMEN:ScreenShare] Failed to start screen share:', err);
      }
    } finally {
      isTransitioningRef.current = false;
      setIsTransitioning(false);
    }
  }, [localParticipant, isSharing, stopScreenShare]);

  return {
    isSharing,
    isTransitioning,
    startScreenShare,
    stopScreenShare,
  };
}
