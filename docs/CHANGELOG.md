# OMEN — Changelog

All notable changes, architectural decisions, and development milestones are documented here.

## [Unreleased]

### Added - 2026-11-21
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
