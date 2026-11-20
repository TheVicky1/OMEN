# Technical Design: Meeting Room & Core Media Infrastructure

## 1. Technical Approach & Architecture Overview

Milestone 2 transitions OMEN from a backend token service into an interactive video conferencing application. The engineering design adheres strictly to the following principles:

1. **Backend as Single Source of Truth for LiveKit URL:** `LIVEKIT_URL` is validated strictly on the server (`z.string().regex(/^(wss?:\/\/)/)`). The token endpoint (`POST /api/token`) returns `wsUrl: env.LIVEKIT_URL`. Because the WebSocket URL is a public connection endpoint (not a secret), returning it eliminates the need for frontend duplication of `VITE_LIVEKIT_URL`.
2. **Separation of Architectural Concerns:** We deliberately avoid a monolithic hook or component. Routing state, preview media, LiveKit room connection, participant management, and control bar state remain decoupled in dedicated modules.
3. **Centralized, Idempotent Media Cleanup:** A single, idempotent cleanup coordinator (`disconnectAndCleanup`) manages the disposal of 7 distinct resource categories (preview tracks, published camera tracks, published mic tracks, screen-share tracks, Web Audio contexts, event listeners, and WebRTC room connections).
4. **Permissive Hardware Degradation:** The application never blocks meeting entry due to hardware unavailability or denied browser permissions. It degrades gracefully into Audio-Only, Video-Only, or View-Only modes.
5. **Robust Screen-Sharing Lifecycle:** Screen-sharing cancellation is guarded to prevent recursive re-entry whether initiated via the browser native bar, OMEN toolbar, or call departure.

---

## 2. Decoupled Architecture & Component Responsibilities

```
platform/frontend/src/
├── components/
│   ├── router/
│   │   ├── MeetingRouter.tsx          # Pure URL observation & UUID routing
│   │   └── MeetingRoute.tsx           # Manages transition: Lobby vs MeetingRoom
│   ├── home/
│   │   └── HomeView.tsx               # Instant meeting creation & code input
│   ├── lobby/
│   │   ├── LobbyView.tsx              # Pre-join UI container
│   │   ├── CameraPreview.tsx          # Mirrored local <video> element
│   │   ├── AudioLevelMeter.tsx        # AudioContext volume meter bar
│   │   └── DeviceSelector.tsx         # Camera, mic, and speaker dropdowns
│   └── room/
│       ├── MeetingRoom.tsx            # LiveKitRoom context wrapper
│       ├── RoomConnectionManager.tsx  # Token acquisition & connection states
│       ├── VideoGrid.tsx              # Dynamic layout geometry calculator
│       ├── ParticipantTile.tsx        # Video render, avatar fallback, speaker glow
│       ├── ScreenShareStage.tsx       # Maximized screen share with filmstrip
│       ├── MeetingControls.tsx        # Floating toolbar (mic, cam, screen, leave)
│       └── DeviceSettingsModal.tsx    # In-meeting device switcher
├── hooks/
│   ├── useRoomRouter.ts               # Routing state (pathname, pushState, UUID)
│   ├── useLocalPreview.ts             # Lobby MediaStream & AudioContext only
│   ├── useAudioOutputSupport.ts       # setSinkId browser feature detection
│   └── useScreenShareHandler.ts       # Guarded screen-share toggle & cancellation
├── services/
│   ├── api.ts                         # Token request client
│   └── mediaCleanup.ts                # Centralized, idempotent cleanup engine
└── types/
    └── api.ts                         # TokenResponse including wsUrl
```

### Component Responsibility Matrix:
- **`MeetingRouter`**: Observes `window.location.pathname`. Validates `/room/:meetingId` against strict UUID v4 regex. Renders `HomeView` for `/` or `MeetingRoute` for `/room/:id`. Does not touch media or LiveKit state.
- **`useLocalPreview`**: Owns local `MediaStream` and Web Audio `AudioContext` for lobby preview *only*. Completely decoupled from LiveKit SDK.
- **`MeetingRoom`**: Orchestrates the LiveKit connection session. Ingests initial device preferences from the lobby and renders child UI modules.
- **`useAudioOutputSupport`**: Feature-detects `HTMLMediaElement.prototype.setSinkId` to determine if browser (e.g. Chrome/Edge vs Safari/Firefox) supports speaker switching.
- **`useScreenShareHandler`**: Manages screen-share state with an active guard flag (`isCancellingScreenShare`) to eliminate duplicate or recursive event handling.

---

## 3. LiveKit URL Single Source of Truth

### Backend Validation & Contract:
In `platform/backend/src/config/env.ts`, `LIVEKIT_URL` is validated on startup:
```typescript
LIVEKIT_URL: z
  .string({ required_error: 'LIVEKIT_URL is required' })
  .regex(/^(wss?:\/\/)/, 'LIVEKIT_URL must start with ws:// or wss://'),
```
If missing or invalid, the backend exits immediately with a fatal configuration error.

In `platform/backend/src/services/tokenService.ts`:
```typescript
export interface TokenResult {
  token: string;
  identity: string;
  room: string;
  expiresIn: number;
  wsUrl: string; // Validated public LiveKit WebSocket endpoint
}

export async function createMeetingToken(...): Promise<TokenResult> {
  const env = getEnv();
  // ... token generation ...
  return {
    token,
    identity,
    room: meetingId,
    expiresIn: ttl,
    wsUrl: env.LIVEKIT_URL,
  };
}
```

### Frontend Consumption:
`requestMeetingToken` in `platform/frontend/src/services/api.ts` receives `wsUrl`. The client connects directly to `res.wsUrl`. If `res.wsUrl` is absent, it falls back to `import.meta.env.VITE_LIVEKIT_URL`.

---

## 4. Centralized, Idempotent Media Cleanup (`mediaCleanup.ts`)

A conferencing client handles 7 distinct resources that must be cleaned up properly. Rather than relying on a fragile global singleton, we provide a session-scoped factory (`createMediaCleanupCoordinator()`) and clearly distinguish between:
1. **Full Asynchronous Lifecycle Cleanup (`disconnectAndCleanup`)**: Coordinated during normal React component unmount or explicit user leave. Awaits all `unpublishTrack()` Promises and `audioContext.close()` to ensure clean WebRTC state transitions without leaked server publications.
2. **Emergency Synchronous Hardware Release (`emergencySyncCleanup`)**: Executed immediately on `window.beforeunload` and `pagehide`. Browsers do not await asynchronous Promises during page unloads; therefore, this method synchronously halts all underlying `MediaStreamTrack` hardware feeds (`track.stop()`), guaranteeing that camera and microphone indicator lights extinguish immediately even if the user closes the tab abruptly.

```typescript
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
   * Complete asynchronous lifecycle teardown.
   * Awaits track unpublishing and Web Audio termination.
   */
  public async disconnectAndCleanup(resources: CleanupResources): Promise<void> {
    if (this.isDisposed) return;
    this.isDisposed = true;

    try {
      // 1. Lobby Preview Tracks (MediaStreamTracks)
      if (resources.previewStream) {
        resources.previewStream.getTracks().forEach((track) => {
          track.stop();
        });
      }

      // 2. Web Audio Analyser & Context
      if (resources.analyserNode) {
        resources.analyserNode.disconnect();
      }
      if (resources.audioContext && resources.audioContext.state !== 'closed') {
        await resources.audioContext.close().catch(() => {});
      }

      // 3. LiveKit Published Tracks & Room Connection
      if (resources.room) {
        const unpublishPromises: Promise<void>[] = [];
        resources.room.localParticipant.trackPublications.forEach((publication) => {
          if (publication.track) {
            publication.track.stop();
            unpublishPromises.push(
              resources.room!.localParticipant.unpublishTrack(publication.track).catch(() => {})
            );
          }
        });

        // Await all unpublish operations before disconnecting
        await Promise.allSettled(unpublishPromises);

        // 4. Disconnect WebRTC room session
        resources.room.disconnect();
      }

      // 5. Registered Window/Event Listeners
      if (resources.listeners) {
        resources.listeners.forEach((unregister) => {
          try {
            unregister();
          } catch {}
        });
      }
    } catch (err) {
      console.warn('[OMEN:Cleanup] Non-fatal error during cleanup:', err);
    }
  }

  /**
   * Emergency synchronous track release for beforeunload/pagehide.
   * Guarantees camera/mic hardware LEDs turn off immediately without awaiting async promises.
   */
  public emergencySyncCleanup(resources: CleanupResources): void {
    if (this.isDisposed) return;

    if (resources.previewStream) {
      resources.previewStream.getTracks().forEach((t) => t.stop());
    }

    if (resources.room) {
      resources.room.localParticipant.trackPublications.forEach((pub) => {
        if (pub.track) {
          pub.track.stop();
        }
      });
      resources.room.disconnect();
    }
  }

  public reset(): void {
    this.isDisposed = false;
  }
}

export function createMediaCleanupCoordinator(): MediaCleanupCoordinator {
  return new MediaCleanupCoordinator();
}
```

### Idempotency Guarantee:
Calling `disconnectAndCleanup()` or `emergencySyncCleanup()` consecutively (e.g. user clicks "Leave Meeting", React component unmounts, and `window.beforeunload` triggers) is completely safe. The `isDisposed` guard executes the tear-down once and ignores redundant invocations.

---

## 5. Screen-Sharing Cancellation & State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Starting: User clicks "Share Screen"
    Starting --> Sharing: getDisplayMedia success & track published
    Starting --> Idle: User cancels browser picker (NotAllowedError)
    
    Sharing --> Stopping: User clicks "Stop Sharing" in OMEN
    Sharing --> Stopping: User clicks browser native "Stop sharing"
    Sharing --> Stopping: Presenter disconnects or leaves call
    
    Stopping --> Idle: Track stopped & unpublished (guard prevents recursion)
```

### Implementation Guard & Audio Fallback:
```typescript
export function useScreenShareHandler(localParticipant?: LocalParticipant) {
  const [isSharing, setIsSharing] = useState(false);
  const isTransitioning = useRef(false);

  const stopScreenShare = useCallback(async () => {
    if (!localParticipant || isTransitioning.current || !isSharing) return;
    isTransitioning.current = true;

    try {
      await localParticipant.setScreenShareEnabled(false);
    } catch (err) {
      console.warn('[OMEN:ScreenShare] Error stopping screen share:', err);
    } finally {
      setIsSharing(false);
      isTransitioning.current = false;
    }
  }, [localParticipant, isSharing]);

  const handleNativeTrackEnded = useCallback(() => {
    // Unblock any in-progress transition so native browser cancellation is not dropped
    isTransitioning.current = false;
    stopScreenShare();
  }, [stopScreenShare]);

  const startScreenShare = useCallback(async () => {
    if (!localParticipant || isTransitioning.current || isSharing) return;
    isTransitioning.current = true;

    try {
      // Graceful system audio fallback: try with audio, fallback to video-only if unsupported/denied
      let publication;
      try {
        publication = await localParticipant.setScreenShareEnabled(true, { audio: true });
      } catch (audioErr) {
        console.warn('[OMEN:ScreenShare] Screen audio capture unavailable, falling back to video-only:', audioErr);
        publication = await localParticipant.setScreenShareEnabled(true, { audio: false });
      }

      if (publication && publication.track) {
        // Intercept native browser "Stop sharing" button
        publication.track.mediaStreamTrack.onended = handleNativeTrackEnded;
        setIsSharing(true);
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'NotAllowedError') {
        // User cancelled picker -> ignore without error
      } else {
        console.error('[OMEN:ScreenShare] Failed to start screen share:', err);
      }
    } finally {
      isTransitioning.current = false;
    }
  }, [localParticipant, isSharing, handleNativeTrackEnded]);

  return { isSharing, startScreenShare, stopScreenShare };
}
```

---

## 6. Permissive Hardware Degradation & Output Selection

### Audio Output Feature Detection:
```typescript
export function useAudioOutputSupport(): boolean {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(
      typeof HTMLMediaElement !== 'undefined' &&
      'setSinkId' in HTMLMediaElement.prototype
    );
  }, []);

  return supported;
}
```
If `supported === false`, the speaker selection dropdown in `DeviceSelector.tsx` and `DeviceSettingsModal.tsx` is rendered in a disabled state with a clear tooltip: `"Speaker selection not supported by your browser (system default active)"`.

### Permission & Hardware Fallback Matrix:
- **`Camera Denied`**: Sets `initialVideo: false`. Allows user to enter meeting with mic active.
- **`Microphone Denied`**: Sets `initialAudio: false`. Allows user to enter meeting with camera active.
- **`Both Denied`**: Sets both to `false`. Allows user to enter meeting as a viewer/listener.
- **`No Devices Found`**: Automatically disables toggles and enables "Join as Viewer" button.

---

## 7. Performance Targets vs Guaranteed Requirements

| Metric | Application Target | Operational Constraints & Dynamics |
| :--- | :--- | :--- |
| **Video Resolution** | Up to 720p (1280x720) | Scaled automatically down to 360p or 180p via LiveKit Simulcast based on participant count and CPU/network constraints. |
| **Video Frame Rate** | Up to 30 FPS | Reduced dynamically under high packet loss or battery-saver modes. |
| **WebRTC Latency** | Target $< 250$ms round-trip | Measured under standard broadband ($\le 50$ms jitter, $\le 1\%$ packet loss). Mobile cellular may experience higher variance. |
| **Audio Quality** | Opus full-band stereo (up to 48kHz) | Automatic Echo Cancellation (AEC) and Noise Suppression enabled via browser constraints. |
| **Screen Share Quality** | 1080p at 15 FPS (Content-adapted) | Text and high-detail windows prioritized over high frame rate. |

---

## 8. Layout Engine Geometry & Dynamic Math

- **$N = 1$**: Single centered tile (100% height, max-w-4xl, aspect-video).
- **$N = 2$**: 2 columns side-by-side on desktop (`grid-cols-2`); 2 rows stacked on mobile (`grid-rows-2`).
- **$N \in [3, 4]$**: Balanced 2x2 grid (`grid-cols-2 grid-rows-2`).
- **$N \in [5, 6]$**: 3x2 grid (`grid-cols-3 grid-rows-2`).
- **$N \in [7, 12]$**: 4x3 auto-fit grid (`grid-cols-4 grid-rows-3`).
- **Screen Share Stage Mode**:
  - Main Stage: $\ge 75\%$ viewport, `object-contain` for presentation legibility.
  - Participant Strip: Scrollable horizontal filmstrip along the bottom or vertical sidebar along the right.

---

## 9. Session Storage & Display Name Privacy

To balance UX convenience (retaining guest display name across lobby re-entries) with privacy in shared browser environments:
- **Storage Scope**: `sessionStorage.getItem('omen_display_name')` is strictly tab- and session-scoped. It is automatically discarded when the browser tab is closed.
- **Explicit Erasure**: The Lobby view provides a one-click "Clear" button adjacent to the input field, allowing users to wipe cached identity immediately.
- **No Long-Term Tracking**: No identifying information is written to `localStorage`, persistent cookies, or indexedDB.

