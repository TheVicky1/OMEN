# OMEN — Project Progress Tracker

## Current Milestone: Milestone 0 — Engineering Operating System & Workspace Setup
- **Status:** In Progress
- **Target:** Establish Antigravity workspace intelligence, rules, documentation, directory boundaries, and specification templates before writing code.

---

## Roadmap & Milestones

### Landing PR #7 — Lockfile correction
- [x] Reproduced stale Three.js declarations in the lockfile and regenerated it with `npm install`.
- [x] Verified matching manifest dependencies, no installed Three.js packages, clean `npm ci`, `npm ls --all`, `npm run typecheck`, and `npm run build` (exit code 0).

### Milestone 0: Workspace & Engineering Operating System (Current)
- [x] Repository boundary inspection and git safety verification
- [x] Antigravity workspace configuration (`AGENTS.md`, `.agents/rules/`, `.agents/skills/`, `.agents/agents/`, `.agents/hooks.json`)
- [x] Living documentation system (`docs/PROJECT.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `PROGRESS.md`, `TESTING.md`, `DEVELOPMENT.md`, `CHANGELOG.md`)
- [x] Spec-driven development template system (`docs/specs/`)
- [x] Scaffolding `platform/` boundary directory
- [ ] Explicit user sign-off on Milestone 0

### Milestone 1: Platform Foundation & Token Service
- [ ] Specification: `docs/specs/01-platform-foundation/`
- [ ] Setup `platform/` directory structure with Vite + React + Tailwind + TypeScript
- [ ] Setup lightweight token server (Node.js + Express + `livekit-server-sdk` + Zod)
- [ ] Implement and verify token signing endpoint and schema tests
- [ ] Milestone review and test verification

### Milestone 2: Meeting Room & Core Media Controls
- [ ] Specification: `docs/specs/02-meeting-media-controls/`
- [ ] Lobby / Join screen (display name, camera/mic preview, device selection)
- [ ] Meeting Room UI: Video grid, participant tiles, active speaker highlight
- [ ] Control Bar: Mic toggle, camera toggle, screen sharing, meeting disconnect
- [ ] Media cleanup on exit and hardware state synchronization
- [ ] Automated and manual verification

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
- **None currently.** Awaiting LiveKit Cloud project credentials (`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`) for live testing once Milestone 1 begins.


## PR #7 regression fixes — 2026-11-20
- Fixed nested eye/skull timers and queued gaze-frame cleanup on unmount, and opposite-side handprint initialization.
- Added `omen-landing/tests/effect-lifecycle.test.cjs`: 5 tests failed on original PR HEAD (exit 1), then all 5 passed with fixes (exit 0).
- Isolated PR HEAD plus these fixes: `npm run build` passed (`tsc --noEmit && vite build`, exit 0).
- Shared workspace contains ongoing intro/navbar/audio changes; its earlier build failed on unused declarations. Existing App.tsx whitespace also causes full-workspace `git diff --check` to fail. These unrelated edits were preserved.
