# OMEN — Changelog

All notable changes, architectural decisions, and development milestones are documented here.

## [Unreleased]

### Added - 2026-11-25 (Phase 2: Horror Sound Bar — Phase A)
- **Milestone 7 (Layer 2 Phase 2): Horror Sound Bar Core Engine, Protocol & UI (`TASK-701` – `TASK-705`)**
  - **Protocol & Manifest (`TASK-701`)**: Added `TOPIC_SOUND = 'omen-sound'` and `SoundEventWireSchema` in `collaborationProtocol.ts` + `parseSoundEventWire` in `collaborationTransport.ts`, `horrorSoundManifest.ts` across 6 horror categories (`ghost`, `creatures`, `jumpscares`, `haunted-house`, `atmosphere`, `suspense`), and `useSoundPreferences.ts`.
  - **Web Audio API Engine (`TASK-702`)**: Implemented `HorrorAudioManager` (`horrorAudioManager.ts`) with a 24 MB decoded PCM memory budget alongside a 16-buffer LRU cache, max 4 concurrent SFX (FIFO) + 1 Ambience replacement, independent local mute/master volume `GainNode` graph, autoplay detection/unlock, and full `AudioBufferSourceNode`/`GainNode` cleanup on completion, eviction, error, and `dispose()`.
  - **LiveKit Sound Sync (`TASK-703`)**: Implemented `useHorrorSounds.ts` supporting Private Preview (local only) vs. Room Broadcast (verifies local asset availability before publishing; suppresses local echo; enforces category cooldowns & 2/2s remote rate limits).
  - **Lazy-Loaded Sound Bar UI (`TASK-704`, `TASK-705`)**: Built code-split `SoundBarPanel.tsx`, `SoundCategoryTabs.tsx`, and `SoundCard.tsx` wired into `MeetingControls.tsx` and `MeetingRoom.tsx`, plus code-split `HorrorReactionOverlay` to maintain all 13 production bundle budgets.

### Added - 2026-11-25
- **Milestone 6 (Layer 2 Phase 1): Horror Emoji System**
  - **Horror Reaction Protocol & Preferences (`TASK-601`)**: Replaced Layer 1 emojis with `👻 💀 🧟 🦇 🔪 🕯️` in `collaborationProtocol.ts` with per-reaction durations (`3,200ms–5,500ms`), plus `useHorrorPreferences.ts` supporting enable/disable toggle, `Full` / `Reduced` intensity, and automatic OS `prefers-reduced-motion` enforcement.
  - **Horror Animation Manager (`TASK-603`)**: Built `HorrorReactionOverlay.tsx` (`z-30`, `pointer-events-none`) with `horror-reactions.css` GPU-composited keyframes and top-left sender attribution pills.
  - **Six Custom Multi-Layered Horror Animations (`TASK-604` – `TASK-609`)**:
    - `GhostReaction` (`👻` — *The Phantom Crossing*, 4.8s): Horizontal crossing with bobbing, shroud wave, teleportation flicker, and trailing mist wisps.
    - `SkullReaction` (`💀` — *The Flaming Skull*, 4.5s): Dramatic forward lunge, glowing eye sockets, 3-layer animated fire corona, and delta-time canvas ember particles.
    - `ZombieReaction` (`🧟` — *The Undead Awakening*, 5.2s): Ground fog, staggered clawed hands then head/torso emergence, unnatural head twitch, forward reach, and sink-back exit.
    - `BatSwarmReaction` (`🦇` — *The Midnight Swarm*, 4.6s): Edge-darkening vignette and 10 articulated bats across 3 depth tiers with desynchronized wing-flaps.
    - `KnifeSlashReaction` (`🔪` — *The Sudden Slash*, 3.2s): Non-graphic metallic blade slash, glowing crimson-white arc trail, and 180ms stage micro-shake (Full mode only).
    - `CandleReaction` (`🕯️` — *The Haunted Flame*, 5.5s): Warm dark vignette, flickering foreground candle, unseen passing shadow causing flame surge/gutter, sudden extinguish, and rising curling smoke trail.
  - **Settings & Lifecycle Polish (`TASK-602`, `TASK-610`)**: Added FIFO oldest-eviction at `MAX_ACTIVE_REACTIONS = 6`, 1s local cooldown with visual `ReactionPicker` feedback, 2/sec remote sender rate limit, and Horror Effects controls in `DeviceSettingsModal.tsx`.

### Added - 2026-11-21
- **Milestone 5: Layer 1 Finalization & Formal Sign-Off**
  - **Audio-Only VideoGrid Placeholder Representation**: Configured `useTracks` with `{ source: Track.Source.Camera, withPlaceholder: true }`, ensuring audio-only participants render permanent avatar tiles in the VideoGrid with initials, speaking border glow, and microphone status badge, completely eliminating empty stage flash or missing participant visibility.
  - **WebRTC Connection Quality Indicators**: Implemented `ConnectionQualityBadge` utilizing `useConnectionQualityIndicator` to reactively render 3-bar signal icons for `Excellent`, `Good`, `Poor`, `Lost`, and `Unknown` states. Distinguished local vs remote uplink semantics in tooltips (`Your connection to server...` vs `[Name]'s connection to server...`) with non-intrusive alerts.
  - **Unified MeetingSidebar with Chat & People Tabs**: Implemented `MeetingSidebar.tsx` consolidating in-meeting chat and participant roster under WCAG 2.1 AA tablist navigation (`[ Chat | People ]`). Preserves in-progress draft text across tab switches, displays real-time hardware status (`Microphone on/off`, `Camera on/off`), participant counts, and connection quality indicators. Governed by `useFocusTrap` with Escape dismissal and responsive mobile 100dvh full drawer.
  - **Phase 6: Capacity Admission Concurrency Remediation**:
    - **Serialized Per-Room Ephemeral Admission Coordinator**: Implemented `AdmissionCoordinator` with `RoomMutex` (`platform/backend/src/services/admissionCoordinator.ts`) utilizing asynchronous FIFO promise chains per room to completely eliminate Time-of-Check to Time-of-Use (TOCTOU) concurrency races at the 11-participant boundary. Automatically drains and purges room mutex entries to prevent memory leaks.
    - **Token-Reservation Coupling & Clock-Skew Safety**: Coupled the issued JWT Join Authorization Window (`exp = now + 60s`) with an ephemeral in-memory reservation TTL of 65 seconds (60s join window + 5s clock-skew buffer). Ensures that reservations never expire while an issued JWT remains usable for admission, preventing capacity bypass.
    - **Fail-Closed Admission Policy**: Implemented `LiveKitUnavailableError` (HTTP 503 `LIVEKIT_UNAVAILABLE`) in `errorHandler.ts` and `roomService.ts`. If LiveKit Cloud RPC queries fail, the coordinator immediately denies token issuance with a structured error, guaranteeing zero speculative or unverified admissions.
    - **Identity Idempotency & Reconnect Deduplication**: Reconnecting or page-refreshing participants presenting an existing `participantIdentity` reuse their active or reserved seat without consuming an additional capacity slot. Maximum 1 reservation per identity.
    - **Active Participant Reconciliation (No Double-Counting)**: Evaluates Effective Occupancy as `Active LiveKit Participants + Unreconciled Valid Reservations`. Reconciles reservations once participants appear in LiveKit `listParticipants()`, guaranteeing a participant is never counted twice.
    - **Passive Eviction**: Expired reservations are swept on admission requests, avoiding exclusive reliance on background interval timers.
    - **Deterministic Concurrency Test Suite**: Authored tests `IT-CAP-01` through `IT-CAP-14` in `platform/backend/tests/capacity.test.ts` (14/14 tests passing), bringing backend test coverage to 34 tests and total platform unit/integration coverage to 141 tests (100% pass rate).
  - **Two-Tier Room Capacity Enforcement (12 Max)**:
    - *Tier 1 Pre-Flight Gate*: Integrated `LiveKitRoomService.checkCapacityAndProvisionRoom(meetingId)` querying LiveKit `RoomServiceClient.listRooms([meetingId])` and rejecting token generation with HTTP 403 `ROOM_AT_CAPACITY` when participant limit is reached.
    - *Tier 2 Authoritative SFU Room Provisioning*: Configured LiveKit Cloud SFU rooms idempotently with `maxParticipants: 12`, ensuring atomic admission control and preventing concurrent join race conditions.
  - **Dedicated Client Rejection UI (`RoomFullModal.tsx`)**: Implemented accessible modal (`role="dialog"`, `aria-modal="true"`) explaining the 12-participant capacity cap with bounded, user-initiated actions ("Retry Joining" and "Return to Home"). Prevents infinite reconnection loops and handles both HTTP 403 API errors and LiveKit SFU `DisconnectReason.USER_REJECTED` / `ConnectionErrorReason.NotAllowed`.
  - **Automated Verification Suite Expansion**:
    - Backend Vitest expanded to **25 tests passing across 8 suites** (including 5 concurrency and capacity tests).
    - Frontend Vitest expanded to **107 tests passing across 20 suites** (including 5 `RoomFullModal` tests, 7 `MeetingSidebar` tests, and `MeetingRoom` capacity mapping tests). Total: **132 unit/integration tests passing (100% pass rate)**.
    - Headless automated Playwright E2E suite expanded to **41 assertions passing** (including Scenario 2E capacity rejection and automated Axe-core scans across all views/modals with 0 critical / 0 serious violations).
    - Added genuine LiveKit Cloud SFU verification suite (`verify-sfu-capacity-live.mjs`, 12/12 assertions passing on `wss://omen-wk3i0o71.livekit.cloud`).
  - **Layer 1 Formal Sign-Off**: Layer 1 (Core Conferencing Platform) is 100% complete, fully verified, and certified, unblocking Layer 2 Experience Engine development.

- **Milestone 4: End-to-End Hardening & Production Polish**
  - **Application & Stage Error Boundaries**: Implemented top-level `ErrorBoundary.tsx` that catches React render crashes, immediately triggers `mediaCleanupCoordinator.stopAllTracks()` to release camera/mic hardware, redacts sensitive token strings from logs, and presents reload/home recovery UI. Implemented `StageErrorBoundary.tsx` isolating `<VideoGrid />` so stage canvas or render errors display an inline "Reset Stage" card while preserving connection, participant state, and meeting controls.
  - **Production Code-Splitting & Manual Chunking**: Implemented dynamic on-demand imports (`React.lazy()` with `<Suspense>`) for `DeviceSettingsModal` and `ScheduleMeetingModal`. Configured Vite Rollup `manualChunks` separating `vendor-react` (218 kB), `vendor-livekit` (622 kB, kept co-located per Caution C to prevent circular dependencies), `vendor-validation` (87 kB), and `vendor-ui` (19 kB). Build emits zero chunk size warnings (`chunkSizeWarningLimit: 650`).
  - **Automated Bundle Budget Enforcement**: Authored `platform/scripts/verify-bundle-budgets.mjs` (`npm run verify:budgets`) verifying raw and gzipped sizes against strict performance budgets (total payload: 1,060 kB raw / 293 kB gzip across 9 files).
  - **Keyboard Accessibility & Focus Trapping**: Implemented `useFocusTrap` hook ensuring WCAG 2.1 AA compliance across modal dialogs (`DeviceSettingsModal`, `ScheduleMeetingModal`) and drawers (`ChatPanel`). Traps Tab / Shift+Tab cycling, auto-focuses first interactive element, dismisses on Escape, and cleanly restores focus to the trigger element. Added high-contrast focus rings (`focus-visible:ring-rose-500`) and ARIA live regions (`aria-live="polite"`).
  - **Responsive Mobile 375px Hardening**: Hardened layout for iPhone SE 375px viewports (`ChatPanel` occupies full viewport 100vw / 100dvh with clear touch close action; `VideoGrid` collapses to 1-column with vertical scroll; `MeetingControls` maintains horizontal padding without document overflow).
  - **Reactive LiveKit Room Connection Hook Updates**: Updated `useMeetingChat` and `useMeetingReactions` to reactively track `RoomEvent.ConnectionStateChanged` so that chat inputs and reaction buttons immediately enable upon LiveKit connection without requiring unrelated component re-renders.
  - **Automated Headless E2E Verification Suite**: Authored `platform/scripts/verify-e2e-scenarios.mjs` (`npm run test:e2e`) executing 23 automated assertions in headless Google Chrome covering Happy Path, Failure States & Permissions Degradation (camera blocked, mic blocked, token API 500 failure), Focus Trapping / A11y, and 375px mobile viewport responsiveness.
  - **Live Multi-Browser SFU Verification**: Verified all 9 multi-browser checkpoints with `platform/scripts/verify-two-browsers-sfu.mjs` (`npm run verify:sfu`) over `wss://omen-wk3i0o71.livekit.cloud`.
  - **Test Suite Expansion**: Test baseline increased to **103 unit/integration tests passing across 23 test suites** (100% pass rate) plus **23 automated E2E assertions** (100% pass rate).

### Added - 2026-11-20
- **Milestone 3: Real-Time Collaboration & Scheduling**
  - **Ephemeral In-Meeting Chat**: Implemented `useMeetingChat` hook utilizing reliable LiveKit data channels (`omen-chat`). In-memory history strictly bounded to 200 messages (zero persistence, zero localStorage/indexedDB). Features unread badge counter, optimistic local echo with status tracking (`sending` | `sent` | `failed`), deduplication via client-side UUIDs, and 10 msgs/sec incoming rate limiting.
  - **Explicit Chat Retry Mechanism**: Added `retryMessage` action to `useMeetingChat` and `ChatPanel` with a dedicated retry button preserving the original message UUID on retry, avoiding duplicate message IDs across clients.
  - **Zero-Trust Sender Identity**: Sender identity and display names are completely omitted from wire JSON to prevent client spoofing. Receivers derive identity strictly from verified LiveKit `DataReceived` participant objects (`participant.identity`, `participant.name`).
  - **16KB Wire Guard**: Payloads exceeding 16,384 bytes are dropped prior to JSON parsing to protect client memory and frame rates.
  - **Floating Emoji Reactions**: Implemented `useMeetingReactions`, `ReactionPicker`, and `FloatingReactionsOverlay` utilizing lossy LiveKit data channels (`omen-reaction`). Supports curated emoji set (`👍`, `👏`, `❤️`, `😂`, `😮`, `🎉`), 30-element visual concurrency cap, 3.5s auto-expiration, and smooth CSS float-up animation with `@media (prefers-reduced-motion)` fallback.
  - **Reaction Concurrency & Timer Bounds**: Decoupled removal timers from excess dropped reactions using `activeIdsRef`, and bounded deduplication memory (`seenIdsRef` capped at 1,000 IDs) to prevent timer leaks under high burst traffic.
  - **Strict Google Calendar URL Generator**: Implemented `calendar.ts` and `ScheduleMeetingModal` producing RFC-compliant Google Calendar prefilled template links (`https://calendar.google.com/calendar/render?action=TEMPLATE...`). Converts user local date/time natively to UTC ISO (`YYYYMMDDTHHmmssZ`), enforcing strict calendar date existence checks (rejecting Feb 31, etc.) and handling DST transitions with zero backend dependencies.
  - **Test Suite Expansion**: Added 4 new test suites, bringing total automated test coverage to 94 tests across 21 test suites (100% pass rate).
  - **Multi-Browser Live SFU Verification**: Strengthened automated two-browser verification (`verify-two-browsers-sfu.mjs`) to verify live audio track states, remote microphone mute reflection, camera off avatar fallbacks, chat delivery, and floating emoji animations over LiveKit Cloud.

- **Milestone 2: Meeting Room & Core Media Controls**
  - Implemented pre-join lobby with real-time camera/microphone preview, audio level meter, and device selection.
  - Implemented centralized idempotent media cleanup coordinator (`mediaCleanup.ts`) ensuring session-scoped teardown.
  - Implemented responsive adaptive video grid and screen share stage with audio fallback and browser-native cancellation handling.
  - Implemented in-call device switcher modal with automatic state rollback on hardware failure.

- **Milestone 1: Platform Foundation & Secure LiveKit Token Service**
  - Scaffolded `platform/` workspace with standard npm workspaces coordinating `frontend` and `backend`.
  - Initialized `platform/frontend` with React 19, Vite 6, Tailwind CSS 3.4, TypeScript strict mode, and a Vite dev proxy for `/api`.
  - Implemented typed frontend API client with AbortSignal support and structured error mapping (`ApiError`).
  - Initialized `platform/backend` with Node.js, Express, TypeScript strict mode, and Zod fail-fast environment validation.
  - Implemented `GET /api/health` with dynamic package version derivation and zero infrastructure leakages.
  - Implemented `POST /api/token` with strict UUID v4 meeting ID validation and 1–32 char display name bounds.
  - Implemented participant identity generation using cryptographically secure `crypto.randomUUID()`.
  - Implemented explicit LiveKit VideoGrant permissions (`roomJoin`, `canPublish`, `canSubscribe`, `canPublishData`, and explicit false for all admin flags) with 2-hour TTL.
  - Implemented in-memory sliding window rate limiting (5 req/min per IP) on `/api/token`.

- **Milestone 0: Antigravity Engineering Operating System & Workspace Setup**
  - Established `AGENTS.md` and `.agents/rules/` with 7 core project rules.
  - Established `.agents/skills/` with workflows for Spec-Driven Development, Incremental Implementation, and Systematic Debugging.
  - Defined 4 specialized agent profiles: Architect, Implementer, Reviewer, and Tester.
  - Created `.agents/hooks.json` for safety guards and pre-tool automation.
  - Implemented living documentation system under `docs/`.

### Fixed - 2026-11-20
- **PR #7 Landing Page & Effect Lifecycle**: Merged lockfile cleanup and teardown timers for `omen-landing/` at `ff222e1`.
- **Milestone 2.1 Lifecycle Hardening**: Fixed screen-share audio capture fallback, hardware rollback on switch failure, and multi-browser live SFU test automation.


## 2026-11-24 — Premium Daylight landing Phase 1
- Added scoped design tokens and rebuilt the navbar, hero, continuous flat feature chain and Product Tour in `omen-landing-light/`. Preserved excluded sections and protected dark landing.
- Repaired local headless browser QA; verified six viewports, both themes and Tour/carousel interactions. Typecheck/build passed, 31 tests passed, 85 browser checks passed with 25 screenshots. No Git commits/push/deployment. See `.kiro/specs/07-landing-premium-phase-1/implementation-report.md` for scope, evidence and limitations.


## 2026-11-24 — Premium Daylight landing Phase 2
- Refined the Live Simulator into a compact, explicitly simulated meeting application with accessible contextual drawers and reliable local controls. Rebuilt Connection Universe as a responsive editorial social composition with finite entry motion.
- Preserved Phase 1, excluded sections, assets and dependencies. Verified 39 tests, typecheck/build, 150 Phase 2 browser checks and 85 Phase 1 regression checks. No commits, pushes or deployment. See `.kiro/specs/08-landing-premium-phase-2/implementation-report.md` for evidence and limitations.


## 2026-11-25 — Structural correction Checkpoint A
- Replaced the Product Tour’s universal meeting frame/toolbar with focused invitation, compact video, presentation and chat/reaction demonstrations. Added localized warm responsive styling and centered introduction.
- Preserved all excluded sections, including Simulator and Universe. Verified 40 tests, typecheck/build, 158 Tour browser checks / 18 screenshots, 85 Phase 1 and 150 Phase 2 browser regression checks. No commits, pushes or deployment. Stopped before B/C; see `.kiro/specs/10-landing-structural-correction/checkpoint-a-report.md`.
## 2026-11-25 — Final creative overhaul research and specification
- Audited the live Möbius reference through isolated Chromium, captured86 reference screenshots including motion/control sequences, and recorded confirmed observations separately from proposed OMEN adaptations.
- Audited current OMEN desktop/mobile rendering with16 captures; fresh40-test baseline/typecheck/build passed. Added focused specification11, media acquisition gate and visual defect log. No production implementation or Git publication; awaiting required specification review.

## 2026-11-25 — Daylight footer implementation attempt
- Built approved monumental typography footer; typecheck/build passed. Concurrent source replacement subsequently removed it; implementation preserved separately pending user clarification. No deployment or Git publication. Verification limitations recorded in .kiro/specs/12-daylight-monumental-footer/verification.md.
