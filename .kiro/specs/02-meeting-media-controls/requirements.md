# Feature Requirements: Meeting Room & Core Media Infrastructure

## 1. Problem Statement
Milestone 1 established the platform foundation, decoupled frontend/backend repository architecture, and a cryptographically validated LiveKit token generation service. However, OMEN currently lacks any interactive client conferencing capabilities: users cannot create meetings, configure their audio/video devices in a lobby, join a real-time room, render participant video feeds, toggle camera/microphone tracks, share their screen, or cleanly disconnect. 

Milestone 2 addresses this by implementing the complete Layer 1 conferencing engine: an instant meeting URL routing system, pre-join lobby with local hardware previews, LiveKit Cloud client integration, responsive participant video grid with active speaker highlighting, core media controls, screen-sharing pipelines, and rigorous hardware track cleanup.

---

## 2. Goals & Non-Goals

### Goals
- **Instant Meeting Creation & URL Sharing:** Enable users to start instant meetings with cryptographically unique UUID v4 URLs or join existing meetings via URL or code.
- **Pre-Join Lobby:** Provide an isolated local media setup experience with camera preview, microphone volume level indication, device enumeration/selection, and display name validation prior to room connection.
- **Backend as Single Source of Truth for LiveKit URL:** `POST /api/token` returns the validated public WebSocket endpoint (`wsUrl: env.LIVEKIT_URL`), eliminating duplicate environment configuration on the frontend.
- **Permissive Hardware Degradation:** Never block a user from joining because of missing devices or denied permissions; provide clear fallbacks (Audio-Only, Video-Only, View-Only).
- **LiveKit Cloud Room Integration:** Integrate `@livekit/components-react` and `livekit-client` with the existing backend token service to establish authenticated WebRTC sessions.
- **Real-Time Audio/Video Communication:** Deliver bidirectional multi-party audio and video streams between 2 to 12 concurrent participants with zero simulated or mock data.
- **Adaptive Video Grid:** Dynamically adjust layout proportions (1, 2, 3–4, 5–12 tiles) and accommodate screen-share stage presentations with filmstrip participant tiles.
- **Centralized & Idempotent Media Cleanup:** Ensure a single, idempotent cleanup routine (`disconnectAndCleanup`) that disposes preview streams, LiveKit published tracks, Web Audio contexts, event listeners, and WebRTC room connections, extinguishing webcam LEDs.
- **Active Speaker Detection:** Visually emphasize the dominant speaker in real time with audio indicators and colored perimeter glow.
- **Connection Resilience:** Handle reconnecting states, network dips, token expiration handling, and full track disposal on navigation or tab closure.

### Non-Goals
- **Layer 2 Horror Experience:** No horror effects, ritual triggers, cursed reactions, soundboards, visual glitches, or AI scares (strictly out of scope until Layer 1 is approved).
- **Persistent Chat & Reactions:** Chat messaging and floating reactions are slated for Milestone 3 (`03-collaboration-and-scheduling`).
- **Database & User Accounts:** No database, no user registration, no Google/OAuth authentication, and no persistent call history.
- **Cloud Recording & Transcription:** No server-side composite recording (Egress) or automated transcriptions in this milestone.
- **Modifications to `omen-landing/`:** Marketing landing page remains strictly protected.

---

## 3. User Stories

- **US-01 (Instant Meeting Creation):** As a host, I want to click "Start Instant Meeting" so that I instantly receive a shareable meeting URL without signing up for an account.
- **US-02 (Joining via Link/Code):** As an invited guest, I want to open a meeting URL or paste a meeting code so that I can access the pre-join lobby of that specific room.
- **US-03 (Pre-Join Hardware Verification):** As a participant, I want to preview my camera feed, test my microphone level, choose my input devices, and enter my name before joining the call.
- **US-04 (Degraded Mode Entry):** As a participant with a missing or blocked webcam/microphone, I want to join the meeting in a degraded mode (Audio-Only, Video-Only, or View-Only) without being blocked.
- **US-05 (Live Multi-Party Conferencing):** As a participant in a meeting, I want to see and hear all other joined participants with low latency so that we can hold a live meeting.
- **US-06 (Media Controls):** As a participant, I want accessible toggles for my camera and microphone so that I can mute or disable video at any time, with immediate visual feedback.
- **US-07 (Screen Sharing):** As a presenter, I want to share my screen or application window so that all participants can view my presentation in high resolution.
- **US-08 (Speaker Highlighting):** As a meeting attendee, I want active speakers to be visually highlighted so that I can easily tell who is speaking in a group call.
- **US-09 (Clean Exit & Privacy):** As a participant, I want to leave the meeting cleanly so that my camera and microphone hardware are completely released and the webcam indicator light turns off.

---

## 4. Functional Requirements

### 4.1 Meeting Routing & Entry
- **FR-01 (URL Scheme):** Meeting URLs must conform to `https://<domain>/room/<meetingId>`, where `<meetingId>` is strictly validated as a UUID v4.
- **FR-02 (Instant Generation):** Clicking "Start Instant Meeting" on the home view must generate a client-side UUID v4 using `crypto.randomUUID()` and route to `/room/<meetingId>`.
- **FR-03 (Meeting Code Entry):** Users must be able to input an existing meeting UUID or full meeting URL into a join field on the home view.
- **FR-04 (URL Validation):** Malformed meeting IDs must display a clear validation error ("Invalid Meeting ID. Please check your link.") and prevent API token requests.
- **FR-05 (Copy Meeting Link):** The UI must provide a one-click button to copy the full meeting URL to the clipboard with temporary visual feedback ("Copied!").

### 4.2 Pre-Join Lobby & Hardware Fallback
- **FR-06 (Isolated Preview):** The lobby must initialize local media tracks for preview purposes *without* establishing a LiveKit room connection or requesting a backend token.
- **FR-07 (Camera Preview):** Local camera feed must render inside a mirrored `<video>` preview element with options to toggle video on/off.
- **FR-08 (Microphone Level Indicator):** A live visual volume meter must respond to local microphone input using the Web Audio API (`AudioContext` + `AnalyserNode`).
- **FR-09 (Device Enumeration):** The lobby must enumerate available `videoinput`, `audioinput`, and `audiooutput` devices and update dynamically when devices are plugged/unplugged.
- **FR-10 (Audio Output Detection):** Feature-detect `HTMLMediaElement.prototype.setSinkId`. If unsupported (e.g. Safari/Firefox), gracefully hide or disable the speaker selector with a tooltip ("Speaker selection not supported by your browser").
- **FR-11 (Permission-Denied & Hardware Fallback Matrix):**

| Hardware / Permission State | System Behavior | Meeting Capabilities |
| :--- | :--- | :--- |
| **Camera permission denied** | Display non-blocking notice; set camera toggle to Disabled. | Join meeting as Audio-Only participant. |
| **Microphone permission denied** | Display non-blocking notice; set microphone toggle to Muted. | Join meeting as Video-Only participant. |
| **Both camera & mic denied** | Display informational notice; set both toggles to Off. | Join meeting as View-Only listener. |
| **No camera hardware detected** | Disable camera toggle; inform user no camera was found. | Join meeting with microphone only. |
| **No microphone detected** | Disable mic toggle; inform user no mic was found. | Join meeting with camera only. |
| **User cancels screen share** | Catch cancellation; restore UI without error. | Continue meeting normally. |

- **FR-12 (Display Name Requirement):** Display name input must be required, trimmed of whitespace, constrained to 1–32 characters, and persisted in `sessionStorage` for seamless reconnection.
- **FR-13 (Join Action):** Clicking "Join Meeting" initiates token acquisition and connects to the LiveKit room using the selected device IDs and toggle states.

### 4.3 LiveKit Room & Media Pipeline
- **FR-14 (Token Acquisition & wsUrl):** Client requests token from `POST /api/token`. The backend response supplies `token` and `wsUrl` (`LIVEKIT_URL`). The frontend uses the server-supplied `wsUrl` directly.
- **FR-15 (Room Connection):** Client initializes a LiveKit `Room` instance using the server-provided token and `wsUrl`.
- **FR-16 (Publishing Permissions):** Participant tracks publish strictly within the granted sources: `Camera`, `Microphone`, `ScreenShare`.
- **FR-17 (Audio Rendering):** Remote audio tracks automatically attach to audio elements via `@livekit/components-react` `RoomAudioRenderer`.
- **FR-18 (Active Speaker Detection):** LiveKit `RoomEvent.ActiveSpeakersChanged` events update the UI to apply a visual indicator (emerald glow border) to speaking participants.
- **FR-19 (Track State Synchronization):** When a participant disables their camera or mutes their mic, all remote clients immediately update the participant tile to show muted icons or avatar placeholders.

### 4.4 Video Layout & Screen Sharing
- **FR-20 (Adaptive Grid Layout):** Video grid dynamically adjusts tile sizing and columns based on viewport size and active participant count (1 tile: centered; 2 tiles: 1x2 or 2x1; 3–4 tiles: 2x2; 5–12 tiles: 3x3/3x4 auto-fit).
- **FR-21 (Screen Share Stage):** When any participant publishes a screen-sharing track, the layout transitions to Stage presentation: shared screen occupies $\ge 75\%$ of the viewport, and participant video tiles collapse into a filmstrip.
- **FR-22 (Screen Share Control & Native Cancellation):**
  - Presenter toggles screen sharing via the control bar.
  - If the user clicks "Stop sharing" in the browser's native floating bar, the system catches `screenTrack.mediaStreamTrack.onended` and restores the standard grid layout without recursive re-entry.
  - If another participant shares or the presenter leaves, layout reverts cleanly.

### 4.5 Centralized Cleanup & Meeting Lifecycle
- **FR-23 (Centralized Cleanup Routine):** The application must provide a single, idempotent `disconnectAndCleanup()` function that:
  1. Stops all lobby preview `MediaStreamTrack`s.
  2. Unpublishes and stops LiveKit local camera, microphone, and screen-share tracks (`track.stop()`).
  3. Closes Web Audio `AudioContext` and disconnects `AnalyserNode`.
  4. Disconnects the LiveKit room session (`room.disconnect()`).
  5. Removes all active window and hardware event listeners.
- **FR-24 (Idempotency Guarantee):** Calling `disconnectAndCleanup()` multiple times (e.g. user leaves, then route unmounts, then `beforeunload` fires) must execute safely with zero errors, zero warnings, and zero leaked handles.
- **FR-25 (Unload Interception):** Navigating away, reloading the page, or closing the tab must trigger `beforeunload` cleanup ensuring zero orphaned connections or lingering camera hardware locks.

---

## 5. Non-Functional Requirements & Performance Targets

- **NFR-01 (Latency Target):** Target WebRTC round-trip audio/video latency of under 250ms under typical broadband conditions (measured with sub-50ms network jitter).
- **NFR-02 (Bundle Size & Dependencies):** Add only `@livekit/components-react`, `livekit-client`, and `lucide-react`. Total production client bundle gzip size increase must remain below 180KB.
- **NFR-03 (Video Quality Targets):**
  - Target camera resolution: Up to 720p (1280x720) at up to 30 FPS.
  - Automatic simulcast and Dynacast enabled where supported by the browser and network conditions.
  - Downscales gracefully under constrained network conditions without dropping call.
- **NFR-04 (Responsive Usability):** The meeting interface must be fully functional on desktop viewports (1920x1080 down to 1024x768) and mobile viewports (375px+).
- **NFR-05 (Accessibility):** All media toggle buttons must provide accessible `aria-label`, visible keyboard `:focus-visible` rings, and color-contrast ratios meeting WCAG 2.1 AA standards.
- **NFR-06 (Zero Memory Leaks):** Video `<video>` and `<audio>` elements and Web Audio `AudioContext` nodes must be explicitly closed and detached upon unmount.

---

## 6. Acceptance Criteria

- [ ] Instant meeting creation produces a valid UUID v4 link and enters the lobby.
- [ ] Direct navigation to `/room/<uuid>` loads the lobby; malformed UUID displays a validation error.
- [ ] Pre-join lobby shows active local camera feed and functioning microphone volume visualizer.
- [ ] Hardware fallback matrix functions as specified (camera blocked -> joins audio-only; mic blocked -> joins video-only; both blocked -> joins view-only).
- [ ] Joining the room contacts `POST /api/token`, receives `wsUrl`, and establishes connection to LiveKit Cloud.
- [ ] **Critical Acceptance Test:** Two independent browser sessions join the same room, see each other's live camera feeds, hear live microphone audio, toggle mic/cam with instant state sync, and view screen share.
- [ ] Active speaker detection places an emerald highlight on the speaking participant's tile.
- [ ] Screen sharing transitions layout to large stage presentation with collapsed participant strip.
- [ ] Stopping screen share (via button or browser native bar) restores standard video grid.
- [ ] Leaving meeting cleanly disconnects from LiveKit and stops all media tracks (webcam light turns off immediately).
- [ ] Multiple calls to `disconnectAndCleanup()` execute safely without exceptions.
- [ ] Closing tab or refreshing terminates room session cleanly without ghost participants.

---

## 7. Dependencies & Priority

- **Priority:** CRITICAL (Core Layer 1 Engine)
- **Dependencies:** 
  - Milestone 1 Platform Foundation & LiveKit Token Service (`01-platform-foundation`).
  - Active LiveKit Cloud credentials configured in backend `.env` (`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`).
