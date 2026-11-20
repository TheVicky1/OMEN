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
   * Comprehensive asynchronous cleanup.
   * Idempotently releases all preview tracks, unpublishes and stops LiveKit tracks,
   * closes Web Audio contexts, deregisters listeners, and disconnects the room session.
   */
  public async disconnectAndCleanup(resources: CleanupResources): Promise<void> {
    if (this.isDisposed) {
      return;
    }
    this.isDisposed = true;

    try {
      // 1. Synchronously stop preview tracks to immediately extinguish camera hardware LED
      if (resources.previewStream) {
        resources.previewStream.getTracks().forEach((track) => {
          try {
            track.stop();
          } catch (err) {
            console.warn('[OMEN:Cleanup] Failed to stop preview track:', err);
          }
        });
      }

      // 2. Disconnect & close Web Audio Analyser and AudioContext
      if (resources.analyserNode) {
        try {
          resources.analyserNode.disconnect();
        } catch {
          // Already disconnected
        }
      }
      if (resources.audioContext && resources.audioContext.state !== 'closed') {
        try {
          await resources.audioContext.close().catch(() => {});
        } catch {
          // Ignore close error
        }
      }

      // 3. LiveKit Published Tracks: Stop hardware tracks and coordinate async unpublishing
      if (resources.room) {
        const unpublishPromises: Promise<unknown>[] = [];

        try {
          resources.room.localParticipant?.trackPublications.forEach((publication) => {
            if (publication.track) {
              try {
                // Immediate synchronous hardware stop
                publication.track.stop();
                // Coordinated async unpublish
                const unpublishPromise = resources.room?.localParticipant.unpublishTrack(publication.track);
                if (unpublishPromise) {
                  unpublishPromises.push(unpublishPromise);
                }
              } catch (err) {
                console.warn('[OMEN:Cleanup] Failed to stop/unpublish track:', err);
              }
            }
          });
        } catch (err) {
          console.warn('[OMEN:Cleanup] Failed to iterate local publications:', err);
        }

        // Wait for all track unpublications to settle
        if (unpublishPromises.length > 0) {
          await Promise.allSettled(unpublishPromises);
        }

        // 4. Disconnect WebRTC room session
        try {
          resources.room.disconnect();
        } catch (err) {
          console.warn('[OMEN:Cleanup] Failed to disconnect LiveKit room:', err);
        }
      }

      // 5. Deregister Event Listeners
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
   * Synchronous emergency cleanup for browser unload events (`beforeunload`, `pagehide`).
   * Browser unload handlers cannot reliably wait for async promises, so this performs
   * immediate synchronous track stops and fire-and-forget disconnect.
   */
  public emergencySyncCleanup(resources: CleanupResources): void {
    if (this.isDisposed) {
      return;
    }
    this.isDisposed = true;

    try {
      // 1. Immediate hardware stop for preview tracks
      resources.previewStream?.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {}
      });

      // 2. Immediate hardware stop for all published LiveKit tracks
      resources.room?.localParticipant?.trackPublications.forEach((publication) => {
        try {
          publication.track?.stop();
        } catch {}
      });

      // 3. Fire-and-forget room disconnect
      try {
        resources.room?.disconnect();
      } catch {}

      // 4. Deregister listeners
      resources.listeners?.forEach((fn) => {
        try {
          fn();
        } catch {}
      });
    } catch {}
  }

  /**
   * Emergency stop for all hardware media tracks.
   * Can accept optional resources or execute sync cleanup.
   */
  public stopAllTracks(resources?: CleanupResources): void {
    this.emergencySyncCleanup(resources || {});
  }

  /**
   * Reset disposal state so coordinator can be safely reused for subsequent meeting sessions.
   */
  public reset(): void {
    this.isDisposed = false;
  }

  public getDisposedState(): boolean {
    return this.isDisposed;
  }
}

/**
 * Factory to create a dedicated coordinator per meeting session,
 * avoiding global singleton lifecycle bleed.
 */
export function createMediaCleanupCoordinator(): MediaCleanupCoordinator {
  return new MediaCleanupCoordinator();
}

export const mediaCleanupCoordinator = new MediaCleanupCoordinator();
