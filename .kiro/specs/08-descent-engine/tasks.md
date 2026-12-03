# Implementation Tasks: OMEN Light & The Descent Engine

## Phase 1 — Core Engine & Visual Vignette
- [x] **TASK-801**: Create `descent.config.ts` and `descent.types.ts` with configurable thresholds (`Requirements 1, 2, 3`).
- [x] **TASK-802**: Implement `useScrollTrigger.ts` with capture-phase scroll detection, rAF throttling, and `StrictMode`-safe cleanup (`Requirement 1`, `Property P1, P4`).
- [x] **TASK-803**: Implement `DarknessOverlay.tsx` with closing obsidian iris, saturation drain, drifting shadow wisps, and cinema grain (`Requirements 1, 3`, `Property P5`).
- [x] **TASK-804**: Implement `DescentProvider.tsx` and wrap `<App />` in `omen-light/src/main.tsx` (`Requirement 4`, `Properties P1, P2`).

## Phase 2 — Backup Triggers & Takeover Sequence
- [x] **TASK-805**: Implement `useTimeTrigger.ts` (`2s` warmup, `20s` total active-tab duration, `visibilitychange` pause/resume) (`Requirement 2`, `Property P3`).
- [x] **TASK-806**: Implement `useInactivityTrigger.ts` (`4s` idle disturbance, `6s` acceleration, `8s` full boost) + `.descent-idle-disturbance` CSS keyframes (`Requirement 3`, `Properties P3, P5`).
- [x] **TASK-807**: Implement `TakeoverSequence.tsx` with blood-red/maroon radial aura, `Cinzel` typography, and `VITE_DARK_LANDING_URL || "http://localhost:5174"` target (`Requirement 4`, `Property P2`).
- [x] **TASK-808**: Verify desktop (`1440×900`) and mobile (`390×844`) rendering, zero console errors, zero overflow, and clean `tsc --noEmit` + `vite build` (`All Requirements`).

## Phase 3 — Unified Portal Routing & Performance Polish
- [x] **TASK-809**: Connect unified Vercel routing (`/ -> omen-light`, `/dark -> omen-landing`, `/app -> platform/frontend`) via `scripts/build-vercel.mjs` and `vercel.json` (`Requirement 4`, `Property P2`).
- [x] **TASK-810**: Optimize GPU compositing across `omen-light` and `omen-landing` (conditional `backdropFilter`, tiled noise overlays, off-screen `rAF` pause) and tune `OneWayDescentController` dark-to-platform timing (`55s` darken, `65s` overlay, `69.2s` redirect).
