# Requirements Document

## Introduction

**The Descent Engine** is OMEN's automatic light-to-dark transition system embedded in `omen-light/`. Visitors arrive on a bright, approachable daylight video-calling website. Rather than relying on a manual theme toggle, The Descent Engine monitors scroll depth, active tab time, and user inactivity to progressively dim the viewport and execute a cinematic takeover into `omen-landing/`.

## Glossary

- **Descent Engine**: The centralized controller (`DescentProvider.tsx`) combining scroll, active-time, and inactivity signals into a unified `darknessIntensity` (`0–1`).
- **Darkness Intensity**: A normalized, monotonically increasing float (`0.0` to `1.0`) exposed via React context and `--descent-intensity`.
- **Darkness Overlay**: The fixed `pointer-events: none` visual layer (`DarknessOverlay.tsx`) rendering the closing obsidian iris, saturation drain, drifting wisps, and cinema grain.
- **Takeover Sequence**: The full-screen finale (`TakeoverSequence.tsx`) displaying `"YOU WEREN'T SUPPOSED TO STAY IN THE LIGHT."` over a blood-red/maroon radial aura before opening `omen-landing/`.
- **Idle Disturbance**: The subtle ambient flicker (`.descent-idle-disturbance`) triggered after sustained inactivity.

## Requirements

### Requirement 1: Scroll-Based Darkness Progression

**User Story:** As a visitor exploring the daylight site, I want darkness to creep inward as I scroll down, so that the atmosphere shifts organically before reaching the bottom.

#### Acceptance Criteria

1. WHEN `scrollProgress` is at or below `0.20` THEN the Descent Engine SHALL keep `scrollDarkness` at `0`.
2. WHEN `scrollProgress` advances between `0.20` and `1.00` THEN `useScrollTrigger` SHALL smoothly map progress to `0.00`–`1.00` using configurable thresholds in `descent.config.ts`.
3. WHEN a visitor scrolls back up after accumulating darkness THEN `useScrollTrigger` SHALL preserve the peak `scrollDarkness` value without reversing.

### Requirement 2: Active-Time Backup Trigger

**User Story:** As a visitor who stays on the page without scrolling to the bottom, I want active viewing time to advance the descent, so that the experience still progresses automatically.

#### Acceptance Criteria

1. WHEN the browser tab is visible THEN `useTimeTrigger` SHALL accumulate active time past `warmupDuration` (`2s`) toward `totalDuration` (`20s`).
2. WHEN the browser tab becomes hidden (`document.hidden === true`) THEN `useTimeTrigger` SHALL pause time accumulation and resume without penalty when visible again.

### Requirement 3: Inactivity Trigger & Visual Disturbance

**User Story:** As a visitor who stops interacting midway, I want subtle atmospheric disturbances to appear and accelerate the descent, so that stalling feels unsettling rather than static.

#### Acceptance Criteria

1. WHEN no `mousemove`, `mousedown`, `keydown`, `touchstart`, or `scroll` event occurs for `4s` THEN `useInactivityTrigger` SHALL activate `isIdleDisturbed` and trigger `.descent-idle-disturbance`.
2. WHEN inactivity continues from `4s` to `8s` THEN `useInactivityTrigger` SHALL ramp `inactivityProgress` up to `maxContrib` (`0.55`).
3. WHEN any meaningful user interaction resumes THEN `useInactivityTrigger` SHALL reset the idle timer and clear `isIdleDisturbed` while preserving accumulated `darknessIntensity`.

### Requirement 4: Unified Controller & Takeover Sequence

**User Story:** As a visitor reaching full descent, I want a seamless cinematic blackout and atmospheric message before entering the dark horror site, so that the transition feels intentional with zero white flashes.

#### Acceptance Criteria

1. WHEN any trigger updates THEN `DescentProvider` SHALL compute `darknessIntensity` as `min(1, max(scrollDarkness, timeProgress) + secondaryBoost + inactivityBoost)` and never allow it to decrease.
2. WHEN `darknessIntensity` reaches `>= 0.99` THEN `DescentProvider` SHALL trigger `TakeoverSequence` exactly once per visit.
3. WHEN `TakeoverSequence` runs THEN it SHALL fade to obsidian black with a blood-red/maroon radial aura, reveal `"YOU WEREN'T SUPPOSED TO STAY IN THE LIGHT."` in `Cinzel`, and navigate to `darkThemeUrl`.
