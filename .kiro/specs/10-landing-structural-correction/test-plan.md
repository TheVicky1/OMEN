# Structural correction test plan

## Baseline and commands
Previous turn ran `npm run typecheck`, all39 Node tests and production build successfully. Rerun after approval before source edits and at final checkpoint; do not present old results as new verification. No lint command is configured. Preserve existing tests, adapting assertions only where approved Tour structure intentionally changes.

## Component and integration tests
- Tour: four feature selectors synchronize preview and accessible label; copy success/failure; local device controls within video state; chat trim/limit/send; bounded reactions and unmount timer cleanup. Switching features preserves intended local state and stable stage geometry.
- Simulator: retain six focused tests and browser checks for controls, sharing, exclusive drawers, host preferences, invite success/failure/late completion, leave/rejoin, focus restoration and timer cleanup.
- Universe: retain once-only observer/unmount tests; add focused geometry coverage if a layout calculation helper is extracted. Check endpoint/portrait correspondence across resize. Reduced motion must show complete settled state.

## Browser matrix
Use1440×900,1280×800,1024×768,768×1024,390×844,320×740. Verify intended current-source Vite route, loaded images/fonts and no runtime exceptions. Capture and actually open representative images:
1. Every Tour state at desktop/phone; selector focus, copy denial/success, chat/reaction, no repeated full dashboard, no height or scroll jump.
2. Simulator initial/share/chat/host/leave states, responsive toolbar, readable names, portrait bounds, keyboard traps and Nightfall.
3. Universe initial/settled states, clear hub/portrait/path sequence, precise endpoints, absence of collisions/excessive scene gaps, reverse-scroll and reduced motion.
4. Full-page boundaries, header anchor clearance, no overflow, and excluded sections/hero regression. Excluded source byte comparison supplements browser checks.

## Reports
At A/B/C give concise actual findings and corrections. Final report lists exact changed files, tests/build exits, browser assertion/screenshot counts, inspected artifacts, responsiveness, unavailable original screenshots and Chromium-only limitations, recommended atomic commits and confirmation of no unauthorized Git/deployment work. Do not infer visual success from automated checks.
