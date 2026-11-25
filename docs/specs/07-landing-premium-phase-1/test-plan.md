# Phase 1 test plan

## Baseline observed
2026-11-24, `omen-landing-light/`: `npm run build` exit 0; `node --test tests/*.test.cjs` exit 0, 22 passed. No lint script exists. No Phase 1 browser verification has passed.

## Automated checks after implementation
- `npm run typecheck`; `npm run build`; `node --test tests/*.test.cjs` plus any explicitly documented focused test command. Do not remove meaningful baseline tests.
- Carousel: correct wrap period at multiple widths; large positive/negative drags; no competing position writes; pointer cancellation; timestamp reset; reduced-motion/offscreen/hidden scheduling; cleanup after remount/unmount. Test behavior rather than class-name snapshots.
- Navbar: mobile disclosure, Escape/focus restoration, real anchor targets, theme toggle state and focusability in both themes.
- Tour: four selectors update preview and active semantics together; user selection remains stable; camera/microphone controls reflect local state; chat submission and reactions work; clipboard success/denial are honest; transient work cleans up.

## Mandatory browser matrix
1440×900, 1280×800, 1024×768, 768×1024, 390×844, 320×740. Capture and review actual Hero/Navbar and Tour screenshots; test all four feature states at desktop and mobile. Repeat theme checks with `?theme=nightfall` and Lights Out/On. Do not infer measurements or visual quality from source alone.

Verify: headline wrapping; CTAs and useful carousel portion in laptop view; no horizontal document overflow; stable equal tiles and clipping; constant motion through wrap; drag + hover/focus pause; vertical touch scrolling; reduced-motion enabled at load and changed while mounted; offscreen and hidden-tab resume; stable tour geometry; legible inactive selectors; image crops; no header overlap at any anchor; mobile Escape/focus behavior and visible focus.

## Regression and reporting
Inspect Simulator, Dual Worlds, Privacy, FAQ and Footer in both themes for unintended shared-token effects without editing their design. Confirm no meeting/backend/protected-directory changes. Record screenshot location, dimensions, state and observed defects; iterate until resolved. If browser tooling remains unavailable or screenshots remain missing, report the exact limit and leave visual sign-off incomplete.
