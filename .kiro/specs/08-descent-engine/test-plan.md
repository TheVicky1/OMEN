# Test Plan: OMEN Light & The Descent Engine

## 1. Automated Typecheck & Build
- `cd omen-light && npx tsc --noEmit` → exit code `0`
- `cd omen-light && npx vite build` → exit code `0`

## 2. Browser Verification Matrix (Playwright / Chrome)
| Case | Condition | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| **TC-01** | Fresh load (`0%` scroll, `0s`) | `--descent-intensity: 0.000`, no overlay | Passed |
| **TC-02** | `85%` scroll depth | `--descent-intensity ~ 0.587`, vignette visible, `hasTakeover: false` | Passed |
| **TC-03** | `100%` scroll depth | `--descent-intensity: 1.000`, `DarknessOverlay` + `TakeoverSequence` active | Passed |
| **TC-04** | Reverse scroll after `85%` | Darkness does not decrease | Passed |
| **TC-05** | Idle without scrolling (`4.5s` / `10.5s`) | `.descent-idle-disturbance` activates at `4s`, intensity rises continuously | Passed |
| **TC-06** | Desktop (`1440×900`) & Mobile (`390×844`) | `0` console errors, `0` failed requests, `0` horizontal overflow, `4/4` hero images loaded | Passed |

