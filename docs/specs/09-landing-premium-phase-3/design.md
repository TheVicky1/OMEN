# Phase 3 audit and design

## Baseline inspected
Branch `feat/landing-premium-phase-2`; Daylight directory, prior specs and `user_redesign_spec.md` remain untracked. Existing documentation edits are preserved. No production edits in this phase. Phase 1 scoped `.p1` tokens and Phase 2 `.p2-` styles are implemented. Baseline typecheck, 39 automated tests and production build completed successfully (exit 0). Package has no lint script.

Relevant existing components: `ProductShowcase.tsx`, `Safety.tsx`, `FAQ.tsx`, `FinalCTA.tsx` (exports Footer). Tour state, copy feedback, chat and reaction timers already work; preserve them. Shared `ProductVisual.tsx` also renders hero cards, so avoid changing it for Tour-only styling. Privacy currently has independent serif row titles, uppercase metadata, oversized shadows and unsupported assertions. FAQ uses Framer Motion and a single open index; its claims include under-50ms, peer-to-peer routing, guaranteed browser coverage, unlimited free meetings and 4K/system audio. FinalCTA only validates an email locally and displays a false success; footer status is static.

## Architecture and visual approach
Add localized `phase-three.css` consuming existing `.p1` variables and approved warm tones. Scope Tour corrections beneath a Phase 3 section modifier; do not alter shared hero visuals. Preserve content-driven sizing, the 62/38 desktop Tour layout and mobile stacking. Center its intro, simplify to one supporting sentence, use peach active surface and thin consistent border/accent, refine invitation framing and warm shell locally. No new controls/decorative cards.

Safety remains asymmetric approximately 45/55 editorial/rows, with matching content-driven column height. Navy panel uses existing serif and clear line breaks; row titles use Geist and readable body copy. Remove technical badges and hover state React updates for noninteractive rows. Any finite entrance reuses existing timings and respects reduced motion; stationary layout is the primary design.

FAQ keeps one open index with semantic button/region relationships (or equivalent native disclosure semantics), thin dividers, sans-serif questions and readable answers. No large independent cards. Final CTA uses one contrasting navy surface and a real link/action; footer remains a distinct restrained surface. Theme compatibility may require passing existing `isNightfall` from App to these components; no other App wiring changes.

## Meeting CTA integration decision
The real platform exists separately in `platform/frontend/`; its home view offers Start Instant Meeting and the existing router handles `/room/:UUID`. The Daylight Vite app has no platform origin setting or same-origin meeting mount; `/room/...` on the landing origin would not reach that application. Do not guess a public deployment URL.

Proposed localized integration: a landing-only configurable platform home URL (for example `VITE_PLATFORM_URL`), validated as HTTP(S), with development default `http://localhost:5173/` matching the documented platform entry. The CTA opens the existing platform home, where the actual Start Instant Meeting flow operates; no duplicate UUID/token logic. Production missing/invalid configuration must show an honest unavailable state instead of using localhost or a simulated route. Record the external destination configuration as a rollout prerequisite, without modifying deployment configuration. This tradeoff requires specification review; the final deployed URL is not established by repository evidence.

## Content accuracy and security
Read relevant platform source before finalizing privacy/FAQ copy. Describe browser permission controls, encrypted transport and browser-dependent sharing audio without guaranteeing E2EE, absence of recording or universal compatibility. Explain landing Lights Out as an optional preview; do not imply this toggle silently transforms a live meeting. No API contract, input persistence or backend changes. External URL helper rejects unsafe schemes; links need no new window unless justified.

## Verification and preservation
Preserve a Phase 3 source/test baseline outside the repo before implementation, compare excluded components byte-for-byte afterward. Use existing Chromium/CDP workflow with fresh profiles and verified Vite source responses (5175 previously served stale built content; use a dedicated current-source port). No supplied latest screenshot is accessible in the conversation; evaluate actual rendered baseline and user-described defects, without claiming reference-image comparisons. See test-plan.md.
