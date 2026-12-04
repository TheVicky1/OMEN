# Phase 3 test plan

## Baseline
`npm run typecheck`, `node --test tests/*.test.cjs`, `npm run build` in `omen-landing-light/`: observed exit 0 before production changes; 39 tests. No configured lint command. Preserve existing tests.

## Focused automated checks
- Tour selected feature/preview synchronization, local mic/camera/chat/reactions and clipboard feedback continue working. Existing tests remain meaningful.
- FAQ starts closed, opens/closes correct answer, updates expanded/controls relationships and permits keyboard operation. Focus remains predictable.
- CTA URL helper: valid HTTP(S), invalid scheme/malformed setting, development default and absent production setting. Never present a generated room when no real action occurred.
- Source/content checks where useful: no fake email success, telemetry, 50ms/4K/unlimited guarantees. Prefer interaction tests over tests that mirror CSS.

## Browser interactions and screenshots
Use fresh isolated Chromium/CDP against verified current Vite source. At 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 320×740 inspect:
1. Tour heading/support form one centered block; select every feature, capture representative states, assert stable window bounds and no scroll jumps. Inspect warm active treatment and invitation composition.
2. Privacy panel/rows balance, readable wrapping and responsive stacking; no unnecessary badges or clipped content.
3. FAQ closed/expanded, pointer and Enter/Space operation, visible focus, readable answer widths and no overflow.
4. CTA and footer in desktop/mobile compositions; actual destination reaches platform home when available. Test unavailable configuration honestly if platform cannot be reached.
5. Relevant Nightfall adaptations, reduced motion, anchor header clearance and all section boundaries. Capture and actually open representative images.

## Regression and reporting
Run unchanged Phase 1/Phase 2 checks where applicable; update only assertions intentionally affected by approved Tour changes, explaining why. Review the whole rendered page for compatibility, without redesigning earlier sections. Compare untouched source byte-for-byte against Phase 3 baseline. Report actual command exits/counts and visual limitations (Chromium emulation is not physical-device or Safari/Firefox coverage). Do not claim lint, live-media or unavailable reference screenshot comparison.
