# OMEN — Project Progress Tracker

## Current Milestone: Milestone 2 — Meeting Room & Core Media Controls
- **Status:** Milestone 1 Complete. Ready for Milestone 2 Specification.
- **Target:** Lobby / Join screen, camera & microphone preview, adaptive video grid, control bar, and media track lifecycle management.

---

## Roadmap & Milestones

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
- [x] Specification: `docs/specs/02-meeting-media-controls/` (Requirements, Design, Tasks, Test Plan authored and ready for review)
- [ ] User Approval Gate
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

