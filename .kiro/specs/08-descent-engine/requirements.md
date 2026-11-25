# Requirements: OMEN Light Experience & The Descent Engine

## 1. Problem Statement
Visitors arrive at OMEN expecting a clean, modern browser-based video calling product (`omen-light/`). Rather than relying on a manual "dark mode" toggle, OMEN must subtly and automatically transition visitors from the bright daylight interface into the dark horror experience (`omen-landing/`) through a unified, multi-trigger progression system called **The Descent Engine**.

---

## 2. Goals & Non-Goals

### Goals
1. **Daylight Landing (`omen-light/`)**: Present a polished, approachable light-theme landing page (`Archivo Black`, `Space Grotesk`, `Inter`, `Cinzel` for takeover) with zero technical jargon and responsive desktop/mobile layouts.
2. **Unified Three-Trigger Progression**:
   - **Trigger A (Scroll — Primary)**: Progressive darkness from `20%` → `100%` scroll depth; takeover fires at the bottom (`~100%`).
   - **Trigger B (Active Time — Backup)**: Tracks active-tab time (`20s` total, `2s` warmup), pausing automatically when the tab is hidden.
   - **Trigger C (Inactivity — Final Backup)**: Detects idle state across mouse, keyboard, touch, and scroll (`4s` subtle visual disturbance, `6s` acceleration, `8s` full boost).
3. **Ratcheted Darkness Intensity (`0–1`)**: Combined intensity never reverses when scrolling back up.
4. **Cinematic Darkness Overlay**: Closing obsidian iris, gradual color/saturation drain, drifting shadow wisps, subtle film grain, and crimson-obsidian undertone near takeover.
5. **Takeover Sequence**: Smooth full-screen transition into deep crimson-maroon aura with `"YOU WEREN'T SUPPOSED TO STAY IN THE LIGHT."` in `Cinzel`, followed by dark theme activation (`omen-landing/`).

### Non-Goals
- **No Manual Theme Toggle**: Users must not be required to click a switch to enter the dark theme.
- **No `omen-landing/` Modifications**: Keep `omen-landing/` intact until the final connection step.

---

## 3. Functional Requirements
- **FR-01 (`descent.config.ts`)**: Centralize all scroll thresholds, active-time durations, inactivity timings, and takeover target URL.
- **FR-02 (`useScrollTrigger.ts`)**: Capture-phase scroll listener across `document` and `window`, `requestAnimationFrame` throttling with proper cleanup (`rafId` reset for React `StrictMode`), and non-decreasing ratchet.
- **FR-03 (`useTimeTrigger.ts`)**: Page Visibility API integration (`visibilitychange`) tracking active tab time only.
- **FR-04 (`useInactivityTrigger.ts`)**: Monitors `mousemove`, `mousedown`, `keydown`, `touchstart`, `scroll`; exposes `isIdleDisturbed` and `inactivityProgress`.
- **FR-05 (`DarknessOverlay.tsx`)**: Fixed `pointer-events: none` (`z-index: 9000`) multi-layer vignette respecting `prefers-reduced-motion`.
- **FR-06 (`TakeoverSequence.tsx`)**: Fixed `z-index: 9999` blackout with blood-red/maroon radial aura, `Cinzel` typography, and redirect to `omen-landing`.

