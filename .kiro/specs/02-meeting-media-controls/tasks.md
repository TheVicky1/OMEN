# Implementation Tasks: Meeting Room & Core Media Infrastructure

## Task Overview

| Task ID | Description | Target Component | Dependencies | Status |
| :--- | :--- | :--- | :--- | :--- |
| `TASK-01` | Install frontend LiveKit SDK & UI icon dependencies (validated against dependency tree) | `platform/frontend` | None | [x] Completed |
| `TASK-02` | Implement lightweight URL routing & UUID v4 validator (`useRoomRouter`, `uuid.ts`) | `platform/frontend` | None | [x] Completed |
| `TASK-03` | Implement Home View & Meeting Router (`HomeView.tsx`, `MeetingRouter.tsx`) | `platform/frontend` | `TASK-02` | [x] Completed |
| `TASK-04` | Enhance backend token response with `wsUrl` single source of truth | `platform/backend` | None | [x] Completed |
| `TASK-05` | Implement local preview & audio level meter hook (`useLocalPreview.ts`) | `platform/frontend` | `TASK-01` | [x] Completed |
| `TASK-06` | Implement audio output device support hook (`useAudioOutputSupport.ts`) | `platform/frontend` | `TASK-01` | [x] Completed |
| `TASK-07` | Implement Pre-Join Lobby View with hardware fallback matrix (`LobbyView.tsx`) | `platform/frontend` | `TASK-02`, `TASK-05`, `TASK-06` | [x] Completed |
| `TASK-08` | Implement Centralized Idempotent Media Cleanup Coordinator (`mediaCleanup.ts`) | `platform/frontend` | `TASK-01` | [x] Completed |
| `TASK-09` | Implement Screen Share Handler with recursion guard (`useScreenShareHandler.ts`) | `platform/frontend` | `TASK-01` | [x] Completed |
| `TASK-10` | Implement Meeting Room & Connection Manager (`MeetingRoom.tsx`) | `platform/frontend` | `TASK-04`, `TASK-07`, `TASK-08` | [x] Completed |
| `TASK-11` | Implement Participant Tile with avatar fallback & speaker glow (`ParticipantTile.tsx`) | `platform/frontend` | `TASK-10` | [x] Completed |
| `TASK-12` | Implement Adaptive Video Grid & Stage Presentation (`VideoGrid.tsx`, `ScreenShareStage.tsx`) | `platform/frontend` | `TASK-11` | [x] Completed |
| `TASK-13` | Implement Meeting Controls & In-Call Device Switcher (`MeetingControls.tsx`) | `platform/frontend` | `TASK-08`, `TASK-09`, `TASK-10` | [x] Completed |
| `TASK-14` | Author Unit & Integration Test Suites for Lifecycle, Media, and Network | `platform` | `TASK-01`–`TASK-13` | [x] Completed |
| `TASK-15` | Execute Critical Multi-Participant Live Verification & Hardware Release Audit | `platform` | `TASK-14` | [ ] Pending |

---

## Detailed Task Breakdown

### `TASK-01`: Install Frontend LiveKit SDK & UI Icon Dependencies
- **Description:** Install official `@livekit/components-react`, `livekit-client`, and `lucide-react` into `platform/frontend`. Validate dependency tree resolution and compatibility without blind version pinning (version floors: `lucide-react >= 0.468.0`, LiveKit v2.x). Verify actual SDK export signatures during implementation.
- **Target Files:**
  - `platform/frontend/package.json`
- **Dependencies:** None
- **Acceptance Criteria:**
  - [x] `@livekit/components-react` (v2.x), `livekit-client` (v2.x), and `lucide-react` (v0.468+) listed in `dependencies`.
  - [x] Workspace clean install succeeds without dependency conflicts or peer-resolution failures.
  - [x] SDK API surface verified against TypeScript strict types.
- **Verification Command:**
  ```bash
  npm run typecheck --prefix platform
  ```
- **Status:** [x] Completed

---

### `TASK-02`: Implement URL Routing & UUID v4 Validator (`useRoomRouter`, `uuid.ts`)
- **Description:** Create custom routing hook observing `window.location.pathname`. Validates `/room/:meetingId` against strict UUID v4 format. Provides navigation helpers (`joinRoom`, `leaveRoom`) using HTML5 History API. Completely decoupled from WebRTC / LiveKit dependencies.
- **Target Files:**
  - `platform/frontend/src/hooks/useRoomRouter.ts`
  - `platform/frontend/src/utils/uuid.ts`
- **Dependencies:** None (decoupled from LiveKit SDK)
- **Acceptance Criteria:**
  - [x] Extracts `meetingId` from `/room/<uuid>` or `/<uuid>`.
  - [x] Validates UUID v4 format; rejects invalid strings (e.g. `test-room`, SQL characters).
  - [x] `navigateToRoom(id)` updates URL without full page reload.
  - [x] `navigateToHome()` resets route to `/`.
- **Verification Command:**
  ```bash
  npm run test --prefix platform/frontend
  ```
- **Status:** [x] Completed

---

### `TASK-03`: Implement Home View & Meeting Router (`HomeView.tsx`, `MeetingRouter.tsx`)
- **Description:** Build `HomeView` component offering instant meeting creation (generates UUID v4) and join-by-code input field with validation. Wire up `MeetingRouter.tsx` to switch cleanly between Home and Meeting routes.
- **Target Files:**
  - `platform/frontend/src/components/home/HomeView.tsx`
  - `platform/frontend/src/components/router/MeetingRouter.tsx`
  - `platform/frontend/src/App.tsx`
- **Dependencies:** `TASK-02`
- **Acceptance Criteria:**
  - [x] "Start Instant Meeting" button generates fresh UUID v4 and navigates to `/room/<uuid>`.
  - [x] Meeting code input accepts raw UUID or full URL; parses and validates UUID before routing.
  - [x] Renders cleanly with OMEN dark aesthetic (`#050507` background, glowing accents).
- **Verification Command:**
  ```bash
  npm run typecheck --prefix platform/frontend
  ```
- **Status:** [ ] Pending

---

### `TASK-04`: Enhance Backend Token Response with `wsUrl`
- **Description:** Augment `createMeetingToken` in `platform/backend` to return `wsUrl: env.LIVEKIT_URL` in addition to the existing payload. Update frontend `types/api.ts` to include `wsUrl`.
- **Target Files:**
  - `platform/backend/src/services/tokenService.ts`
  - `platform/backend/src/routes/token.ts`
  - `platform/frontend/src/types/api.ts`
  - `platform/backend/tests/token.test.ts`
- **Dependencies:** None
- **Acceptance Criteria:**
  - [x] `POST /api/token` returns `{ success: true, token, identity, room, expiresIn, wsUrl }`.
  - [x] `wsUrl` is verified server-side and points to the configured LiveKit WebSocket host.
  - [x] Existing Milestone 1 backend test suites pass with zero regressions.
- **Verification Command:**
  ```bash
  npm run test --prefix platform/backend
  ```
- **Status:** [ ] Pending

---

### `TASK-05`: Implement Local Preview & Audio Level Meter Hook (`useLocalPreview.ts`)
- **Description:** Create custom hook for lobby media acquisition. Fetches `MediaStream` with fallback handling, calculates live audio volume via Web Audio `AnalyserNode`, and enumerates available input/output devices.
- **Target Files:**
  - `platform/frontend/src/hooks/useLocalPreview.ts`
- **Dependencies:** `TASK-01`
- **Acceptance Criteria:**
  - [x] Acquires user camera and microphone for preview without connecting to LiveKit.
  - [x] Returns `volumeLevel` (0–100) responding to voice input.
  - [x] Lists available cameras, microphones, and audio outputs.
  - [x] Properly disposes stream and audio context on unmount.
- **Verification Command:**
  ```bash
  npm run typecheck --prefix platform/frontend
  ```
- **Status:** [ ] Pending

---

### `TASK-06`: Implement Audio Output Device Support Hook (`useAudioOutputSupport.ts`)
- **Description:** Feature-detect `HTMLMediaElement.prototype.setSinkId` to determine if speaker switching is supported in the host browser.
- **Target Files:**
  - `platform/frontend/src/hooks/useAudioOutputSupport.ts`
- **Dependencies:** `TASK-01`
- **Acceptance Criteria:**
  - [x] Returns `true` in browsers supporting `setSinkId` (Chrome, Edge).
  - [x] Returns `false` gracefully in browsers lacking support (Safari, Firefox) without throwing exceptions.
- **Verification Command:**
  ```bash
  npm run typecheck --prefix platform/frontend
  ```
- **Status:** [ ] Pending

---

### `TASK-07`: Implement Pre-Join Lobby View with Hardware Fallback Matrix (`LobbyView.tsx`)
- **Description:** Build `LobbyView` component with mirrored video preview, live audio visualizer bar, device selectors, camera/mic pre-join toggles, display name input, and hardware fallback matrix.
- **Target Files:**
  - `platform/frontend/src/components/lobby/LobbyView.tsx`
  - `platform/frontend/src/components/lobby/CameraPreview.tsx`
  - `platform/frontend/src/components/lobby/AudioLevelMeter.tsx`
  - `platform/frontend/src/components/lobby/DeviceSelector.tsx`
- **Dependencies:** `TASK-02`, `TASK-05`, `TASK-06`
- **Acceptance Criteria:**
  - [x] Renders live mirrored camera preview with toggle button.
  - [x] Audio meter pulses when user speaks.
  - [x] Device dropdowns allow selecting alternate camera/mic/speaker (with speaker disabled when unsupported).
  - [x] Hardware fallback matrix enforced: camera denied -> joins Audio-Only; mic denied -> joins Video-Only; both denied -> joins View-Only.
  - [x] "Join Meeting" button requires valid 1–32 char display name.
- **Verification Command:**
  ```bash
  npm run typecheck --prefix platform/frontend
  ```
- **Status:** [ ] Pending

---

### `TASK-08`: Implement Centralized Idempotent Media Cleanup Coordinator (`mediaCleanup.ts`)
- **Description:** Create centralized cleanup service that safely tears down the 7 media resource types (preview streams, camera tracks, mic tracks, screen tracks, audio contexts, listeners, room connection) with an idempotency guard.
- **Target Files:**
  - `platform/frontend/src/services/mediaCleanup.ts`
- **Dependencies:** `TASK-01`
- **Acceptance Criteria:**
  - [x] Safely disposes all 7 resource types without throwing errors.
  - [x] Calling `disconnectAndCleanup()` multiple times runs idempotently with zero side effects.
  - [x] Webcam indicator light extinguishes immediately upon calling cleanup.
- **Verification Command:**
  ```bash
  npm run typecheck --prefix platform/frontend
  ```
- **Status:** [ ] Pending

---

### `TASK-09`: Implement Screen Share Handler with Recursion Guard (`useScreenShareHandler.ts`)
- **Description:** Build custom hook managing screen-share state with transition guard flags. Intercepts `screenTrack.mediaStreamTrack.onended` for browser native cancellation without triggering recursive cleanups.
- **Target Files:**
  - `platform/frontend/src/hooks/useScreenShareHandler.ts`
- **Dependencies:** `TASK-01`
- **Acceptance Criteria:**
  - [x] Toggles screen sharing via LiveKit SDK.
  - [x] Intercepts browser's native "Stop sharing" bar cleanly.
  - [x] Catches `NotAllowedError` (user cancels window picker) without error toast or state distortion.
  - [x] Recursion guard prevents duplicate execution.
- **Verification Command:**
  ```bash
  npm run typecheck --prefix platform/frontend
  ```
- **Status:** [ ] Pending

---

### `TASK-10`: Implement Meeting Room & Connection Manager (`MeetingRoom.tsx`)
- **Description:** Build `MeetingRoom` wrapping `@livekit/components-react` `LiveKitRoom`. Connects using `wsUrl` from backend, coordinates connection states (`connecting`, `connected`, `reconnecting`, `disconnected`), and renders `RoomAudioRenderer`.
- **Target Files:**
  - `platform/frontend/src/components/room/MeetingRoom.tsx`
  - `platform/frontend/src/components/room/RoomConnectionManager.tsx`
- **Dependencies:** `TASK-04`, `TASK-07`, `TASK-08`
- **Acceptance Criteria:**
  - [x] Connects to LiveKit Cloud using server-provided `wsUrl` and token.
  - [x] Renders non-blocking amber banner during `ConnectionState.Reconnecting`.
  - [x] Automatically mounts `RoomAudioRenderer` so remote audio is audible.
  - [x] Wires up `beforeunload` to `disconnectAndCleanup`.
- **Verification Command:**
  ```bash
  npm run typecheck --prefix platform/frontend
  ```
- **Status:** [ ] Pending

---

### `TASK-11`: Implement Participant Tile (`ParticipantTile.tsx`)
- **Description:** Build `ParticipantTile` rendering video track attachment, display name badge with `(You)` indicator, mic mute badge, connection quality indicator, fallback initial avatar, and active speaker glow.
- **Target Files:**
  - `platform/frontend/src/components/room/ParticipantTile.tsx`
- **Dependencies:** `TASK-10`
- **Acceptance Criteria:**
  - [x] Video renders smoothly via `VideoTrack` component.
  - [x] Local video is mirrored; remote video is unmirrored.
  - [x] Fallback initials avatar appears when camera is off.
  - [x] Emerald border pulses when `isSpeaking` is active.
- **Verification Command:**
  ```bash
  npm run typecheck --prefix platform/frontend
  ```
- **Status:** [ ] Pending

---

### `TASK-12`: Implement Adaptive Video Grid & Stage Presentation (`VideoGrid.tsx`, `ScreenShareStage.tsx`)
- **Description:** Build `VideoGrid` component calculating optimal grid columns/rows for 1–12 participants. Automatically switches to Stage mode when a screen-sharing track is detected.
- **Target Files:**
  - `platform/frontend/src/components/room/VideoGrid.tsx`
  - `platform/frontend/src/components/room/ScreenShareStage.tsx`
- **Dependencies:** `TASK-11`
- **Acceptance Criteria:**
  - [x] 1 participant: Centered large tile.
  - [x] 2 participants: 1x2 side-by-side (desktop) / 2x1 stacked (mobile).
  - [x] 3–4 participants: Balanced 2x2 grid.
  - [x] 5–12 participants: Auto-adjusting multi-row grid.
  - [x] Screen share expands to dominant stage (≥75% viewport) with participant filmstrip.
- **Verification Command:**
  ```bash
  npm run typecheck --prefix platform/frontend
  ```
- **Status:** [ ] Pending

---

### `TASK-13`: Implement Meeting Controls & In-Call Device Switcher (`MeetingControls.tsx`)
- **Description:** Build floating bottom toolbar with microphone toggle, camera toggle, screen-share toggle, device settings popover, copy link button, participant count, and red leave meeting button.
- **Target Files:**
  - `platform/frontend/src/components/room/MeetingControls.tsx`
  - `platform/frontend/src/components/room/DeviceSettingsModal.tsx`
- **Dependencies:** `TASK-08`, `TASK-09`, `TASK-10`
- **Acceptance Criteria:**
  - [x] Toggling mic updates local track and reflects mute state immediately.
  - [x] Toggling camera unpublishes track and turns off hardware light.
  - [x] Device switcher allows changing active microphone/camera mid-call.
  - [x] Copy button copies full meeting URL with visual toast.
  - [x] Leave button invokes `disconnectAndCleanup()` and returns to Home.
- **Verification Command:**
  ```bash
  npm run typecheck --prefix platform/frontend
  ```
- **Status:** [ ] Pending

---

### `TASK-14`: Author Unit & Integration Test Suites for Lifecycle, Media, and Network
- **Description:** Author comprehensive test suites covering UUID validation, router state transitions, cleanup coordinator idempotency, speaker output feature detection, token negotiation with `wsUrl`, and edge case failure handling.
- **Target Files:**
  - `platform/frontend/src/utils/uuid.test.ts`
  - `platform/frontend/src/hooks/useRoomRouter.test.ts`
  - `platform/frontend/src/services/mediaCleanup.test.ts`
  - `platform/frontend/src/services/api.test.ts`
  - `platform/backend/tests/token.test.ts`
- **Dependencies:** `TASK-01`–`TASK-13`
- **Acceptance Criteria:**
  - [x] All unit and integration tests pass 100% offline.
  - [x] 0 regressions in Milestone 1 backend test suites.
- **Verification Command:**
  ```bash
  npm run test --prefix platform
  ```
- **Status:** [ ] Pending

---

### `TASK-15`: Execute Critical Multi-Participant Live Verification & Hardware Release Audit
- **Description:** Launch frontend and backend locally with real LiveKit Cloud credentials. Open two independent browser sessions in separate windows/profiles. Validate bidirectional video, audio, active speaker glow, screen sharing, and clean departure.
- **Target Files:**
  - `docs/PROGRESS.md`
- **Dependencies:** `TASK-14`
- **Acceptance Criteria:**
  - [x] Participant A and B join the same UUID room.
  - [x] Participant A sees and hears Participant B; Participant B sees and hears Participant A.
  - [x] Active speaker detection highlights talking participant.
  - [x] Screen sharing by Participant A renders in Stage mode for Participant B.
  - [x] Participant A leaves; Participant B sees tile disappear immediately. Participant A's camera light turns off.
  - [x] Document all results in `docs/PROGRESS.md`.
- **Verification Command:**
  ```bash
  npm run build --prefix platform
  ```
- **Status:** [ ] Pending
