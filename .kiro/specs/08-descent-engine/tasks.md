# Tasks: OMEN Light & The Descent Engine

## Phase 1 — Core Engine & Visual Vignette
- [x] **TASK-801**: Create `descent.config.ts` and `descent.types.ts` with configurable thresholds.
- [x] **TASK-802**: Implement `useScrollTrigger.ts` with capture-phase scroll detection, rAF throttling, and `StrictMode`-safe cleanup.
- [x] **TASK-803**: Implement `DarknessOverlay.tsx` with closing obsidian iris, saturation drain, drifting shadow wisps, and cinema grain.
- [x] **TASK-804**: Implement `DescentProvider.tsx` and wrap `<App />` in `omen-light/src/main.tsx`.

## Phase 2 — Backup Triggers & Takeover Sequence
- [x] **TASK-805**: Implement `useTimeTrigger.ts` (`2s` warmup, `20s` total active-tab duration, `visibilitychange` pause/resume).
- [x] **TASK-806**: Implement `useInactivityTrigger.ts` (`4s` idle disturbance, `6s` acceleration, `8s` full boost) + `.descent-idle-disturbance` CSS keyframes.
- [x] **TASK-807**: Implement `TakeoverSequence.tsx` with blood-red/maroon radial aura and `Cinzel` typography.
- [x] **TASK-808**: Verify desktop (`1440×900`) and mobile (`390×844`) rendering, zero console errors, zero overflow, and clean `tsc --noEmit` + `vite build`.

## Phase 3 — Light-to-Dark Connection (Pending)
- [ ] **TASK-809**: Connect `omen-light` takeover directly to `omen-landing` production route/URL.
- [ ] **TASK-810**: Enforce once-per-tab-visit persistence via `sessionStorage` so refresh/back keeps visitors in the dark theme until tab close.

