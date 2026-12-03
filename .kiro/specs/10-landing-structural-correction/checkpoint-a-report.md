# Checkpoint A — Product Tour correction

Implemented locally on 2026-11-25. Approval applies only to Checkpoint A. Checkpoints B and C have not been implemented.

## Delivered

The Product Tour is now a capability showcase rather than a second meeting application. One centered serif introduction and concise support lead into a warm, stable visual stage beside four compact selectors. Selected options use a restrained peach surface and thin border; no shared browser bar, meeting title or universal toolbar remains.

- **Instant Links:** focused invitation composition, selectable example address and real clipboard feedback. It explicitly states that the example does not create a meeting.
- **HD Video:** compact equal two-person portrait composition with local mic/camera controls. Distinct Maya/Devon identities use existing photographs. Only this Tour state contains portrait images.
- **Screen Sharing:** crisp frontend-rendered presentation with an itinerary; responsive arrangement preserves content without a terminal or full meeting dashboard. This is clearly labelled a preview.
- **Chat & Reactions:** focused conversation, trimmed/length-limited message submission, internally scrolling history and brief applause feedback. No participant sidebar. Existing timers/unmount cleanup remain.

All four states keep the same stage footprint: 392px desktop/tablet, 350px phone. Selectors move below the stage at tablet widths. The stage is visually and structurally different from the unchanged Live Simulator, which retains full meeting chrome, grid, toolbar and drawers. No camera/microphone permission requests or real meeting changes were introduced.

## Exact code/test files changed

Within `omen-landing-light/`:
1. `src/components/ProductShowcase.tsx` — focused state-specific markup; concise selector copy; removes shared ProductVisual/Participant dependency and universal meeting controls.
2. `src/styles/tour-discovery.css` — new Tour-only composition/responsive styles using existing `.p1` fonts, tokens, radii and motion. No shared Hero/Participant styling changes.
3. `tests/product-tour.test.cjs` — retains original interaction coverage, moves mic interaction into its Video state, adds assertions that universal meeting chrome is absent and portraits are restricted to Video.
4. `scripts/verify-tour-correction.mjs` — new isolated Chromium/CDP responsive, interaction and screenshot harness.
5. `scripts/verify-phase-one.mjs` — adapts old Tour selectors and control locations to the approved structure. Keeps Navbar/carousel assertions and equivalent Tour functional assertions.

Documentation updated: `.kiro/specs/10-landing-structural-correction/{design.md,tasks.md,checkpoint-a-report.md}`, `docs/PROGRESS.md`, `docs/CHANGELOG.md`, `.kiro/specs/README.md`.

No new raster assets, fonts, dependencies or configuration changes. Existing image-provenance limitations from Phase 2 remain; no new licensing claim is made. Existing legacy Tour CSS in phase-one.css was left untouched to avoid combining this checkpoint with shared stylesheet cleanup.

## Verification

- Baseline: typecheck, 39 tests and production build passed before source edits.
- Final: `npm run typecheck`, `node --test tests/*.test.cjs`, `npm run build` all exit 0. Actual test summary: `tests 40`, `pass 40`, `fail 0`. All 39 existing tests retained.
- Phase 1 regression: 85 browser checks passed, 25 screenshots, no runtime exceptions. Tour assertions were adapted because their old dashboard/toolbar targets were intentionally removed; no functional assertions were dropped.
- Phase 2 regression: 150 browser checks passed, 23 screenshots, no runtime exceptions; Simulator and Universe harness logic unchanged (temporary CDP port adjustment only).
- Tour-specific final browser run: 158 checks passed, 18 screenshots, no runtime exceptions; exit 0. Results are recorded in `/private/tmp/omen-tour-correction-qa/report.json`.
- `git diff --check` passed. Byte comparison against `/private/tmp/omen-checkpoint-a-baseline/src` confirms ProductShowcase.tsx is the only changed existing production source file; tour-discovery.css is the only new production source file. Simulator, Universe, Hero, Navbar, carousel, Privacy, FAQ, FinalCTA/Footer and App remain byte-for-byte unchanged.
- No configured lint command; lint success is not claimed.

Browser sizes: 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 320×740. Verified each feature, selected state, fixed stage dimensions, no scroll jump, page overflow, content bounds, distinct loaded portraits, local device toggles, chat submission/reaction expiry, copy success/denial, reduced motion and relevant Nightfall rendering. Chromium screenshots were actually opened for desktop invitation/video/presentation/chat, tablet chat, mobile video/presentation, narrow-mobile chat and mobile Nightfall. Full-section captures include selectors below the mobile fold.

Initial browser review found selector content stretching the stage wrapper beyond the visual, leaving a blank strip. Shortening repeated selector descriptions and fixing stage dimensions corrected it. Narrow-phone screenshot review also found a missing word space where a presentation heading line break was hidden; an explicit space fixes the responsive text flow. The initial new harness also had an escaped-selector syntax error; its JavaScript was corrected before the passing runs. This was a harness defect, not an ignored application failure. Added keyboard/hover checks also required complete CDP Enter key codes and waiting for the existing 160ms color transition before asserting final computed color; the focused follow-up passed all eight checks.

## Artifacts and limits

- Tour screenshots/report: `/private/tmp/omen-tour-correction-qa/` (`tour-{1440,768,390,320}-state-{0..3}.png`, `tour-nightfall-{1440,390}.png`).
- Navbar/Hero/carousel regression: `/private/tmp/omen-checkpoint-a-phase-one/`.
- Simulator/Universe regression: `/private/tmp/omen-checkpoint-a-regression/`.

The referenced user screenshots were not accessible; no comparison against them is claimed. Verification uses headless Chromium emulation, not Safari/Firefox or physical devices; no formal automated accessibility audit or real-media validation was performed. Clipboard permissions were mocked for deterministic success/failure checks. No known blocker was observed in the checked states; these limits remain.

Branch remains `feat/landing-premium-phase-2`. All pre-existing tracked/untracked work was preserved. Nothing staged, committed, pushed, merged, published or deployed. Local QA server is stopped after verification; pre-existing servers are left untouched.

Suggested atomic commits, not executed:
1. `refactor(landing): give product tour focused feature demonstrations`
2. `test(landing): verify discovery tour layouts and interactions`
3. `docs: record structural correction checkpoint a`

Stop here. Simulator and Universe structural corrections require separate approval.
