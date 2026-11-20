# Milestone 5 Requirements Specification: Layer 1 Finalization & Production Gate

## 1. Executive Summary

Milestone 5 represents the finalization of the OMEN Layer 1 Core Conferencing Platform. Milestones 0 through 4 delivered the platform foundation, secure LiveKit token service, core media room, real-time collaboration (chat, reactions, calendar), error boundaries, code-splitting performance budgets, and automated failure-state verification.

Milestone 5 addresses the remaining architectural omissions and edge-case behaviors required to declare Layer 1 100% complete and production-ready:
1. Complete grid visibility for audio-only participants via LiveKit track placeholders.
2. A unified MeetingSidebar integrating Chat and People into a single, accessible panel.
3. WebRTC connection quality indicators with precise, SDK-accurate local and remote semantics.
4. Serialized per-room ephemeral admission coordination (12 participants maximum) with strict token-reservation coupling and fail-closed safety.
5. User-friendly client-side capacity rejection handling (`RoomFullModal`).
6. Comprehensive Layer 1 verification, living documentation synchronization, and formal sign-off gate before unlocking Layer 2.

---

## 2. Core Functional Requirements

### 2.1 Media Grid & Participant Visibility
- **`M5-FR-001: Audio-Only Participant Grid Representation`**:
  - The video grid (`VideoGrid.tsx`) must render a tile for every participant present in the room, regardless of whether their camera track is published, active, or muted.
  - When a participant joins with camera disabled (`initialCamera: false`) or turns off their camera mid-call, their tile must display an initials avatar fallback, participant name tag, microphone mute badge, active speaker indicator border glow, and connection quality indicator.
  - The grid must never display the empty stage fallback (*"Waiting for video stream or participants..."*) when audio-only participants are connected in the room.

### 2.2 Unified Meeting Sidebar (Chat & People)
- **`M5-FR-002: Unified Sidebar Container`**:
  - The application must replace the standalone `ChatPanel` with a unified `MeetingSidebar` containing segmented tab navigation: `Chat` and `People (N)`.
  - The sidebar must be accessible via two distinct entry points in `MeetingControls`:
    - Clicking the **Chat** button opens the sidebar with the `Chat` tab selected.
    - Clicking the **Participant Count** button (`Users` icon) opens the sidebar with the `People` tab selected.
    - Clicking either control while the sidebar is open to that tab toggles the sidebar closed.
- **`M5-FR-003: Participant Roster View`**:
  - The `People` tab must display the real-time list of all room participants.
  - Each participant entry must display:
    - Initials avatar.
    - Display name with a `(You)` badge for the local participant.
    - Descriptive hardware status line (e.g. `Microphone on · Camera on`, `Microphone off · Camera off`).
    - WebRTC connection quality indicator icon with descriptive status.
  - The roster must reactively update upon participant join, participant leave, and track mute/unmute events without requiring component unmounts.
- **`M5-FR-004: Chat Continuity & Unread Badge`**:
  - Switching between `Chat` and `People` tabs must preserve the in-progress message draft in the chat input.
  - When the sidebar is closed or the `People` tab is active, incoming chat messages must increment an unread counter rendered both on the in-sidebar `Chat (N)` tab label and on the footer `MeetingControls` Chat button.

### 2.3 WebRTC Connection Quality Monitoring
- **`M5-FR-005: Accurate SDK Connection Quality Semantics`**:
  - Connection quality monitoring must use LiveKit's exact `ConnectionQuality` enum values (`Excellent`, `Good`, `Poor`, `Lost`, `Unknown`) without fabricating unsupported numeric packet loss or latency metrics.
  - **Local Participant Quality:** Measures the local client's upstream connection to the LiveKit Cloud SFU.
  - **Remote Participant Quality:** Represents that participant's upstream connection to the LiveKit Cloud SFU as measured by the SFU and distributed via signaling.
  - **Tooltip Clarity:** Tooltips must explicitly disambiguate server uplink from direct peer connections (e.g. `"Your connection to server: Excellent"`, `"[Name]'s connection to server: Good"`).
  - **Unknown State:** During the initial 2-second connection warmup period, `ConnectionQuality.Unknown` must be rendered in a neutral muted state without triggering false warning alerts.
- **`M5-FR-006: Local Network Degradation Alert`**:
  - If the local participant's connection quality transitions to `Poor` or `Lost` for longer than 5 seconds, the application must display a non-blocking toast warning:
    > *"Your network connection is unstable. Video quality has been adjusted automatically."*

### 2.4 Strict Room Capacity Enforcement (12 Participants Max)
- **`M5-FR-007: Serialized Per-Room Ephemeral Admission Coordinator`**:
  - The backend token issuance pipeline must serialize admission evaluation on a strict per-room FIFO queue to eliminate Time-of-Check to Time-of-Use (TOCTOU) concurrency races.
  - **Join Authorization Window & Token Coupling:** Issued JWT access tokens must carry an admission join window of exactly 60 seconds (`exp = now + 60s`). Once connected, ongoing signaling maintains the session.
  - **Reservation TTL & Clock-Skew Safety:** Ephemeral reservations must be held for 65 seconds (60s join window + 5s clock-skew buffer) ensuring reservation expiry never precedes the JWT's cryptographic validity window.
  - **Occupancy Formula:**
    $$\text{Effective Occupancy} = \text{Active LiveKit Participants} + \text{Unreconciled Valid Reservations}$$
  - **Capacity Limit:** If Effective Occupancy $\ge 12$, token issuance is rejected with HTTP `403 Forbidden` and error code `ROOM_AT_CAPACITY`.
  - **Fail-Closed Admission:** If the LiveKit Cloud state cannot be verified (RPC network error, timeout, or 500 status), token issuance must immediately fail closed with HTTP `503 Service Unavailable` (`LIVEKIT_UNAVAILABLE`) and error message `"Unable to verify room admission state. Please try again."`. Zero tokens may be issued under indeterminate state.
  - **Identity Idempotency:** Duplicate requests presenting the same participant identity (reconnect or page refresh) must refresh the existing reservation or active slot without consuming an additional capacity slot. Maximum 1 reservation per identity.
  - **Passive Eviction:** Expired reservations must be actively evaluated and purged during each admission check, preventing reliance exclusively on periodic background timers.
- **`M5-FR-008: LiveKit Room Provisioning & SFU Metadata Alignment`**:
  - Rooms must be provisioned idempotently with `createRoom({ name: meetingId, maxParticipants: 12, emptyTimeout: 300, departureTimeout: 20 })`.
  - While LiveKit Cloud SFU stores `maxParticipants: 12` as metadata, the backend admission coordinator serves as the authoritative, deterministic gatekeeper for participant admission.
- **`M5-FR-009: Client-Side Capacity Rejection Handling`**:
  - When a user is rejected due to room capacity (HTTP 403 `ROOM_AT_CAPACITY` or connection `JOIN_FAILURE` / `NotAllowed`), `MeetingRoom.tsx` must catch the error and render a dedicated `RoomFullModal`.
  - The modal must provide an explicit explanation (*"Meeting room is at full capacity (12 participants max)"*) and offer "Return to Home" and "Retry Joining" actions, preventing infinite reconnect loops.

---

## 3. Non-Functional Requirements

- **`M5-NFR-001: Performance Budget Preservation`**:
  - Production build assets must adhere strictly to established Milestone 4 budgets:
    - `vendor-livekit`: <= 650 kB raw / <= 200 kB gzip.
    - `vendor-react`: <= 250 kB raw / <= 80 kB gzip.
    - Total Initial Home JS: <= 350 kB raw / <= 110 kB gzip.
    - Zero Vite chunk size warnings.
- **`M5-NFR-002: Accessibility (WCAG 2.1 AA)`**:
  - The unified `MeetingSidebar` and `RoomFullModal` must maintain 0 critical and 0 serious violations in `axe-core` audits.
  - Tab navigation must use standard ARIA attributes (`role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`).
  - Focus must be trapped inside modals/sidebars when opened via `useFocusTrap`, and pressing `Escape` must dismiss and return focus to the trigger control.
- **`M5-NFR-003: Multi-Viewport Responsiveness`**:
  - On mobile viewports (375 × 667), the unified sidebar and modal must occupy full viewport width (`100vw`) and height (`100dvh`), avoiding dual-drawer collision.
  - Zero document horizontal overflow across 375px, 768px, and 1280px viewports.
- **`M5-NFR-004: Zero Regression Baseline`**:
  - All existing unit/component/integration tests must continue to pass with 100% pass rate.
  - All existing Playwright automated assertions and live SFU checkpoints must remain operational.
- **`M5-NFR-005: Single-Instance Architectural Boundary & Process Restart Behavior`**:
  - The in-memory admission coordinator guarantees strict 12-participant capacity enforcement within a single Node.js backend process.
  - A backend process restart resets in-memory reservation state. Previously issued JWTs may remain valid for up to 60 seconds; during this 60-second recovery window, admission is evaluated against active LiveKit participants, with an explicit limitation that orphaned in-flight tokens from before restart could theoretically connect.
  - Distributed multi-instance deployments require an external atomic coordinator (e.g. Redis Lua script / Redlock) and are outside the single-instance guest-based scope.
- **`M5-NFR-006: Layer Isolation & Roadmap Governance`**:
  - Zero Layer 2 horror code, soundboard assets, visual glitches, or supernatural mechanics may be introduced.
  - `omen-landing/` remains completely protected and untouched.
