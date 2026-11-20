# Milestone 4 Test Plan, Traceability Matrix & Verification Protocols

## 1. Requirements-to-Test Traceability Matrix

Every failure mode and functional requirement is explicitly mapped to its test layer, test file, and verification method:

| Requirement ID | Failure Scenario / Feature | Test Type | Target Test File | Specific Assertion / Verification Method |
| :--- | :--- | :--- | :--- | :--- |
| **`REQ-FAIL-01`** | Camera permission denied | Playwright E2E | `e2e/failure-states.spec.ts` | Grants `microphone` only; verifies lobby renders camera warning banner; clicks "Join Meeting" and confirms entry as audio-only participant. |
| **`REQ-FAIL-02`** | Microphone permission denied | Playwright E2E | `e2e/failure-states.spec.ts` | Grants `camera` only; verifies lobby renders mic warning; clicks "Join Meeting" and confirms entry as video-only participant. |
| **`REQ-FAIL-03`** | Both permissions denied | Playwright E2E | `e2e/failure-states.spec.ts` | Denies all media permissions; asserts "Join without media" button is visible and clickable; participant joins room with both tracks off. |
| **`REQ-FAIL-04`** | No hardware detected | Vitest Unit | `hooks/useLocalPreview.test.ts` | Stubs `enumerateDevices` to return `[]`; asserts device selection dropdowns render fallback badges with zero exceptions. |
| **`REQ-FAIL-05`** | Device disappears mid-call | Vitest Unit | `components/room/DeviceSettingsModal.test.tsx` | Emits `devicechange` removing active device; asserts track unpublishes cleanly without crashing room session. |
| **`REQ-FAIL-06`** | Device switch fails & rollback | Vitest Unit | `components/room/DeviceSettingsModal.test.tsx` | Simulates `switchActiveDevice` rejection; asserts active device reverts to previous camera/mic ID (`UT-SET-01`, `UT-PRV-03`). |
| **`REQ-FAIL-07`** | Token service unavailable | Playwright E2E | `e2e/failure-states.spec.ts` | Routes `POST /api/token` to abort/500; verifies lobby renders error card ("Unable to reach token service") and stops loading spinner. |
| **`REQ-FAIL-08`** | LiveKit connection failure | Vitest Component | `components/room/RoomConnectionManager.test.tsx` | Simulates room emitting `ConnectionState.Disconnected` with error; asserts actionable failure card rendered with "Retry" action. |
| **`REQ-FAIL-09`** | Network disruption & reconnect | Playwright E2E | `e2e/failure-states.spec.ts` | Triggers `page.setOffline(true)`; asserts UI displays "Reconnecting..."; triggers `setOffline(false)`; asserts media recovers. |
| **`REQ-FAIL-10`** | Reconnection timeout & fatal dialog | Vitest Component | `components/room/RoomConnectionManager.test.tsx` | Advances fake timers past 15s timeout during reconnecting; asserts fatal recovery dialog with "Rejoin" and "Home" buttons. |
| **`REQ-FAIL-11`** | Meeting leave hardware cleanup | Vitest Unit | `services/mediaCleanup.test.ts` | Asserts `mediaCleanupCoordinator.stopAllTracks()` stops every `MediaStreamTrack` and clears all references. |
| **`REQ-FAIL-12`** | Consecutive meeting creation | Playwright E2E | `e2e/happy-path.spec.ts` | Joins Room A -> Clicks Leave -> Creates Room B on HomeView -> Joins Room B; asserts independent session without stale tracks. |
| **`REQ-FAIL-13`** | Screen-share denied / cancelled | Playwright E2E | `e2e/failure-states.spec.ts` | Rejects `getDisplayMedia` promise with `NotAllowedError`; asserts meeting controls remain active and camera track unaffected. |
| **`REQ-FAIL-14`** | Screen-share native browser cancel | Vitest Unit | `hooks/useScreenShareHandler.test.ts` | Emits `track.onended`; asserts screen-share state resets to disabled and unpublishes (`UT-SCR-02`). |
| **`REQ-FAIL-15`** | Chat delivery failure & retry | Vitest Unit | `hooks/useMeetingChat.test.ts` | Fails `publishData`; asserts status `failed`; calls `retryMessage(id)`; asserts original UUID retained (`UT-CHAT-07`). |
| **`REQ-FAIL-16`** | Participant disconnect & cleanup | Live SFU Script | `scripts/verify-two-browsers-sfu.mjs` | Bob leaves room; asserts Alice's participant count drops to 1 and Bob's video tile unmounts immediately. |
| **`REQ-ERR-01`** | Stage Error Boundary catch & reset | Vitest Component | `components/common/ErrorBoundary.test.tsx` | Throws synthetic error in VideoGrid child; asserts stage boundary catches it; clicks "Reset Stage" and verifies remount. |
| **`REQ-A11Y-01`**| Keyboard navigation & focus trap | Playwright E2E | `e2e/accessibility.spec.ts` | Cycles `Tab` through modals; asserts focus cannot leave modal container; presses `Escape` and verifies focus returns to trigger. |
| **`REQ-A11Y-02`**| Automated Axe-core a11y scan | Playwright E2E | `e2e/accessibility.spec.ts` | Runs `AxeBuilder` across Home, Lobby, and Room views; asserts zero critical or serious WCAG violations. |
| **`REQ-PERF-01`**| Bundle budgets enforcement | Node Script | `scripts/verify-bundle-budgets.mjs` | Inspects `dist/assets/`; asserts all chunks < 500 kB raw, Home JS < 350 kB raw / < 110 kB gzip. |

---

## 2. Testing Layer Boundaries: Simulated Media vs. Live SFU

### What Deterministic Playwright CI Tests Prove:
- DOM rendering, state transitions, and responsive layout scaling across all viewports.
- Event routing, keyboard focus trapping, and modal dialog lifecycles.
- Permission-denied error states and diagnostic banner rendering.
- Zero-token client-side validation and optimistic echo logic.
- **Simulated Browser Offline Behavior (`page.setOffline(true)`):** Proves that the UI transitions to the "Reconnecting..." state and attempts backoff recovery under simulated Chrome offline mode. 
- *Crucial Limitation:* It does **not** prove WebRTC ICE renegotiation or SFU media packet flow across actual network interfaces. Reports must never claim real WebRTC recovery based solely on Playwright `setOffline` tests.

### What Live SFU Verification Proves:
- Real WebRTC SDP offer/answer negotiation over WebSocket with `wss://omen-wk3i0o71.livekit.cloud`.
- Actual video and audio packet relay between separate physical/virtual Chrome browser processes.
- Verification that remote `MediaStreamTrack` instances are live, enabled, and streaming.
- Real-time data channel transmission over WebRTC SCTP data channels (`omen-chat`, `omen-reaction`).
- *Crucial Limitation:* Relies on live cloud infrastructure; requires network connectivity and valid LiveKit credentials. Live audio track verification proves track liveliness and element attachment, but does not independently verify audible acoustic quality.

---

## 3. Responsive Viewport Testing Protocol

Automated visual regression and layout tests in Playwright will run against 3 mandatory device viewports:

1. **Mobile (375 × 667, iPhone SE)**:
   - Asserts ChatPanel drawer occupies 100% viewport width and 100dvh.
   - Asserts MeetingControls horizontal bar does not cause document horizontal scrollbar (`scrollWidth <= innerWidth`).
   - Asserts VideoGrid renders single-column tiles.
2. **Tablet (768 × 1024, iPad Mini)**:
   - Asserts VideoGrid renders 2-column tiles.
   - Asserts ChatPanel opens as a side panel (380px) and video grid resizes without overflow.
3. **Desktop (1280 × 720, HD)**:
   - Asserts VideoGrid auto-fits tiles dynamically based on participant count.
   - Asserts controls are centered with accessible spacing.

---

## 4. Accessibility (WCAG 2.1 AA) Verification Protocol

1. **Automated Scanner**:
   - Integrated `@axe-core/playwright`.
   - Tags audited: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`.
   - **Threshold:** Zero critical or serious accessibility violations.
2. **Keyboard Progression Assertions**:
   - Automated script presses `Tab` 15 times on Room view and records focused element selectors.
   - Asserts focus is never lost to document body.
   - Inside open `DeviceSettingsModal`: asserts `Tab` wraps from last focusable button back to the close button.
   - Asserts pressing `Escape` closes the modal and focuses the settings button in the control bar.
3. **ARIA State Assertions**:
   - Asserts microphone button toggles `aria-label="Mute microphone"` / `aria-label="Unmute microphone"`.
   - Asserts camera button toggles `aria-label="Turn off camera"` / `aria-label="Turn on camera"`.
   - Asserts `ChatPanel` message list contains `aria-live="polite"`.
