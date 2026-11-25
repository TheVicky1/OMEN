# Phase 1 implementation report

Date: 2026-11-24. Branch: `feat/landing-premium-phase-1`. Local implementation only; nothing staged, committed, pushed, merged or deployed.

## Delivered
- **Foundation:** new `omen-landing-light/src/styles/phase-one.css` scopes all new visual tokens to `.p1`. Ivory/white/navy surfaces, accessible darker brand orange `#c95010`, Instrument Serif marketing headings and Geist UI; 1248px container, responsive gutters, 4/8px spacing rhythm, 10/16px radii, subtle shadow and 160/220ms motion. Responsive transitions at 1200px navigation, 900px Tour stacking, 768/600/360px refinements. Existing Tailwind values, font loading and downstream styles are preserved.
- **Navbar:** rebuilt `Navbar.tsx` with truly centered desktop links, balanced outer groups, 76px desktop / 68px mobile fixed header, clear actions, native disclosure menu, Escape/focus restoration, outside-click handling, direct theme variants and existing anchor destinations. Added shared anchor offsets to avoid hiding headings under the header.
- **Hero:** rebuilt `Hero.tsx` with the approved headline, deliberate desktop break, concise supporting copy and two retained destinations. Neutral section background removes reliance on washed-out photography. Removed the technical eyebrow, highlights ribbon and hero-adjacent Marquee mount from `App.tsx`.
- **Carousel:** rebuilt `HorizontalFeatureChain.tsx` as six equal flat tiles, using new shared `ProductVisual.tsx` scenes. New `utils/linearTrack.ts` owns position and scheduling. Constant horizontal velocity; modulo wrapping, measured group width, pointer capture/cancellation, mouse/touch drag, hover/focus/manual pause, keyboard browsing, reduced-motion, hidden-document and offscreen suspension. No frame-by-frame React state updates. Duplicate sets have no focusable controls and are hidden from assistive technology.
- **Product Tour:** rebuilt `ProductShowcase.tsx` with approximately 62/38 desktop columns, one window frame, stable preview geometry, four concise readable feature options and consistent selected treatment. Removed timer-driven selection, dense technical metadata, fake performance claims, unnecessary badge/ring treatments and duplicate people. Local mic/camera/chat/reactions remain functional; example-link feedback awaits clipboard success and reports failure honestly. Timers clean up on unmount. Preview is explicitly identified as a demo and never requests media permission.

## Assets and scope
No raster assets, external image downloads or dependencies were added. Product imagery is crisp DOM/CSS plus existing `/simulator/{maya,arjun,devon}.jpg`, consistently labelled as the same three people across scenes. Original asset preparation script references Unsplash; complete historical license provenance was not independently established. No new licensing claim is made.

Modified existing source files relative to the preserved pre-implementation baseline: `App.tsx`, `components/Navbar.tsx`, `components/Hero.tsx`, `components/HorizontalFeatureChain.tsx`, `components/ProductShowcase.tsx`. Added source: `components/ProductVisual.tsx`, `utils/linearTrack.ts`, `styles/phase-one.css`. Added tests: `tests/linear-track.test.cjs`, `tests/product-tour.test.cjs`; added browser harness: `scripts/verify-phase-one.mjs`.

Byte comparison confirmed `Simulator.tsx`, `DualReality.tsx`, `Safety.tsx`, `FAQ.tsx` and `FinalCTA.tsx` (including Footer) unchanged. No changes to `platform/`, protected `omen-landing/`, package manifests/lockfiles or root configuration. `user_redesign_spec.md` was left alone. Entire Daylight project remains untracked as it was before implementation; do not mistake the whole directory for this change set when staging later.

## Verification evidence
| Command / check | Observed result |
| --- | --- |
| `npm run typecheck` | Exit 0, `tsc --noEmit` |
| `node --test tests/*.test.cjs` | Exit 0; `tests 31`, `pass 31`, `fail 0`; all 22 baseline tests retained plus six track and three Tour tests |
| `npm run build` | Exit 0; TypeScript and Vite production bundling successful |
| `node scripts/verify-phase-one.mjs /private/tmp/omen-phase1-qa` | Exit 0; 85 browser checks, 25 screenshots; no recorded runtime exceptions |
| `git diff --check` | Exit 0; untracked source additionally reviewed against preserved baseline |
| Lint | No lint script/configured linter in this package; no lint success claimed and no dependency installed to invent one |

The track tests cover multiple simulated full cycles, large drags in both directions, constant velocity, independent pause reasons, resume without accumulated-time jumps, resize bounds, reduced-motion manual movement and disposal. Tour tests cover selected-state synchronization, clipboard success/denial, local controls, trimmed chat and reaction cleanup.

## Visual and browser QA
Fresh isolated headless Chrome, using the intended `http://127.0.0.1:5175/` Vite source. Source identity checked from the rendered Phase 1 markup. No service worker registered. The original browser capture issue was bypassed using the project's existing CDP capture approach, expanded into a local-only repeatable QA harness. Browser emulation is not physical-device testing.

Passed matrix: **1440×900, 1280×800, 1024×768, 768×1024, 390×844, 320×740**. Checked header clearance, document overflow, real centered desktop navigation, mobile disclosure/Escape/focus, all four feature states and stable window height at every size. Desktop/mobile screenshots additionally cover Nightfall and Lights On restoration.

Interactions checked in rendered Chrome: autoplay, hover pause, mouse drag, touch drag, offscreen suspension, manual pause, keyboard movement, reduced-motion autoplay suppression, local mic/camera toggles, message sending and reaction removal. Clipboard success and denial are deliberately mocked in browser tests; actual operating-system clipboard permission behavior is not certified.

Captured images were actually opened and reviewed, including desktop/laptop Hero, mobile Hero, tablet Tour, all four desktop Tour previews, mobile chat/screen previews, mobile selectors, Nightfall Hero/Tour and the unchanged Simulator boundary. Review found an empty strip below the desktop toolbar; fixed by allowing the scene to fill its frame. Card captions were shortened to single concise lines. Final screenshots reflect the corrected layout.

Artifacts (outside repository): `/private/tmp/omen-phase1-qa/report.json`, `hero-{width}.png`, `tour-1440-state-{0..3}.png`, `tour-390-state-{0..3}.png`, `tour-selectors-{320,390}.png`, `nightfall-{hero,tour}-{1440,390}.png`, `excluded-simulator-regression.png`. These are temporary QA artifacts, not files to commit.

Initial extended browser QA had two harness failures: malformed escaped selectors and mouse events dispatched without a realistic frame interval. Corrected the selectors and event timing; event trace confirmed normal pointerdown/move/up delivery and subsequent full run passed. No application defect was hidden by deleting tests.

## Limits and deliberate decisions
- The six originally referenced screenshots were never available. No visual comparison against them is claimed; design was evaluated against the running baseline and approved written requirements.
- Cross-browser Safari/Firefox, physical phones and a formal automated accessibility audit were not run. Keyboard semantics, focus, reduced motion and responsive layout were checked as described.
- Existing CTA destination `#join` is preserved; this landing prototype does not create a real meeting. Meeting functionality and routes were not changed.
- Historical image licensing remains a provenance limitation. The three existing distinct portraits were reused; no new generated stock photography or blurry UI asset was introduced.
- Existing excluded sections retain their own typography, copy and visuals, including any pre-existing unsupported claims. Phase 2 was not started.

## Recommended atomic commits — suggestions only
1. `docs: record approved landing phase one scope and verification`
2. `refactor(landing): establish premium design foundation and navigation`
3. `feat(landing): refine hero and linear feature showcase`
4. `refactor(landing): polish product tour interactions`
5. `test(landing): cover motion lifecycle and responsive product interactions`

Inspect the untracked project against the preserved baseline before staging; no Git staging or commit authorization was granted.
