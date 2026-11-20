import type { Room } from 'livekit-client';

export interface CleanupResources {
  previewStream?: MediaStream | null;
  audioContext?: AudioContext | null;
  analyserNode?: AnalyserNode | null;
  room?: Room | null;
  listeners?: Array<() => void>;
}

export class MediaCleanupCoordinator {
  private isDisposed = false;

  /**
   * Idempotently releases all audio/video preview tracks, LiveKit published tracks,
   * Web Audio contexts, event listeners, and WebRTC room connections.
   */
  public disconnectAndCleanup(resources: CleanupResources): void {
    if (this.isDisposed) {
      return;
    }
    this.isDisposed = true;

    try {
      // 1. Lobby Preview Tracks (MediaStreamTracks)
      if (resources.previewStream) {
        resources.previewStream.getTracks().forEach((track) => {
          try {
            track.stop();
          } catch (err) {
            console.warn('[OMEN:Cleanup] Failed to stop preview track:', err);
          }
        });
      }

      // 2. Web Audio Analyser & Context
      if (resources.analyserNode) {
        try {
          resources.analyserNode.disconnect();
        } catch {
          // Already disconnected
        }
      }
      if (resources.audioContext && resources.audioContext.state !== 'closed') {
        try {
          resources.audioContext.close().catch(() => {});
        } catch {
          // Ignore close error
        }
      }

      // 3. LiveKit Published Tracks & Room Connection
      if (resources.room) {
        try {
          resources.room.localParticipant?.trackPublications.forEach((publication) => {
            if (publication.track) {
              try {
                publication.track.stop();
                resources.room?.localParticipant.unpublishTrack(publication.track);
              } catch (err) {
                console.warn('[OMEN:Cleanup] Failed to unpublish/stop track:', err);
              }
            }
          });
        } catch (err) {
          console.warn('[OMEN:Cleanup] Failed to iterate local publications:', err);
        }

        try {
          resources.room.disconnect();
        } catch (err) {
          console.warn('[OMEN:Cleanup] Failed to disconnect LiveKit room:', err);
        }
      }

      // 4. Deregister Event Listeners
      if (resources.listeners && Array.isArray(resources.listeners)) {
        resources.listeners.forEach((unregister) => {
          try {
            unregister();
          } catch {
            // Ignore listener removal failure
          }
        });
      }
    } catch (err) {
      console.warn('[OMEN:Cleanup] Unexpected error during cleanup:', err);
    }
  }

  /**
   * Reset disposal state so coordinator can be reused for subsequent meeting sessions.
   */
  public reset(): void {
    this.isDisposed = false;
  }

  public getDisposedState(): boolean {
    return this.isDisposed;
  }
}

export const mediaCleanupCoordinator = new MediaCleanupCoordinator();
