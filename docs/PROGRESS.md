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
- [x] TASK-14: Author Unit & Integration Test Suites (58/58 tests passing across 17 suites)
- [x] TASK-15: Multi-Participant Live SFU Verification & Cloud Credentials Setup (Verified with 2 automated Google Chrome browser clients connecting to LiveKit Cloud `wss://omen-wk3i0o71.livekit.cloud`)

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
