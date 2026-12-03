# OMEN — Project Progress Tracker

## Current Milestone: Milestone 9 — OMEN AI Room Director, Unified Deployment & Final Polish (Complete)
- **Status:** **COMPLETE & VERIFIED (`.kiro/specs/09-omen-ai-agent/`).** Implemented the hybrid `@OMEN` AI Room Director (`localIntentEngine.ts` with `TYPO_MAP`, `FUZZY_VOCAB`, 1,000+ local intents, and `"scare me"` combos + backend `agentPlannerService.ts` `@google/genai` fallback cascade + `jose` JWT auth on `POST /api/agent/plan`), zero-latency UI soundscape (`uiAudio.ts`), unified single-project Vercel deployment (`vercel.json`, `api/index.ts`, `scripts/build-vercel.mjs`), GPU compositing optimizations across `omen-light/` and `omen-landing/`, and updated `README.md` + `.kiro/` specs/steering/hooks.

### Previous Milestone: Milestone 8 — Daylight Landing (`omen-light`) & The Descent Engine (Complete)
- **Status:** **COMPLETE & VERIFIED (`.kiro/specs/08-descent-engine/`).** Implemented `omen-light/` landing experience and the unified three-trigger Descent Engine (`useScrollTrigger.ts` at 100% end, `useTimeTrigger.ts` at 20s, `useInactivityTrigger.ts` at 4s/6s/8s with idle disturbance), multi-layered `DarknessOverlay.tsx` (closing obsidian iris, saturation drain, drifting shadow wisps, cinema grain), and `TakeoverSequence.tsx` (blood-red/deep-maroon aura + `Cinzel` typography). Verified with `tsc --noEmit`, `vite build`, and headless Chrome audits across desktop (`1440×900`) and mobile (`390×844`) with 0 errors and 0 horizontal overflow. **Pending:** `TASK-809` / `TASK-810` (light-to-dark connection + once-per-tab `sessionStorage` persistence).

### Previous Milestone: Milestone 7 (Layer 2 Phase 2) — The Horror Sound Bar (Phase A Complete)
- **Status:** **PHASE A COMPLETE & VERIFIED (TASK-701 – TASK-705).** Implemented `omen-sound` protocol, `horrorSoundManifest.ts` (6 categories), `HorrorAudioManager` (Web Audio API with 24 MB decoded PCM budget + 16-buffer LRU cache, full `AudioBufferSourceNode`/`GainNode` cleanup, autoplay unlock, and 404 handling), `useHorrorSounds.ts` (never broadcasting unavailable assets), and lazy-loaded `SoundBarPanel` UI. All 173 unit/integration tests (139 frontend + 34 backend), 0 TS errors, 13/13 bundle budgets (`316.80 kB` gzip), 41/41 Layer 1 E2E, and 16/16 Phase 1 Horror E2E passed. **Pending:** `TASK-706` (licensed audio asset files) and `TASK-707` (post-asset live SFU audio sign-off).
- **Target:** Interactive Horror Sound Bar with Private Preview, Room Broadcast, independent Master Volume/Mute, and browser autoplay consent.

### Previous Milestone: Milestone 6 (Layer 2 Phase 1) — Horror Emoji System
- **Status:** **COMPLETE & VERIFIED.** Replaced the 6 Layer 1 reactions with custom cinematic horror animations (`👻 💀 🧟 🦇 🔪 🕯️`) synchronized over the `omen-reaction` WebRTC data channel. All 154 unit/integration tests (120 frontend + 34 backend), 41 Layer 1 E2E assertions, 16 Horror E2E & 4× CPU-throttled mobile performance assertions (`82 ms` click-to-DOM-update latency), Axe-core WCAG 2.1 AA audits (0 violations), live two-browser SFU verification across all 6 reactions, and all 11 production bundle budgets (`308.40 kB` gzip) passed with zero Layer 1 regressions.

### Previous Milestone: Milestone 5 — Layer 1 Finalization & Formal Sign-Off
- **Status:** **COMPLETE — LAYER 1 OFFICIALLY CERTIFIED & SIGNED OFF.**

---

## Roadmap & Milestones

### Landing Page UX, Content & Horror Atmosphere Refinements
- [x] Author specifications under `.kiro/specs/06-landing-rethink/`: `requirements.md`, `design.md`, `tasks.md`, `test-plan.md`.
- [x] Enhanced photographic contrast and edge alignment for the hanging "SUMMON OMEN" talisman banner (`HangingSummonProp.tsx`).
- [x] Refreshed DualReality content to directly contrast a believable meeting against the director's invisible orchestration layer (`DualReality.tsx`).
- [x] Scripted supernatural trap sequences with immersive audio/visual/chat cues in Encounters (`Encounters.tsx`).
- [x] Optimized Anomaly Scanner timing: entity confrontation displays at 1.7s and holds for 3s (`Scanner.tsx`).
- [x] Cleaned up hover flicker artifacts in Safety and removed early access tags in FinalCTA (`Safety.tsx`, `FinalCTA.tsx`).
- [x] Positioned OMEN logo at bottom-left in both Hero and Footer sections (`Hero.tsx`, `FinalCTA.tsx`).
- [x] Verified full production build and 29/29 regression tests passing.

### Final creative landing overhaul — specification stage
- [x] Read-only Git/source/prior-phase audit; fresh baseline40 tests, typecheck and production build pass (exit0).
- [x] Live Möbius browser forensics:86 reference screenshots across three isolated Chromium passes; desktop/tablet/mobile, hover, sticky, reverse scroll, menu/media/FAQ evidence. Actual observations and limitations recorded separately from design proposals.
- [x] Fresh OMEN desktop/mobile audit:16 captures; focused visual blueprint, asset gate, defect log and requirements/tasks/test plan in `.kiro/specs/11-mobius-inspired-final-overhaul/`.
- [x] Implemented Daylight Landing Page creative overhaul under `omen-light/` with Archivo Black typography, translucent glass navbar, balanced Features proportions, zero-delay card hover micro-animations, and monumental footer watermark.

### Targeted landing structural correction
- [x] Audited Product Tour/Simulator/Universe source and documented focused three-section specification in `.kiro/specs/10-landing-structural-correction/`.
- [x] Checkpoint A approved and completed: four focused Tour demonstrations; 40 tests, typecheck/build, 158 Tour browser checks / 18 screenshots, 85 Phase 1 and 150 Phase 2 regression checks passed. See `.kiro/specs/10-landing-structural-correction/checkpoint-a-report.md`.
- [ ] B/C await separate approval. Simulator/Universe and other excluded source unchanged. Prior Phase 3 Privacy/FAQ/CTA remains unimplemented. Referenced screenshots unavailable; no comparison claimed. No Git publication/deployment.

### Premium Landing Phase 3
- [x] Inspected current Git/source, Phase 1/2 implementation reports and relevant components/tokens. Baseline typecheck, 39 tests and production build passed (exit 0).
- [x] Drafted focused requirements/design/tasks/test plan in `.kiro/specs/09-landing-premium-phase-3/`.
- [ ] Explicit specification review required by skill; production edits have not begun. CTA handoff needs a real platform URL rather than existing simulated email success.

### Premium Landing Phase 2
- [x] User authorization, source/Git audit, Phase 1 baseline preserved, focused branch and specifications created.
- [x] Baseline typecheck and 31/31 tests pass (exit 0).
- [x] Simulator refinement: 100 browser checks across six widths, six focused tests, full baseline suite and build verified. Portrait intrinsic-sizing defect corrected.
- [x] Universe editorial composition and settled motion complete; final verification: 39 tests, typecheck/build, 150 Phase 2 browser checks / 23 screenshots, 85 Phase 1 regression checks / 25 screenshots. All passed.
- [x] Phase 1/excluded source unchanged against baseline. Report: `.kiro/specs/08-landing-premium-phase-2/implementation-report.md`. No staging, commits, pushes or deployment; stopped before Phase 3.

### Premium Landing Phase 1 — audit and specification
- [x] Inspected untracked `omen-landing-light/`, branch state, remote comparison, component architecture, motion, assets and baseline tests.
- [x] Drafted `.kiro/specs/07-landing-premium-phase-1/` audit, requirements, design, tasks and test plan.
- [x] Baseline build/typecheck and existing tests passed (exit 0; 22 tests).
- [x] Repaired visual QA with fresh headless Chrome and isolated profiles on local Vite port 5175; original supplied screenshots remain unavailable.
- [x] Explicit user approval received; safe `feat/landing-premium-phase-1` branch created without staging, commits or pushes.
- [x] Milestones A–C implemented: scoped foundation/navbar, flat hero chain, synchronized Product Tour.
- [x] Final verification: typecheck/build exit 0; 31/31 tests; 85 browser checks and 25 screenshots across six viewport sizes. No runtime exceptions recorded.
- [x] Report and limits: `.kiro/specs/07-landing-premium-phase-1/implementation-report.md`. No commits, pushes, deployment or Phase 2 changes.

### Landing PR #7 — Lockfile correction
- [x] Reproduced stale Three.js declarations in the lockfile and regenerated it with `npm install`.
- [x] Verified matching manifest dependencies, no installed Three.js packages, clean `npm ci`, `npm ls --all`, `npm run typecheck`, and `npm run build` (exit code 0).

### Milestone 0: Workspace & Engineering Operating System
- [x] Repository boundary inspection and git safety verification
- [x] Antigravity workspace configuration (`AGENTS.md`, `.agents/rules/`, `.agents/skills/`, `.agents/agents/`, `.agents/hooks.json`)
- [x] Living documentation system (`docs/PROJECT.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `PROGRESS.md`, `TESTING.md`, `DEVELOPMENT.md`, `CHANGELOG.md`)
- [x] Spec-driven development template system (`.kiro/specs/`)
- [x] Scaffolding `platform/` boundary directory
- [x] Explicit user sign-off and push to GitHub `main`

### Milestone 1: Platform Foundation & Secure LiveKit Token Service
- [x] Specification: `.kiro/specs/01-platform-foundation/` (Requirements, Design, Tasks, Test Plan authored and audited)
- [x] User Approval Gate
- [x] Setup `platform/` workspace directory structure with React 19 + Vite 6 + Tailwind CSS 3.4
- [x] Setup lightweight token server (Node.js + Express + `livekit-server-sdk` + Zod)
- [x] Implement and verify `POST /api/token` and `GET /api/health` with offline JWT decoding tests
- [x] Milestone review, 100% test pass rate (21/21 tests), and production build verification

### Milestone 2: Meeting Room & Core Media Controls
- [x] Specification: `.kiro/specs/02-meeting-media-controls/` and `.kiro/specs/02-meeting-media-controls/`
- [x] User Approval Gate
- [x] TASK-01: Install LiveKit SDK (`@livekit/components-react`, `livekit-client`, `lucide-react`) with dependency tree validation
- [x] TASK-02: Implement URL routing & UUID v4 validator (`useRoomRouter`, `uuid.ts`) decoupled from LiveKit
- [x] TASK-03: Implement Home View & Meeting Router (`HomeView.tsx`, `MeetingRouter.tsx`)
- [x] TASK-04: Enhance backend token response with `wsUrl` single source of truth
- [x] TASK-05: Implement local preview & audio level meter hook (`useLocalPreview.ts`)
- [x] TASK-06: Implement audio output device support hook (`useAudioOutputSupport.ts`)
- [x] TASK-07: Implement Pre-Join Lobby View with hardware fallback matrix (`LobbyView.tsx`) & sessionStorage clear action
- [x] TASK-08: Implement Centralized Idempotent Media Cleanup Coordinator (`mediaCleanup.ts`) with per-meeting factory, async unpublishing, and emergency synchronous teardown
- [x] TASK-09: Implement Screen Share Handler with recursion guard, native onended recovery, and audio fallback (`useScreenShareHandler.ts`)
- [x] TASK-10: Implement Meeting Room & Connection Manager (`MeetingRoom.tsx`)
- [x] TASK-11: Implement Participant Tile with avatar fallback & speaker glow (`ParticipantTile.tsx`)
- [x] TASK-12: Implement Adaptive Video Grid & Stage Presentation (`VideoGrid.tsx`, `ScreenShareStage.tsx`)
- [x] TASK-13: Implement Meeting Controls & In-Call Device Switcher (`MeetingControls.tsx`)
- [x] TASK-14: Author Unit & Integration Test Suites (58/58 tests passing across 17 suites)
- [x] TASK-15: Multi-Participant Live SFU Verification & Cloud Credentials Setup (Verified with 2 automated Google Chrome browser clients connecting to LiveKit Cloud `wss://omen-wk3i0o71.livekit.cloud`)

### Milestone 3: Real-Time Collaboration & Scheduling
- [x] Specification: `.kiro/specs/03-real-time-collaboration/` and `.kiro/specs/03-real-time-collaboration/`
- [x] User Approval Gate
- [x] TASK-01: Architecture inspection and environment validation (`npm run typecheck --prefix platform`)
- [x] TASK-02: Kiro Specification authoring and indexation
- [x] TASK-03: Implement Collaboration Protocol & Transport (`collaborationProtocol.ts`, `collaborationTransport.ts`) with zero-trust identity derivation and 16KB payload guard
- [x] TASK-04: Implement Google Calendar URL generator & parser (`calendar.ts`) with local-to-UTC ISO formatting and meeting invite generator
- [x] TASK-05: Implement Ephemeral In-Meeting Chat hook (`useMeetingChat.ts`) with 200-message memory cap, unread badges, optimistic echo, and 10 msgs/sec incoming rate limiter
- [x] TASK-06: Implement Floating Emoji Reactions hook (`useMeetingReactions.ts`) with lossy transport, 30-element concurrency cap, 3.5s auto-expiration, and timer teardown
- [x] TASK-07: Implement Chat Panel UI Component (`ChatPanel.tsx`) with accessible slide-over drawer, auto-scroll, enter-to-send, and ephemeral notice
- [x] TASK-08: Implement Floating Reactions Overlay & Picker (`FloatingReactionsOverlay.tsx`, `ReactionPicker.tsx`) with CSS float-up animation and reduced-motion fallback
- [x] TASK-09: Implement Schedule Meeting Modal (`ScheduleMeetingModal.tsx`) with prefilled Google Calendar deep link and clipboard copying
- [x] TASK-10: Integrate Collaboration into `MeetingRoom`, `MeetingControls`, and `HomeView`
- [x] TASK-11: Author Unit & Integration Test Suites for Protocol, Chat, Reactions & Calendar (94/94 tests passing across 21 test suites)
- [x] TASK-12: Execute Multi-Browser Live SFU Verification for Data Channel Chat & Reactions (Verified with 2 automated Google Chrome browser clients exchanging chat and floating reactions over LiveKit Cloud)
- [x] TASK-13: Update Living Documentation and Produce Milestone 3 Final Report
- [x] TASK-14: Audit Hardening — Implement Explicit Chat Retry with UUID Preservation, Reaction Timer Concurrency Guards, and Strict Calendar Validation

### Milestone 4: End-to-End Hardening & Production Polish
- [x] Specification: `.kiro/specs/04-e2e-hardening/` and `.kiro/specs/04-e2e-hardening/` (Requirements, Design, Traceability Matrix, Tasks, Test Plan authored and synchronized)
- [x] User Approval Gate: Refined specification with 3 implementation cautions approved by user
- [x] TASK-403: Implement Application & Scoped Stage Error Boundaries (`ErrorBoundary.tsx`, `StageErrorBoundary.tsx`, `ErrorBoundary.test.tsx`) with immediate track release, sanitized token logs, and stage reset
- [x] TASK-404: Implement Production Code-Splitting & Vite Manual Chunking (`manualChunks` in `vite.config.ts`, lazy modals via `Suspense`, zero chunk warnings) and Automated Budget Enforcement (`verify-bundle-budgets.mjs`)
- [x] TASK-405: Implement Keyboard Accessibility, Focus Trapping Hook (`useFocusTrap.ts`, `useFocusTrap.test.tsx`), Tab cycling, Escape dismissal, ARIA labels, and live announcements
- [x] TASK-406: Implement Responsive Layout Hardening for 375px mobile viewports (100dvh full drawer, 1-col grid, scrollable controls, zero document horizontal overflow)
- [x] TASK-407: Author Automated End-to-End Verification Suite (`verify-e2e-scenarios.mjs`, 23/23 assertions passing headlessly) covering happy path, failure states & permissions degradation, focus trapping / a11y, and 375px mobile responsiveness
- [x] TASK-408: Final Multi-Browser Live SFU Verification (`verify-two-browsers-sfu.mjs`, 9/9 checkpoints confirmed on `wss://omen-wk3i0o71.livekit.cloud`)
- [x] TASK-409: Living Documentation & Specification Synchronization (`PROGRESS.md`, `CHANGELOG.md`, `TESTING.md`, `.kiro/specs/04-e2e-hardening/`, `.kiro/specs/04-e2e-hardening/`)

### Milestone 5: Layer 1 Finalization & Formal Sign-Off
- [x] Specification: `.kiro/specs/05-layer-1-finalization/` and `.kiro/specs/05-layer-1-finalization/` (Requirements, Design, Tasks, Test Plan authored and synchronized with 100% byte-for-byte parity)
- [x] User Approval Gate: Comprehensive M5 specification approved by user
- [x] TASK-503: Audio-Only VideoGrid Placeholder Representation (`withPlaceholder: true`, avatar initials fallback, speaking border glow, and microphone mute badge)
- [x] TASK-504: WebRTC Connection Quality Indicators (`ConnectionQualityBadge` with `useConnectionQualityIndicator`, 3-bar signal icons, explicit server-uplink tooltips for local/remote participants, and status alerts)
- [x] TASK-505: Unified MeetingSidebar with Chat & People Tabs (`MeetingSidebar.tsx`, tab switching, draft text preservation, participant roster with hardware state & connection quality, focus trapping, and mobile fullscreen)
- [x] TASK-506: Two-Tier Room Capacity Enforcement (12 Max) & Client Rejection UI (`roomService.ts`, Tier 1 advisory check rejecting with HTTP 403 `ROOM_AT_CAPACITY`, Tier 2 idempotent `createRoom(maxParticipants: 12)`, `RoomFullModal.tsx` with bounded retry and return to home)
- [x] TASK-REM-01 through TASK-REM-04 (Phase 6 Capacity Concurrency Remediation):
  - [x] TASK-REM-01: Serialized Per-Room Ephemeral Admission Coordinator (`admissionCoordinator.ts`) with `RoomMutex` FIFO promise queue, queue drain cleanup, and active participant reconciliation without double-counting.
  - [x] TASK-REM-02: Fail-Closed Admission Safety (`errorHandler.ts`, `roomService.ts`) immediately denying token issuance with HTTP 503 `LIVEKIT_UNAVAILABLE` on LiveKit RPC errors.
  - [x] TASK-REM-03: Token-Reservation Expiry Coupling & Identity Idempotency (`tokenSchema.ts`, `routes/token.ts`, `tokenService.ts`) coupling 60-second Join Window JWT to 65-second reservation TTL (5s clock skew buffer) and deduplicating reconnects/refreshes.
  - [x] TASK-REM-04: Deterministic Concurrency Test Suite (`capacity.test.ts`: `IT-CAP-01` through `IT-CAP-14`, 14/14 tests passing), verifying 11-participant boundary burst races, reservation reclamation, fail-closed handling, token rollback, and restart recovery.
- [x] TASK-507: Unit, Component & Concurrency Verification Battery (34 backend tests passing, 107 frontend tests passing, 100% pass rate across 28 suites, 141 total tests)
- [x] TASK-508: Automated Headless Playwright E2E Suite Expansion (`verify-e2e-scenarios.mjs`, 41/41 assertions passing headlessly, including Scenario 2E capacity rejection and automated Axe-core scans with 0 critical / 0 serious violations)
- [x] TASK-509: Multi-Browser Live SFU Verification & Bundle Budget Audit (`verify-two-browsers-sfu.mjs` and `verify-sfu-capacity-live.mjs` confirmed on LiveKit Cloud; 10/10 production assets pass performance budgets)
- [x] TASK-510: Living Documentation Synchronization & Formal Layer 1 Sign-Off (`PROGRESS.md`, `CHANGELOG.md`, `tasks.md`, and Layer 1 Sign-Off Certificate delivered)

---

## Blockers & Risks
- **Resolved**: LiveKit Cloud credentials configured (`wss://omen-wk3i0o71.livekit.cloud`) and live token verification active.
- **Resolved**: Multi-browser automated live verification extended to cover data channels (reliable chat and lossy reactions).

## PR #7 regression fixes — 2026-11-20
- Fixed nested eye/skull timers and queued gaze-frame cleanup on unmount, and opposite-side handprint initialization.
- Added `omen-landing/tests/effect-lifecycle.test.cjs`: 5 tests passed.
- Merged cleanly into `main` at `ff222e1`.

## Signature Cinematic Opening (Landing Page) — 2026-11-20
- **Specification & Design**: Authored specification under `.kiro/specs/05-signature-cinematic-opening/` covering 12-frame source GIF audit, lossless sprite atlas, audio synchronization, and lifecycle safety.
- **Motion & Color Revision**: Replaced stepped atlas playback with locally rendered RIFE v4.6 neural-interpolated 60 fps H.264 reference video (252 frames, 4.2s, 200,809 bytes) preserving original key poses with enhanced crimson contrast and shadow definition (`.kiro/specs/05-signature-cinematic-opening/motion-revision/verification.md`).
- **Placement**: Per product direction, bypassed initial auto-playing page-entry sequence; cinematic relocated to interactive "Trigger Full Possession" action within the Call Simulator (`.kiro/specs/05-signature-cinematic-opening/possession-relocation/verification.md`).
- **Verification Evidence**:
  - *Automated Tests*: 21 node lifecycle and regression tests passing.
  - *Static Analysis & Build*: Clean `tsc --noEmit` and Vite production build (exit code 0).
  - *Browser Verification*: Captured desktop, mobile, and portrait playback; verified Esc/skip dismiss, sound mute toggle, visibility pause, and focus restoration without layout shifts.
- **Outstanding Limitations**: The current asset is an AI-interpolated 358×358 reference prototype (`omen-interpolated.mp4`). True full-resolution continuous-motion 3D CGI footage remains an open production dependency (TASK-10).


## Daylight monumental footer — 2026-11-25
- Inspected existing dirty worktree, omen-light footer, local fonts/tokens and Framer Motion. Verified GitHub from origin; no Privacy route found.
- Drafted .kiro/specs/12-daylight-monumental-footer/{requirements,design,tasks,test-plan}.md. Awaiting specification approval required by Rule 3; no production code changed or implementation verification claimed.

## Daylight monumental footer implementation — 2026-11-25
- Approved footer implemented; typecheck and build passed (exit 0). Installed font metrics calculate 93.132% inner-width text.
- Browser host unavailable; native Chrome loaded the footer accessibility content but reliable visual/interaction checks could not be completed.
- Concurrent edit replaced the implemented Footer.tsx and removed Footer.css during verification. Preserved both versions in /private/tmp/omen-footer-approved-implementation; awaiting user decision before restoring. See .kiro/specs/12-daylight-monumental-footer/verification.md.

## Daylight Typography & Section Heading Refinement — 2026-11-25
- Installed and self-hosted authentic **Archivo Black** via `@fontsource/archivo-black` (`font-display: swap`, WOFF2/WOFF).
- Configured Tailwind font family (`font-heading: Archivo Black`) while preserving Space Grotesk for UI, buttons, and badges.
- Center-aligned all section heading groups (Eyebrow -> Large Archivo Black Heading -> Supporting Description) above section content.
- Ensured single-line desktop headings across Features (`Less setup. More connection.`), Process (`Three steps. Zero friction.`), Trust (`Private calls. Zero tracking.`), Testimonials (`Loved by teams. Trusted everywhere.`), FAQ (`Questions? Clear answers.`), and CTA (`Ready to talk? Start in seconds.`).
- Applied high-contrast brand color palette: Deep navy primary + vibrant OMEN orange (`#F97316`) accent.
- Verified zero horizontal overflow and responsive typography across 1440px, 1280px, 1024px, 768px, 390px, and 320px via automated headless Chrome CDP testing.
