# Design: The Descent Engine (`omen-light/src/features/descent/`)

## 1. Architecture Overview
All Descent Engine logic is encapsulated inside `omen-light/src/features/descent/` and mounted once at the application root in `omen-light/src/main.tsx` via `<DescentProvider>`.

```
omen-light/src/features/descent/
  ├── descent.config.ts        # Central thresholds, timings, takeover URL
  ├── descent.types.ts         # DescentPhase, DescentState, DescentContextValue
  ├── useScrollTrigger.ts      # Scroll progress & ratcheted scrollDarkness
  ├── useTimeTrigger.ts        # Active-tab time trigger (visibility-aware)
  ├── useInactivityTrigger.ts  # Idle detection + isIdleDisturbed state
  ├── DarknessOverlay.tsx      # Multi-layered obsidian iris + grain + wisps
  ├── TakeoverSequence.tsx     # Crimson-aura blackout + Cinzel message + redirect
  └── DescentProvider.tsx      # Unified intensity combiner & takeover gate
```

## 2. Unified Intensity Model
In `DescentProvider.tsx`:
- `primary = Math.max(scrollDarkness, timeProgress)`
- `secondaryBoost = Math.min(scrollDarkness, timeProgress) * 0.25`
- `inactivityBoost = inactivityProgress * 0.6`
- `combined = Math.min(primary + secondaryBoost + inactivityBoost, 1)`
- `peakIntensity.current = Math.max(peakIntensity.current, combined)` (strictly monotonic; never decreases).
- Syncs `--descent-intensity` CSS custom property on `document.documentElement`.
- Fires `TakeoverSequence` once when `peakIntensity.current >= 0.99`.

## 3. Visual Layering
- **`DarknessOverlay.tsx` (`z-index: 9000`)**:
  - Closing obsidian iris (`#05060A`) shrinking clear radius from `78%` to `12%`.
  - `backdrop-filter: saturate(100% -> 42%) contrast(100% -> 110%)`.
  - Drifting shadow wisps (`.descent-shadow-drift`) + SVG fractal-noise cinema grain.
  - `.descent-idle-disturbance` subtle flicker when `isIdleDisturbed` is active.
- **`TakeoverSequence.tsx` (`z-index: 9999`)**:
  - Deep `#030203` background with central bloody-red (`rgba(175, 18, 26, 0.56)`) and maroon (`rgba(88, 9, 16, 0.38)`) radial aura.
  - `"YOU WEREN'T SUPPOSED TO STAY IN THE LIGHT."` rendered in `Cinzel` (`700`, `0.24em` tracking).

