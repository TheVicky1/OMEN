# OMEN — Changelog

All notable changes, architectural decisions, and development milestones are documented here.

## [Unreleased]

### Fixed - 2026-11-20
- PR #7: regenerated the landing lockfile after removing `three` and `@types/three`, pruning their unused dependencies. Verified manifest/lockfile consistency, a clean `npm ci`, `npm ls --all`, TypeScript checking, and the production build (all exit code 0).

### Added - 2026-11-20
- **Milestone 0: Antigravity Engineering Operating System & Workspace Setup**
  - Established `AGENTS.md` and `.agents/rules/` with 7 core project rules (Context, Architecture, Workflow, Coding Standards, Quality, Security, Hackathon Scope).
  - Established `.agents/skills/` with workflows for Spec-Driven Development, Incremental Implementation, and Systematic Debugging.
  - Defined 4 specialized agent profiles: Architect, Implementer, Reviewer, and Tester.
  - Created `.agents/hooks.json` for safety guards and pre-tool automation.
  - Implemented living documentation system under `docs/` (`PROJECT.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `PROGRESS.md`, `TESTING.md`, `DEVELOPMENT.md`).
  - Created specification templates under `docs/specs/templates/` and master index `docs/specs/README.md`.
  - Established dedicated `platform/` directory boundary, strictly isolating it from the protected `omen-landing/` marketing site.


### Fixed — PR #7 effect lifecycle — 2026-11-20
- Cancel nested WatchingEyes and DramaticSkullFreeze timers and pending gaze animation frames on teardown.
- Initialize peripheral handprints on opposite sides. Added five deterministic regression tests; verified isolated PR TypeScript and production build.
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
  - Authored 21 automated Vitest unit and integration tests (100% offline pass rate, including genuine JWT claim decoding).
  - Production builds verified cleanly for both packages.

## 2026-11-20 — Approved signature cinematic reference integration
- Replaced the static eye/face/hand PNG attack path with exact approved GIF frames in a lossless atlas, original source preserved.
- Connected entry, skip/Escape, mute, replay, session policy, reduced motion, visibility pause/resume, bounded failure recovery, scoped prototype sound and cleanup to one playback lifecycle.
- Prepared production MP4/WebM adapter; actual continuous-motion production video remains required.
- Coordinated hidden/inert landing content, corruption-to-hero reveal, delayed ambient effects, grid navigation and focus/scroll restoration. Corrected ambient cue muting and navbar sound synchronization.
- Verified 18 automated checks, typechecking/build, full browser playback captures, mobile/menu/desktop layouts and missing-video recovery. See specification verification.md for evidence and explicit coverage limitations.

## 2026-11-20 — Smooth video and more intense cinematic color
- Replaced default 12-frame held-pose playback with a 60 fps RIFE-interpolated H.264 derivative, maintaining approved entity identity, original key-pose timing and the final corruption cut.
- Added stronger shadow-preserving exposure, saturation and red definition to reveal the approaching hand and facial detail.
- Reference-video audio follows media time; future production masters retain embedded audio. Added regressions; 21 tests and production build/typecheck pass. Actual desktop/portrait browser playback and cleanup verified.

## 2026-11-20 — Possession button placement
- Removed cinematic playback from landing entry and the hero replay action.
- Trigger full possession now immediately plays the smooth video; completion/skip return to the simulator without a top-of-page jump. Preserved skip, mute, reduced-motion and failure handling.
