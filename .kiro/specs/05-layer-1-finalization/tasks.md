# Milestone 5 Task Breakdown & Implementation Roadmap

## 1. Implementation Governance: Strict Stage Gates

In accordance with OMEN Engineering Rules, Milestone 5 execution strictly adheres to sequential stage gates:
`SPECIFY → REVIEW → APPROVE → IMPLEMENT → TEST → REVIEW → UPDATE → REPORT`

Implementation tasks (`TASK-503` through `TASK-510`) remain strictly authorized according to phase boundaries approved by the user.

---

## 2. Task Matrix

| Task ID | Stage | Description | Target Files | Dependencies | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`TASK-501`** | **Specification** | Author & synchronize complete Milestone 5 specifications across `.kiro/specs/` and `.kiro/specs/` | `.kiro/specs/05-*`, `.kiro/specs/05-*` | None | [x] Completed |
| **`TASK-502`** | **Approval Gate** | Present refined M5 specification to user and await explicit written authorization | Conversation | `TASK-501` | [x] Completed |
| **`TASK-503`** | **Phase 1** | Implement VideoGrid Audio-Only Placeholder Support (`withPlaceholder: true`) | `platform/frontend/src/components/room/VideoGrid.tsx`, `ParticipantTile.tsx` | `TASK-502` | [x] Completed |
| **`TASK-504`** | **Phase 1** | Implement WebRTC Connection Quality Indicators with local/remote semantics | `platform/frontend/src/components/room/ParticipantTile.tsx`, `MeetingRoom.tsx` | `TASK-502` | [x] Completed |
| **`TASK-505`** | **Phase 2** | Implement Unified `MeetingSidebar.tsx` with Chat & People Tabs | `platform/frontend/src/components/chat/MeetingSidebar.tsx`, `MeetingControls.tsx` | `TASK-503`, `TASK-504` | [x] Completed |
| **`TASK-506`** | **Phase 3 (Remediation)** | Implement Serialized Ephemeral Admission Coordinator (12 Max), 60s Token Coupling & Fail-Closed Safety | `platform/backend/src/services/admissionCoordinator.ts`, `tokenService.ts`, `roomService.ts` | `TASK-505` | [x] Completed |
| **`TASK-507`** | **Verification** | Author Concurrency Test Suite (`IT-CAP-06` through `IT-CAP-14`) & Component Tests | `platform/backend/tests/capacity.test.ts`, `frontend/tests/` | `TASK-506` | [x] Completed |
| **`TASK-508`** | **Verification** | Extend Headless Automated Playwright E2E Suite (Sidebar tabs, Capacity 403, Placeholders) | `platform/scripts/verify-e2e-scenarios.mjs` | `TASK-507` | [x] Completed |
| **`TASK-509`** | **Verification** | Execute Multi-Browser Live SFU Verification & Bundle Budget Audit | `platform/scripts/verify-two-browsers-sfu.mjs`, `verify-bundle-budgets.mjs` | `TASK-508` | [x] Completed |
| **`TASK-510`** | **Documentation** | Synchronize Living Documentation (`PROGRESS.md`, `CHANGELOG.md`) & Layer 1 Sign-Off | `docs/PROGRESS.md`, `docs/CHANGELOG.md`, `docs/PROJECT.md` | `TASK-509` | [x] Completed |

---

## 3. Granular Task Specifications

### `TASK-503`: Audio-Only VideoGrid Placeholder Representation
- **Files in Scope:**
  - `platform/frontend/src/components/room/VideoGrid.tsx`
  - `platform/frontend/src/components/room/ParticipantTile.tsx`
- **Acceptance Criteria:**
  1. `useTracks` configured with `{ source: Track.Source.Camera, withPlaceholder: true }`.
  2. Participants joining without camera render avatar tile with initials, speaker border glow, and microphone mute badge.
  3. Video grid never shows empty stage message (*"Waiting for video stream..."*) if audio-only participants are in the room.
- **Unit Test Requirements:**
  - Vitest test asserting placeholder track references render avatar fallback in `ParticipantTile`.
- **Status:** Completed and verified.

---

### `TASK-504`: WebRTC Connection Quality Indicators
- **Files in Scope:**
  - `platform/frontend/src/components/room/ParticipantTile.tsx`
  - `platform/frontend/src/components/room/MeetingRoom.tsx`
- **Acceptance Criteria:**
  1. Integrates `useConnectionQualityIndicator` listening to `ParticipantEvent.ConnectionQualityChanged`.
  2. Renders 3-bar signal icon with accurate visual states for `Excellent`, `Good`, `Poor`, `Lost`, and `Unknown`.
  3. Explicit tooltips distinguishing server-uplink (`"Your connection to server"`, `"[Name]'s connection to server"`).
  4. Non-intrusive toast alert when local connection remains `Poor` or `Lost` for > 5 seconds.
- **Unit Test Requirements:**
  - Vitest test simulating connection quality events; asserts correct bar icons and tooltips render.
- **Status:** Completed and verified.

---

### `TASK-505`: Unified MeetingSidebar with Chat and People Tabs
- **Files in Scope:**
  - `platform/frontend/src/components/chat/MeetingSidebar.tsx` (replaces `ChatPanel.tsx`)
  - `platform/frontend/src/components/room/MeetingControls.tsx`
  - `platform/frontend/src/components/room/MeetingRoom.tsx`
- **Acceptance Criteria:**
  1. Segmented tab bar: `[ Chat (Unread) | People (Count) ]` with ARIA tab roles (`tablist`, `tab`, `tabpanel`).
  2. Retains draft text in chat input when toggling between Chat and People tabs.
  3. Chat button in footer opens sidebar with Chat tab active.
  4. Participant count button (`Users` icon) in footer opens sidebar with People tab active.
  5. People tab lists all participants with avatar, name, `(You)` badge, hardware status text (`Microphone on/off · Camera on/off`), and connection quality.
  6. Governed by `useFocusTrap` with Escape key dismissal and trigger focus restoration.
  7. Fullscreen on mobile (375px) with zero document horizontal scroll.
- **Unit Test Requirements:**
  - Vitest test for `MeetingSidebar.test.tsx` verifying tab switching, draft persistence, participant roster rendering, and Escape close.
- **Status:** Completed and verified.

---

### `TASK-506`: Serialized Ephemeral Admission Coordinator (12 Max) & Client Rejection UI
- **Files in Scope:**
  - `platform/backend/src/services/admissionCoordinator.ts`
  - `platform/backend/src/services/tokenService.ts`
  - `platform/backend/src/services/roomService.ts`
  - `platform/backend/src/routes/token.ts`
  - `platform/frontend/src/components/room/RoomFullModal.tsx`
- **Acceptance Criteria:**
  1. **Per-Room FIFO Mutex (`RoomMutex`):** Serializes token issuance requests per room, eliminating TOCTOU race conditions. Automatically drains and purges map keys upon completion.
  2. **Token-Reservation Coupling:** Issued JWT access tokens carry a 60-second Join Window (`exp = now + 60s`). Ephemeral reservations hold a matching 65-second TTL (accounting for 5s clock skew buffer) so reservation never expires before token validity.
  3. **Fail-Closed Policy:** LiveKit RPC errors (`listParticipants`) immediately reject token requests with HTTP 503 `LIVEKIT_UNAVAILABLE` and `"Unable to verify room admission state. Please try again."`. Zero speculative tokens issued.
  4. **Identity Idempotency:** Duplicate token requests with identical identity (reconnect or page refresh) reuse existing active or reserved slot without double-counting.
  5. **Participant Reconciliation:** Effective Occupancy = Active LiveKit Participants + Unreconciled Valid Reservations. Once identity appears in LiveKit `listParticipants()`, reservation is reconciled, ensuring zero double counting.
  6. **Passive Eviction:** Expired reservations are swept on admission evaluation, avoiding exclusive reliance on interval timers.
  7. **Client Modal (`RoomFullModal`):** Frontend catches HTTP 403 `ROOM_AT_CAPACITY` and renders accessible modal with "Return Home" and "Retry" options, disabling automatic infinite reconnect loops.
- **Status:** Designed and specified; ready for implementation execution.

---

### `TASK-507`: Unit, Integration & Deterministic Concurrency Test Battery
- **Files in Scope:**
  - `platform/backend/tests/capacity.test.ts`
  - `platform/backend/tests/token.test.ts`
  - `platform/frontend/src/components/room/RoomFullModal.test.tsx`
- **Tests in Scope (`IT-CAP-01` through `IT-CAP-14`):**
  - `IT-CAP-01`: Baseline capacity rejection when 12 participants active (HTTP 403 `ROOM_AT_CAPACITY`).
  - `IT-CAP-02`: Admission allowed when 11 participants active (HTTP 200).
  - `IT-CAP-03`: `createRoom` called with `maxParticipants: 12`.
  - `IT-CAP-04`: RoomFullModal renders accessible dialog upon capacity rejection.
  - `IT-CAP-05`: Reconnect loop prevented on capacity error.
  - `IT-CAP-06`: **11-Participant Boundary Burst Race:** 10 concurrent requests at count 11 -> exactly 1 HTTP 200, exactly 9 HTTP 403 `ROOM_AT_CAPACITY`.
  - `IT-CAP-07`: **Reservation Expiration Reclaim:** Abandoned reservation expires after 65s; slot reclaimed by subsequent caller.
  - `IT-CAP-08`: **Identity Idempotency:** Duplicate request for same identity reissues token without consuming additional slot.
  - `IT-CAP-09`: **Fail-Closed on LiveKit RPC Failure:** Network failure from LiveKit returns HTTP 503 `LIVEKIT_UNAVAILABLE`.
  - `IT-CAP-10`: **Token Signing Failure Rollback:** Lease immediately released if signing throws.
  - `IT-CAP-11`: **Independent Room Concurrency:** Full Room A does not block or serialize requests for Room B.
  - `IT-CAP-12`: **Lock Draining & Memory Cleanup:** Queue map entry deleted after queue drains.
  - `IT-CAP-13`: **Participant Reconciliation:** Participant transition from reservation to LiveKit active list does not double count.
  - `IT-CAP-14`: **Backend Restart Boundary Recovery:** State reconstructed from LiveKit `listParticipants()`; tests restart boundary.
- **Pass/Fail Criteria:** 100% pass rate across all suites.

---

### `TASK-508`: Automated Headless Playwright E2E Suite Expansion
- **File in Scope:** `platform/scripts/verify-e2e-scenarios.mjs`
- **Scenarios in Scope:**
  - Scenario 18: Unified sidebar tab switching (Chat <-> People), participant roster inspection, and unread badge.
  - Scenario 19: Audio-only participant grid rendering with avatar fallback tile.
  - Scenario 20: Room capacity rejection modal and return-home action.
  - Scenario 21: WCAG 2.1 AA `axe-core` scan on `MeetingSidebar` (0 critical / 0 serious violations).
- **Pass/Fail Criteria:** All 41 assertions pass headlessly in Chrome.

---

### `TASK-509`: Multi-Browser Live SFU Verification & Bundle Budgets
- **Commands:**
  - `node platform/scripts/verify-two-browsers-sfu.mjs`
  - `npm run verify:budgets --prefix platform`
- **Acceptance Criteria:**
  1. Live SFU test confirms audio-only participant renders tile on remote browser when camera is muted.
  2. Connection quality indicator updates live between Alice and Bob.
  3. All 10 production assets pass raw and gzip performance budgets.

---

### `TASK-510`: Documentation Synchronization & Formal Layer 1 Sign-Off
- **Files in Scope:**
  - `docs/PROGRESS.md`
  - `docs/CHANGELOG.md`
  - `.kiro/specs/05-layer-1-finalization/sign-off-certificate.md`
- **Deliverables:**
  - Record capacity remediation architecture in progress tracker.
  - Deliver updated **Layer 1 Sign-Off Certificate** accurately distinguishing single-instance guarantees from process-restart boundaries and distributed cluster limitations.
