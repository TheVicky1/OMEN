# OMEN — Project Progress Tracker

## Current Milestone: Milestone 2 — Meeting Room & Core Media Controls
- **Status:** Implementation & Refinements Complete. 12 test suites (41 tests) passing. Real LiveKit Cloud SFU connected. Ready for Milestone 3.
- **Target:** Lobby / Join screen, camera & microphone preview, adaptive video grid, control bar, media track lifecycle management, and architectural refinements.

---

## Roadmap & Milestones

### Landing PR #7 — Lockfile correction
- [x] Reproduced stale Three.js declarations in the lockfile and regenerated it with `npm install`.
- [x] Verified matching manifest dependencies, no installed Three.js packages, clean `npm ci`, `npm ls --all`, `npm run typecheck`, and `npm run build` (exit code 0).

### Milestone 0: Workspace & Engineering Operating System (Current)
### Milestone 0: Workspace & Engineering Operating System
- [x] Repository boundary inspection and git safety verification
- [x] Antigravity workspace configuration (`AGENTS.md`, `.agents/rules/`, `.agents/skills/`, `.agents/agents/`, `.agents/hooks.json`)
- [x] Living documentation system (`docs/PROJECT.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `PROGRESS.md`, `TESTING.md`, `DEVELOPMENT.md`, `CHANGELOG.md`)
- [x] Spec-driven development template system (`docs/specs/`)
- [x] Scaffolding `platform/` boundary directory
- [x] Explicit user sign-off and push to GitHub `main`

### Milestone 1: Platform Foundation & Secure LiveKit Token Service
- [x] Specification: `docs/specs/01-platform-foundation/` (Requirements, Design, Tasks, Test Plan authored and audited)
- [x] User Approval Gate
- [x] Setup `platform/` workspace directory structure with React 19 + Vite 6 + Tailwind CSS 3.4
- [x] Setup lightweight token server (Node.js + Express + `livekit-server-sdk` + Zod)
- [x] Implement and verify `POST /api/token` and `GET /api/health` with offline JWT decoding tests
- [x] Milestone review, 100% test pass rate (21/21 tests), and production build verification

### Milestone 2: Meeting Room & Core Media Controls
- [x] Specification: `docs/specs/02-meeting-media-controls/` and `.kiro/specs/02-meeting-media-controls/`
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
- [x] TASK-14: Author Unit & Integration Test Suites (41/41 tests passing across 12 suites)
- [x] TASK-15: Multi-Participant Live SFU Verification & Cloud Credentials Setup

### Milestone 3: Real-Time Collaboration & Scheduling
- [ ] Specification: `docs/specs/03-collaboration-and-scheduling/`
- [ ] Ephemeral in-meeting chat via LiveKit data channels
- [ ] Standard floating emoji reactions
- [ ] Meeting scheduling modal with prefilled Google Calendar URL generator
- [ ] Reconnection handling and error boundaries

### Milestone 4: End-to-End Hardening & Polish
- [ ] Complete E2E Playwright test suite for critical user flows
- [ ] Responsive layout validation (desktop, tablet, mobile)
- [ ] Performance audit & production build verification

---

## Blockers & Risks
- **Resolved**: LiveKit Cloud credentials configured (`wss://omen-wk3i0o71.livekit.cloud`) and live token verification active.



## PR #7 regression fixes — 2026-11-20
- Fixed nested eye/skull timers and queued gaze-frame cleanup on unmount, and opposite-side handprint initialization.
- Added `omen-landing/tests/effect-lifecycle.test.cjs`: 5 tests failed on original PR HEAD (exit 1), then all 5 passed with fixes (exit 0).
- Isolated PR HEAD plus these fixes: `npm run build` passed (`tsc --noEmit && vite build`, exit 0).
- Shared workspace contains ongoing intro/navbar/audio changes; its earlier build failed on unused declarations. Existing App.tsx whitespace also causes full-workspace `git diff --check` to fail. These unrelated edits were preserved.

## Signature cinematic opening — 2026-11-20
- Audited approved GIF: 358×358, twelve 350 ms frames, 4.2 s, 363,571 bytes; original unchanged. Reviewed all frames.
- Drafted four specs under docs/specs/05-signature-cinematic-opening with contact sheet and frame metadata. Awaiting technical approval; no production code changes.
- Current disconnected opening uses scaled PNGs. Preserved four pre-existing landing source edits.
- FFmpeg/Blender unavailable; Canva video guide blocked by plan/trial restriction. Final continuous-motion video remains an external dependency; exact reference prototype proposed.
- Baseline: node lifecycle suite 5/5 passed (exit 0); typecheck TS6133 unused AnimatePresence (exit 2). Browser and build success not claimed.

## Signature cinematic opening — approved implementation checkpoint
- User explicitly approved the technical specification and landing reconstruction. TASK-02–07 implemented; TASK-09 automated checks/build/diff review complete.
- Exact source GIF preserved; lossless 286,624-byte atlas verified pixel-for-pixel across all twelve decoded frames. No unrelated images or CSS character zoom remain in active opening playback.
- Added single-clock canvas playback and native production-video adapter, scoped original prototype sound, skip/Escape/mute/replay, storage safety, watchdogs, visibility pause, reduced-motion bypass and cleanup.
- Coordinated hero reveal/inert content, delayed ambient effects, grid-centered navbar and sound synchronization.
- 18 node tests pass; typecheck/build and targeted browser verification recorded in docs/specs/05-signature-cinematic-opening/verification.md.
- TASK-08 remains partial: broader engine/network/performance coverage pending. TASK-10 remains blocked on genuine continuous-motion video; source is still a 12-frame prototype, not smooth production animation.

## Signature cinematic — smoothness/color correction
- User rejected sparse GIF cadence and requested smooth video-like motion, stronger depth and vibrant color.
- Replaced default atlas playback with a locally rendered RIFE v4.6 neural-interpolated 60 fps H.264 reference video: 252 frames, 4.2 s, 200,809 bytes; eleven original character key poses retained at exact timestamps, original GIF unchanged.
- Rejected conventional flow/CPU trials with visual artifacts. GPU RIFE output reviewed across head and hand progression; strengthened midtone visibility, saturation and crimson definition.
- Browser verified full video through hero reveal, portrait composition, sound/skip and cleanup. 21 tests pass and production build/typecheck pass, exit 0. Detailed evidence: docs/specs/05-signature-cinematic-opening/motion-revision/verification.md.
- Apparent foreground depth is clearer; this remains an interpolated 358×358 reference, not newly authored true-3D/full-resolution footage.

## Cinematic relocated to simulator possession action
- Per explicit user request, removed initial landing animation and hero replay control. The page opens immediately to its hero.
- Trigger full possession now directly launches the existing smooth cinematic, replacing its old timed/static-face scare. Completion/skip preserve simulator position and return focus to that button; sound preferences and cleanup remain supported.
- Browser verified fresh entry, direct launch, skip and full completion. Added auto-start regression; evidence: docs/specs/05-signature-cinematic-opening/possession-relocation/verification.md.
