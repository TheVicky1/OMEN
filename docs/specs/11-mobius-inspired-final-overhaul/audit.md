# Current OMEN audit and visual defect log

Fresh Git inspection: branch `feat/landing-premium-phase-2`, HEADd40ceea, no upstream. `omen-landing-light/`, specs07–10 and `user_redesign_spec.md` remain untracked; docs PROGRESS/CHANGELOG/spec index have pre-existing edits. Local `main` reports behind3 against its cached upstream; no remote fetch/merge performed and remote freshness is not claimed. Existing feature branches inspected without switching. Protected `omen-landing/` and `platform/` untouched.

Phase1 and Phase2 implementations exist. Phase3 is specification-only; no implementation report exists. Structural Checkpoint A is complete; B/C remain unimplemented. Earlier approval does not approve this new whole-site specification.

Stack: React18, Vite6, TypeScript, Tailwind3.4, Framer Motion11, Lucide, local Geist/Instrument Serif and additional legacy font families.40 automated Node tests use TypeScript VM/component/lifecycle harnesses. No lint script. Fresh `npm run typecheck`, `node --test tests/*.test.cjs`, `npm run build`: exit0;40 passed,0 failed. This is a baseline, not new-overhaul validation.

Fresh actual local renders on verified Vite port5176:16 screenshots at1440×900 and390×844 in `/private/tmp/omen-overhaul-baseline/`; no recorded runtime exceptions or document overflow. Desktop total page5285px, phone5814px. Section heights desktop/mobile: Hero844/788, Tour671/881, Simulator891/807, Universe625/740, Privacy710/1019, FAQ850/859, CTA572/526 (rounded). These measurements describe density; they are not universal target heights. Representative screenshots were opened for Hero, Universe, Privacy, mobile FAQ and closing/footer, supplemented by already inspected Checkpoint A Tour states.

| Priority | Observed defect / source evidence | Resolution requirement |
| --- | --- | --- |
| Critical | Final CTA reports a generated room after email regex validation; no room action | Honest platform handoff; remove false success and unused email capture |
| High | FAQ asserts under50ms, universal compatibility, unlimited free use,4K/system audio and P2P/absolute privacy; actual platform uses SFU | Replace with source-verified concise claims; preserve consent and limitations |
| High | Upper sections use scoped Geist/serif and solid neutral surfaces, lower sections revert to uppercase decorative serif/glass/room photos | One typography/surface/grid system; remove legacy treatment from migrated landing sections |
| High | Hero features repeat full portrait/UI miniatures before Tour and Simulator | One image-led hero; remove redundant strip mount; preserve linear controller/tests if utility retained |
| High | Universe portrait elements have much less visual weight than its625–740px section; large gaps dominate | Compact contiguous media composition; eliminate network paths and oversized scene canvas |
| High | Privacy phone section exceeds1000px, with badges, deep shadow, dense technical copy and all-serif feature titles | Preserve split concept, improve typography/row density and remove redundant decoration |
| High | FAQ/closing show washed-out room photography under translucent content; footer has fabricated service status | Intentional readable surfaces and truthful footer content |
| High | Asset preparation script duplicates face files under different legacy names; only three480px portraits have known source URLs; full historical provenance incomplete | Canonical identities, asset manifest and source/rights gate; no enlargement beyond quality |
| Minor | Multiple phase styles coexist with dead Tour frame rules and global font utilities | Remove obsolete landing-only rules incrementally, with source/browser regressions |
| Minor | CinematicBackdrop schedules a scroll RAF without retaining/canceling its handle; loads background scene stack despite opaque new sections | Local presentation lifecycle/load audit; preserve Nightfall behavior and verify cleanup |

No new-overhaul visual defects are marked resolved before implementation. After every milestone add screenshot-specific defects, severity, correction and retest evidence here. Critical/high items block final completion; no claim that tests alone resolve visual quality.
