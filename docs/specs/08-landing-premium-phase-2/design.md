# Phase 2 audit and design

## Observed baseline
Phase 1 is implemented in untracked `omen-landing-light/`: scoped `.p1` tokens, rebuilt four components, track controller, 31 passing tests and existing browser harness. Baseline typecheck and 31/31 tests passed. All source/tests copied to `/private/tmp/omen-phase2-baseline/` before edits. Working tree includes Phase 1 docs and `user_redesign_spec.md`; preserve them. Branch safely created as `feat/landing-premium-phase-2`, with no commits/staging.

Simulator's existing interaction state is local: mic/video/share toggles, copy, chat, reactions, two host preferences and theme callback. No live WebRTC or media permissions. Problems: 800+ lines of independent styling, wide aspect-video crops filling giant faces, meaningless badges/unsupported quality claims, unawaited clipboard promises, leaked timeouts, page-moving `scrollIntoView` chat, unlabeled drawer controls, and leave action that only shows a toast.

Universe is `DualReality.tsx`, not a new route/component. Current model duplicates Maya as Harshita and Devon as Vicky; hardcoded coordinates mismatch responsive SVG dimensions. It has two cycling intervals, pointer-driven React state, indefinite signals and decorative modes without product value. Existing portraits have source URLs in `scripts/prepare-daylight-assets.py`; Unsplash license page reviewed. Historical individual file provenance/model releases cannot be independently certified; reuse the three distinct existing identities, add no stock/generated assets and record this limit.

## Design
Apply `.p1` to both sections and consume existing variables from unchanged `phase-one.css`. Add localized `phase-two.css`, imported by Simulator/Universe. No global token/font edits. Instrument Serif headings, Geist UI, restrained orange, ivory/white/navy. App wiring remains unchanged; Universe intentionally remains a friendly Daylight social section in both global themes, matching existing behavior.

Simulator: compact centered heading, max-width ~1040px application, meaningful meeting name and invite/host access, compact 2×2 grid (three portraits plus invitation tile), bounded desktop stage. Images use contain framing on a consistent neutral field rather than forehead-cutting landscape crops. On phones, use deliberate taller tile proportions and a wrapping toolbar. Clearly state portrait/device simulation. A single overlay drawer at a time keeps underlying geometry stable; focus trap, inert underlying controls, Escape and restored focus. Host audio options remain editable local demo preferences, explicitly not DSP features. Leave actually exits the demo with an explicit rejoin/reset action. No new media infrastructure.

Universe: editorial text column beside three named portrait figures arranged as a balanced triangle using normalized responsive anchors; stacked composition below 900px. A single SVG branching structure shares those anchor coordinates; a central conversation motif is not a meeting window. Once-in-view CSS entry and path reveal reuse Phase 1 timings/easing; no RAF, intervals, orbit rotation, random movement or interactive modes. Static final presentation remains readable with reduced motion. Name/caption positions stay within portrait figures.

## Verification
Focused component/state/cleanup tests using the existing Node test + TypeScript VM approach. Actual browser matrix tests for controls, geometry, keyboard, theme and once-only choreography, plus screenshots reviewed as images. Run existing Phase 1 QA unchanged to check regressions. No new dependencies. No modifications to protected dark landing, real meeting code, Privacy, FAQ or Footer.

## Visual iteration notes
- Desktop portrait crops were caused by intrinsic grid sizing: a ~207px media box held an ~499px image. Anchoring the image itself and constraining its height fixed the crop; browser QA asserts image/media bounds fit the tile.
- Initial full-width Universe scene was visually too spread out; localized editorial two-column layout tightens its scale and gives the central motif more breathing room. No Phase 1 layout was changed.
- Existing port 5175 was a built preview returning HTML for source-module URLs. A dedicated dev server at 5176 now serves verified current Vite source; the pre-existing server was left untouched.
