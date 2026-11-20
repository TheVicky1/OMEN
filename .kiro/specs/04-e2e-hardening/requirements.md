# Milestone 4 Requirements Specification: End-to-End Hardening, Failure States & Production Polish

## 1. Executive Summary

Milestone 4 represents the final hardening, failure-state verification, and production readiness phase of the OMEN video conferencing platform (Layer 1). Milestones 0 through 3 established the engineering operating system, token infrastructure, core SFU media room, and real-time collaboration (chat, reactions, calendar). 

Milestone 4 guarantees end-to-end reliability across non-happy-path failure modes, WCAG AA accessibility, cross-device responsiveness, deterministic CI verification, error recovery boundaries, and strict production bundle optimization.

---

## 2. Core Functional & Failure-State Requirements

### 2.1 Hardware, Device & Lobby Permissions
- **`REQ-FAIL-01: Camera Permission Denied`**:
  - When camera access is blocked (`NotAllowedError`), the lobby must render a prominent, non-blocking diagnostic banner instructing the user how to unblock their camera.
  - The microphone preview must remain fully operational.
  - The "Join Meeting" action must remain enabled, allowing the user to enter as an audio-only participant without camera acquisition errors.
- **`REQ-FAIL-02: Microphone Permission Denied`**:
  - When microphone access is blocked (`NotAllowedError`), the lobby must render an informative warning and disable the audio level meter.
  - The camera preview must remain fully active.
  - The user must be permitted to join as a video-only participant.
- **`REQ-FAIL-03: Both Permissions Denied`**:
  - When both camera and microphone are denied, the lobby must render an inline hardware advisory.
  - The user must be able to click "Join without media" to enter as a muted, camera-off participant capable of viewing remote video, receiving audio, chatting, and reacting.
- **`REQ-FAIL-04: No Hardware Detected`**:
  - If `navigator.mediaDevices.enumerateDevices()` returns zero audioinput or videoinput devices, the UI must render "No hardware detected" badges without throwing unhandled exceptions.
- **`REQ-FAIL-05: Device Disappears Mid-Call`**:
  - If an active camera or microphone is unplugged during a call (`devicechange` event), the application must unpublish the defunct track, transition the local participant state to disabled, and alert the user without dropping the room connection.
- **`REQ-FAIL-06: Device Switch Failure & Rollback`**:
  - If switching to a selected camera or microphone fails (`switchActiveDevice` throws), the UI must display a localized error banner and automatically roll back the active device selection to the previously functioning hardware.

### 2.2 Token Service, Room Lifecycle & Reconnection
- **`REQ-FAIL-07: Token Service API Unavailable`**:
  - If `POST /api/token` returns 500, times out, or fails due to network outage, the pre-join lobby or room view must immediately exit any loading spinner, render a clear diagnostic card ("Unable to reach token service"), and provide a "Retry Connection" action.
- **`REQ-FAIL-08: LiveKit Server Connection Failure`**:
  - If the WebRTC signaling connection to LiveKit Cloud fails (e.g. invalid token, DNS failure, server unreachable), the room view must transition out of `connecting` to an actionable failure state offering "Retry" or "Return Home".
- **`REQ-FAIL-09: Network Disruption & Successful Reconnection`**:
  - When network connectivity is temporarily interrupted during an active call, the UI must display a "Reconnecting..." badge.
  - Upon network recovery, LiveKit's automated ICE restart and reconnection logic must restore media publishing and subscriptions without full page reloads or loss of in-memory chat history.
- **`REQ-FAIL-10: Persistent Network Loss & Actionable Failure`**:
  - If reconnection attempts exceed the LiveKit timeout threshold (e.g. 15 seconds), the connection manager must transition to `disconnected` and present an explicit failure dialog with "Rejoin" and "Exit to Home".
- **`REQ-FAIL-11: Clean Meeting Leave & Hardware Teardown`**:
  - Clicking "Leave Meeting" must synchronously release all hardware tracks (`MediaStreamTrack.stop()`), unmount all media streams, and redirect to the Home view.
- **`REQ-FAIL-12: Consecutive Meeting Creation`**:
  - A user exiting a meeting must be able to immediately create or join a new room without stale tracks, leftover chat history, or residual connection listeners colliding with the new session.

### 2.3 Collaboration & Presentation Failure Modes
- **`REQ-FAIL-13: Screen-Share Permission Denied or Cancelled`**:
  - If the user cancels the OS display picker or denies screen-sharing permission, the application must catch `NotAllowedError`, keep the existing camera/mic tracks intact, and maintain normal meeting controls.
- **`REQ-FAIL-14: Screen Share Terminated via Native Browser UI`**:
  - If the user stops screen sharing via the native browser "Stop sharing" bar, the `track.onended` listener must immediately reset the local presentation state and unpublish the track from LiveKit.
- **`REQ-FAIL-15: Chat Delivery Failure & Retry`**:
  - If sending a chat message times out or fails, the message must render with a `Failed to deliver` indicator and a `<RotateCcw /> Retry` button. Retrying must strictly preserve the original message UUID.
- **`REQ-FAIL-16: Remote Participant Disconnection`**:
  - When a remote participant leaves, disconnects, or experiences network failure, their video tile must be unmounted and the stage grid dynamically reorganized without lingering blank placeholders.

### 2.4 Error Boundaries & State Recovery
- **`REQ-ERR-01: Application-Level Error Boundary`**:
  - Catches unexpected React rendering exceptions across the root application shell.
  - Immediately releases any active hardware media tracks to avoid leaving camera privacy LEDs on.
  - Displays a clean error recovery UI with "Reload Room" and "Return Home".
- **`REQ-ERR-02: Scoped Stage Error Boundary`**:
  - Wraps the stage area (`VideoGrid` and `ScreenShareStage`). If an uncaught rendering error occurs inside a participant tile, the control bar and chat drawer remain interactive.
  - Renders an inline stage recovery card with "Reset Stage" while preserving the active meeting session and room ID.
- **`REQ-ERR-03: Safe Error Logging`**:
  - Error boundary logging must sanitize output to prevent leaking JWT tokens, user names, or LiveKit secrets to the console or telemetry.

### 2.5 Accessibility (WCAG 2.1 AA Compliance)
- **`REQ-A11Y-01: Full Keyboard Primary Journey`**:
  - The complete user journey (Home -> Lobby -> Room -> Controls -> Chat -> Reactions -> Leave) must be executable entirely using `Tab`, `Shift+Tab`, `Enter`, and `Space`.
- **`REQ-A11Y-02: Modal Focus Trapping & Restoration`**:
  - When `DeviceSettingsModal` or `ScheduleMeetingModal` is open, keyboard focus must be trapped within the modal container.
  - Pressing `Escape` must close the modal and return focus to the triggering button.
- **`REQ-A11Y-03: Accessible Control Names & States`**:
  - Every icon button must have an explicit `aria-label` or `title`.
  - Mute and camera buttons must declare `aria-pressed` or `aria-label` reflecting their current state (e.g. `"Mute microphone (currently unmuted)"`).
- **`REQ-A11Y-04: Screen Reader Live Announcements`**:
  - Incoming chat messages and unread counter increments must trigger polite ARIA live announcements (`role="status"`, `aria-live="polite"`).
  - Toggling mic or camera states must trigger live announcements for assistive technologies.
- **`REQ-A11Y-05: Color Contrast & Focus Indicators`**:
  - All text and interactive controls must meet WCAG AA contrast (minimum 4.5:1 for normal text, 3:1 for large text/icons).
  - Focusable elements must feature visible, high-contrast focus rings (`focus-visible:ring-2`).

### 2.6 Responsive Layout & Viewport Adaptation
- **`REQ-RESP-01: Mobile Viewport (375px width)`**:
  - Video grid stacks into 1 column with vertical scrolling.
  - Control bar adapts to a horizontally scrollable container with touch-friendly tap targets (minimum 44×44px).
  - ChatPanel drawer renders at 100vw and 100dvh without horizontal overflow.
- **`REQ-RESP-02: Tablet Viewport (768px width)`**:
  - Video grid renders 2 columns with adaptive tile aspect ratios.
- **`REQ-RESP-03: Desktop Viewport (1280px+ width)`**:
  - Multi-column auto-fitting grid (1–16 participants) adapting dynamically when the chat drawer opens.

### 2.7 Production Bundle Optimization & Budgeting
- **`REQ-PERF-01: Elimination of Bundle Size Warnings`**:
  - The production build must produce zero chunks exceeding 500 kB uncompressed, fully satisfying Vite's default threshold without changing the configuration warning limit.
- **`REQ-PERF-02: Code Splitting of Modals`**:
  - Non-critical modals (`DeviceSettingsModal`, `ScheduleMeetingModal`) must be loaded via `React.lazy()` so their code is deferred until opened.
- **`REQ-PERF-03: Vendor Chunk Partitioning`**:
  - Group heavy dependencies into deterministic vendor chunks:
    - `vendor-livekit`: `@livekit/components-react`, `livekit-client`
    - `vendor-react`: `react`, `react-dom`
    - `vendor-ui`: `lucide-react`, `framer-motion`
