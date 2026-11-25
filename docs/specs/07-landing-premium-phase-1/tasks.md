# Phase 1 tasks

Status: explicitly approved by user on 2026-11-24; implementation complete, with verification limits recorded in implementation-report.md.

- [x] TASK-01A: Inspect workspace, component code, theme wiring, tokens, assets and tests; record source audit and baseline evidence in audit.md.
- [x] TASK-01B: Complete baseline browser visual audit; obtain referenced screenshots if available. Fresh isolated headless Chrome captures now work; six original screenshots remain unavailable.
- [x] TASK-02: Obtain explicit approval of these specs; create safe `feat/landing-premium-phase-1` branch without overwriting untracked work. Do not commit/push.
- [x] TASK-03: Introduce scoped tokens and rebuild responsive navbar. Preserve anchors/theme behavior; verify keyboard/mobile menu and header offsets. Typecheck and inspect screenshots.
- [x] TASK-04: Refine hero hierarchy and remove redundant hero ribbon/ticker mount; rebuild concise flat tiles and one carousel motion lifecycle. Add focused motion/cleanup tests. Verify seamless wrap, drag, pause, offscreen/reduced motion, narrow screens and both themes.
- [x] TASK-05: Refine ProductShowcase proportions, four feature states, typography and working local controls. Correct unsupported claims; add meaningful selector/clipboard/cleanup coverage. Verify stable dimensions and keyboard operation.
- [x] TASK-06: Run full baseline suite, typecheck, build and relevant new tests. Run lint only if configured; report absence. Review screenshots across specified matrix and all tour states; fix observed defects.
- [x] TASK-07: Inspect excluded sections for shared-style regressions, review diff/scope, update progress/changelog and provide verification artifacts plus atomic commit recommendations. No commit, push, PR or deploy.

Dependencies: 03 follows 02; 04 follows 03; 05 follows 03; 06 follows 04/05; 07 follows 06. A task is not complete without observed command/browser evidence appropriate to its acceptance criteria.
