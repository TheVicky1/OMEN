# Milestone 5 Test Plan, Traceability Matrix & Verification Protocols

## 1. Requirements-to-Test Traceability Matrix

Every functional, non-functional, and failure requirement for Milestone 5 is mapped directly to its verification layer, target test file, and assertion protocol:

| Requirement ID | Feature / Failure Scenario | Test Type | Target Test File | Assertion & Verification Protocol |
| :--- | :--- | :--- | :--- | :--- |
| **`M5-FR-001`** | Audio-only participant grid representation | Vitest Component & Playwright E2E | `components/room/VideoGrid.test.tsx`, `scripts/verify-e2e-scenarios.mjs` | Simulates participant joining with camera off; asserts placeholder track reference generates avatar initials tile with mute badge and speaker glow. |
| **`M5-FR-002`** | Unified sidebar container & control toggles | Vitest Component & Playwright E2E | `components/chat/MeetingSidebar.test.tsx`, `scripts/verify-e2e-scenarios.mjs` | Clicking Chat opens sidebar with Chat tab; clicking People button opens sidebar with People tab; clicking active toggle closes sidebar. |
| **`M5-FR-003`** | Participant roster view & live states | Vitest Component | `components/chat/MeetingSidebar.test.tsx` | Renders participant list; asserts display names, `(You)` badge, hardware status text (`Microphone on · Camera on`), and connection indicators. |
| **`M5-FR-004`** | Chat continuity & unread message badge | Vitest Component | `components/chat/MeetingSidebar.test.tsx` | Enters draft message in Chat; switches to People tab; switches back to Chat; asserts draft text is preserved; asserts unread badge increments on tab. |
| **`M5-FR-005`** | SDK connection quality indicator semantics | Vitest Component & Live SFU | `components/room/ParticipantTile.test.tsx`, `scripts/verify-two-browsers-sfu.mjs` | Emits `ConnectionQuality` enum values; verifies 3 green bars (`Excellent`), 2 yellow bars (`Good`), 1 red bar (`Poor`), gray (`Unknown`); asserts correct tooltip text. |
| **`M5-FR-006`** | Local network degradation alert toast | Vitest Component | `components/room/MeetingRoom.test.tsx` | Emits local `ConnectionQuality.Poor` for 5 seconds; asserts non-intrusive warning toast appears with network guidance. |
| **`M5-FR-007`** | Serialized per-room admission coordinator (12 max) | Vitest Backend Concurrency Suite | `platform/backend/tests/capacity.test.ts` | Executes deterministic concurrency suite `IT-CAP-01` through `IT-CAP-14`, verifying FIFO serialization, fail-closed handling, token coupling, and zero race conditions. |
| **`M5-FR-008`** | LiveKit room provisioning & SFU metadata alignment | Vitest Backend | `platform/backend/tests/token.test.ts` | Asserts `createRoom` is called with `maxParticipants: 12` during session preparation. |
| **`M5-FR-009`** | Client capacity rejection handling & modal | Vitest Component & Playwright E2E | `components/room/MeetingRoom.test.tsx`, `scripts/verify-e2e-scenarios.mjs` | Mocks HTTP 403 or `DisconnectReason.JOIN_FAILURE`; asserts `RoomFullModal` renders with "Return Home" and "Retry" actions; zero infinite reconnects. |
| **`M5-NFR-001`** | Production bundle performance budgets | Node Script | `platform/scripts/verify-bundle-budgets.mjs` | Reads `dist/assets/`; asserts `vendor-livekit` <= 650 kB, `vendor-react` <= 250 kB, Initial Home JS <= 350 kB raw. |
| **`M5-NFR-002`** | Accessibility (WCAG 2.1 AA Axe-core) | Playwright E2E | `platform/scripts/verify-e2e-scenarios.mjs` | Runs `axe-core` across `MeetingSidebar` in both Chat and People tabs; asserts 0 critical and 0 serious violations. |
| **`M5-NFR-003`** | Responsive viewports (375px mobile) | Playwright E2E | `platform/scripts/verify-e2e-scenarios.mjs` | Audits at 375 × 667; asserts sidebar spans 100vw/100dvh; asserts `scrollWidth <= innerWidth` (zero horizontal overflow). |
| **`M5-NFR-004`** | Zero regression baseline | Vitest Battery | `npm test --prefix platform` | Executes all frontend and backend suites; asserts 100% pass rate. |
| **`M5-NFR-005`** | Single-instance boundary & restart recovery | Vitest Backend | `platform/backend/tests/capacity.test.ts` | Asserts restart boundary reconstruction from LiveKit; validates documented 60-second recovery window. |

---

## 2. Deterministic Concurrency Test Matrix (`IT-CAP-01` through `IT-CAP-14`)

All capacity admission tests run in `platform/backend/tests/capacity.test.ts`:

- **`IT-CAP-01: Baseline Capacity Rejection (12 active)`**: When 12 participants are active in LiveKit, `POST /api/token` rejects with HTTP 403 `ROOM_AT_CAPACITY`.
- **`IT-CAP-02: Baseline Capacity Admission (11 active)`**: When 11 participants are active in LiveKit and 0 reservations exist, `POST /api/token` succeeds with HTTP 200.
- **`IT-CAP-03: SFU Room Provisioning Configuration`**: Asserts `createRoom` is called with `maxParticipants: 12`.
- **`IT-CAP-04: RoomFullModal Accessibility & Actions`**: Verifies modal displays accessible explanation and action buttons.
- **`IT-CAP-05: Prevention of Reconnect Storms`**: Verifies client does not attempt automatic reconnection upon receiving 403 `ROOM_AT_CAPACITY`.
- **`IT-CAP-06: 11-Participant Boundary Burst Race (10 Concurrent Requests)`**:
  - Setup: Room has 11 active participants in LiveKit.
  - Action: 10 simultaneous requests fired via `Promise.all()`.
  - Assertion: **Exactly 1 request returns HTTP 200** with token; **exactly 9 requests return HTTP 403 `ROOM_AT_CAPACITY`**.
- **`IT-CAP-07: Reservation Expiration Reclaim (Abandoned Join)`**:
  - Setup: Room has 11 active participants. Request 12 acquires lease but abandons join without connecting.
  - Action: Advance clock by 66 seconds (exceeding 65s reservation TTL). New join request arrives.
  - Assertion: Expired reservation is purged; new request succeeds with HTTP 200.
- **`IT-CAP-08: Identity Idempotency (Same Identity Reconnect/Refresh)`**:
  - Setup: Room has 11 active participants. Identity `alice-uuid` requests token and receives it.
  - Action: Identity `alice-uuid` requests token again before connecting (or during active connection).
  - Assertion: Request succeeds with HTTP 200, reuses lease, and Effective Occupancy remains 12 (not 13).
- **`IT-CAP-09: Fail-Closed on LiveKit RPC Failure`**:
  - Setup: LiveKit `listParticipants()` throws a network error or 500 status.
  - Action: Token request arrives.
  - Assertion: Request is immediately rejected with HTTP 503 `LIVEKIT_UNAVAILABLE` and `"Unable to verify room admission state. Please try again."`. Zero speculative tokens issued.
- **`IT-CAP-10: Token Signing Failure Rollback`**:
  - Setup: Lease acquisition succeeds, but token signing throws an unexpected error.
  - Action: Token generation fails.
  - Assertion: Catch block immediately releases lease; subsequent request for 12th slot succeeds with HTTP 200.
- **`IT-CAP-11: Independent Room Concurrency`**:
  - Setup: Room A is at capacity (12 participants). Room B is empty (0 participants).
  - Action: Concurrent requests dispatched to Room A and Room B.
  - Assertion: Room A request returns HTTP 403; Room B request returns HTTP 200 without delay or interference.
- **`IT-CAP-12: Lock Draining & Memory Cleanup`**:
  - Setup: 5 sequential requests dispatched to Room A.
  - Action: Await completion of all 5 requests.
  - Assertion: Internal mutex map has 0 active entries for Room A (key deleted upon queue drain).
- **`IT-CAP-13: Participant Reconciliation (No Double-Counting)`**:
  - Setup: Identity `bob-uuid` holds an active reservation.
  - Action: `bob-uuid` appears in LiveKit `listParticipants()` active list.
  - Assertion: $\text{Effective Occupancy}$ counts `bob-uuid` once; reservation is reconciled and does not consume a second seat.
- **`IT-CAP-14: Backend Restart Boundary Recovery`**:
  - Setup: Coordinator instance restarted (in-memory reservations reset). Room has 5 active participants in LiveKit.
  - Action: New request arrives.
  - Assertion: Coordinator queries LiveKit, reconstructs active occupancy (5), and admits caller (6th seat). Tests documented recovery window.

---

## 3. Testing Layer Boundaries: Unit vs. Concurrency vs. Live SFU

### What Vitest Unit & Concurrency Tests Prove:
- Precise FIFO serialization of token issuance requests per room.
- Strict 12-participant hard cutoff under high concurrency bursts (`Promise.all`).
- Immediate fail-closed response (HTTP 503) on LiveKit infrastructure failure.
- Clock-skew safe token coupling (60s JWT join window coupled to 65s reservation TTL).
- Deduplication and idempotency for reconnecting participant identities.
- Memory leak prevention and queue cleanup on promise drain.

### What Headless Playwright E2E Tests Prove:
- Complete browser lifecycle flows: Home -> Lobby -> Room -> Controls -> Sidebar -> Leave.
- Segmented tab switching between Chat and People in a live Chromium page.
- Keyboard navigation: Cycling focus with `Tab` and dismissing with `Escape`.
- Simulated HTTP 403 response rendering the `RoomFullModal`.
- Automated WCAG 2.1 AA `axe-core` scan of the unified sidebar and modal.
- Multi-viewport responsive layout verification at 375px, 768px, and 1280px without horizontal scroll.

### What Live SFU Verification Proves:
- Real WebRTC SDP offer/answer negotiation with LiveKit Cloud (`wss://omen-wk3i0o71.livekit.cloud`).
- Two separate Chrome browser processes exchanging live audio, camera tracks, data channel chat, and floating reactions.
- Audio-only placeholder tile rendering on remote browser when Alice disables her camera.
- Active connection quality indicator updates reflecting actual Cloud SFU RTCP metrics.
- Persistence of `maxParticipants: 12` in LiveKit Cloud room metadata.

---

## 4. Verification Commands & Acceptance Checklist

```bash
# 1. Typecheck (Zero Errors)
npm run typecheck --prefix platform

# 2. Complete Unit & Concurrency Test Suites (100% Pass Rate)
npm test --prefix platform

# 3. Production Build & Bundle Budgets
npm run build --prefix platform
npm run verify:budgets --prefix platform

# 4. Automated Headless E2E Scenarios (Scenarios 1 through 21)
npm run test:e2e --prefix platform

# 5. Multi-Browser Live SFU Cloud Verification
npm run verify:sfu --prefix platform
```

### Continuous Verification Checklist:
- [ ] TypeScript compiles cleanly with zero errors (`tsc --noEmit`).
- [ ] All unit and concurrency tests pass without warnings (including `IT-CAP-01` through `IT-CAP-14`).
- [ ] Production build generates zero chunk size warnings (`chunkSizeWarningLimit` remains 500 kB).
- [ ] All 10 bundle budget assets adhere strictly to raw and gzip thresholds.
- [ ] Automated E2E suite passes with 0 critical/serious `axe-core` violations.
- [ ] Live SFU two-browser test confirms bidirectional media and data flow on LiveKit Cloud.
- [ ] Zero Layer 2 horror features, jumpscares, or database dependencies present.
- [ ] `omen-landing/` remains untouched.
