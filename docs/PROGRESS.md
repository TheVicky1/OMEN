# OMEN — Project Progress Tracker

## Current Milestone: Milestone 0 — Engineering Operating System & Workspace Setup
- **Status:** In Progress
- **Target:** Establish Antigravity workspace intelligence, rules, documentation, directory boundaries, and specification templates before writing code.

---

## Roadmap & Milestones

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

