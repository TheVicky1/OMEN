# Design Document: The Descent Engine (`omen-light/src/features/descent/`)

## Architecture Overview

All Descent Engine state and rendering are isolated under `omen-light/src/features/descent/` and mounted once around `<App />` in `omen-light/src/main.tsx` via `<DescentProvider>`.

```
omen-light/src/features/descent/
  ├── descent.config.ts        # Configurable thresholds, durations, darkThemeUrl
  ├── descent.types.ts         # DescentPhase, DescentState, DescentContextValue
  ├── useScrollTrigger.ts      # Capture-phase scroll tracking + StrictMode-safe rAF
  ├── useTimeTrigger.ts        # Visibility-aware active-tab timer
  ├── useInactivityTrigger.ts  # Idle timer + isIdleDisturbed signal
  ├── DarknessOverlay.tsx      # Closing obsidian iris, desaturation, wisps, grain
  ├── TakeoverSequence.tsx     # Blood-red/maroon aura + Cinzel message + redirect
  └── DescentProvider.tsx      # Monotonic intensity combiner & takeover gate
```

## Correctness Properties

- **P1 (Monotonic Darkness):** For all state transitions $t_1 < t_2$, `darknessIntensity(t_2) >= darknessIntensity(t_1)` (covers Requirement 1.3, 4.1).
- **P2 (Single Takeover Gate):** `TakeoverSequence` can be initiated at most once per mount/visit (`takeoverTriggered` latches `true` at `>= 0.99`) (covers Requirement 4.2).
- **P3 (Visibility Fairness):** `useTimeTrigger` and `useInactivityTrigger` pause/reset while `document.hidden === true` so background tabs are never penalized (covers Requirement 2.2, 3.1).
- **P4 (StrictMode Safe rAF):** `useScrollTrigger` resets `rafId.current = null` in effect cleanup so React 18/19 `StrictMode` double-invocation never deadlocks scroll updates (covers Requirement 1.2).
- **P5 (Non-Blocking Overlay & Reduced Motion):** `DarknessOverlay` uses `pointer-events: none` prior to takeover and respects `@media (prefers-reduced-motion: reduce)` (covers Requirement 3.1, 4.3).
