# Signature cinematic opening — implementation tasks

Status: User explicitly approved implementation on 2026-11-20. Reference prototype implemented; production master and broader verification remain pending.

- [x] TASK-01 — Audit repository, exact GIF frames/timing, capabilities and baseline. Evidence in design.md; source remains unchanged.
- [x] TASK-02 — Approval checkpoint. Review requirements/design/tasks/test plan before production code.
- [x] TASK-03 — Prepare faithful prototype assets and playback adapter. Depends TASK-02. Preserve source hash, all 12 frames and 350 ms durations; no interpolation. Verify dimensions, timing, disposal and first/last frame parity.
- [x] TASK-04 — Implement state reducer, readiness, session policy, cancellation and watchdogs. Depends TASK-03. One playback/finalizer; storage failure and Strict Mode safe. Add reducer/lifecycle regression tests and typecheck.
- [x] TASK-05 — Integrate viewport entry, skip, mute, visibility and reduced motion. Depends TASK-04. Replace disconnected static-PNG opening path, suppress competing ambient effects; no permanently blocking overlay. Verify skip/error/stall/unmount cases.
- [x] TASK-06 — Add scoped synchronized prototype sound and video adapter. Depends TASK-05. Stop active audio on mute/skip/error/unmount; audio failure does not block site; production media swap changes no orchestration. Test cue cancellation and stalls.
- [x] TASK-07 — Coordinate hero/navbar reveal and responsive layout. Depends TASK-05. Preserve existing section links, grid-centered navigation, deliberate replay, controls and text visible across supported viewports. Test keyboard/mobile/sticky states.
- [/] TASK-08 — Browser functional, visual and performance verification. Depends TASK-06 and TASK-07. Capture actual milestones, slow/missing media and reduced-motion cases; inspect full playback and report sparse prototype cadence candidly.
- [x] TASK-09 — Run lifecycle suite, added tests, tsc --noEmit and production build; run lint only if configured. Review diff against existing edits; update progress/changelog/decisions and report exit codes, screenshots and limitations.
- [ ] TASK-10 — Integrate and verify final continuous-motion master. Depends external production asset. Inspect anatomy/identity/movement, real browser frame pacing, audio sync and all acceptance criteria. Until then status remains prototype, not production visually complete.

TASK-08 evidence and remaining coverage are recorded in verification.md. TASK-10 is an unresolved external production asset dependency, not completed.

No commit/push/merge/deploy/publish is authorized. Suggested later commit message: `feat(landing): integrate faithful cinematic intro playback and hero reveal`.

## User-requested smoothness and intensity correction
- [x] Reproduced the cause: 12 original poses held for 350 ms remain visibly stepped regardless of a requestAnimationFrame wrapper.
- [x] Tested and rejected conventional flow interpolation with hand ghosting; obtained and tested official RIFE v4.6 GPU inference locally.
- [x] Rendered a graded 60 fps H.264 reference derivative, preserving original key-pose timestamps and unmodified GIF; inspected intermediate frames.
- [x] Switched default playback to referenceVideo, with scoped audio following actual media time; kept production master audio ownership separate.
- [x] Verified real browser video playback, brighter foreground hand/face, portrait framing, sound toggles, skip and media/scroll cleanup; 21 automated tests and build pass.
- [ ] A newly authored continuous-motion 3D/cinematic master remains a separate unresolved production asset. No source-resolution or real-3D claim is made for interpolation.

## User-requested relocation to simulator
- [x] Remove all initial-visit cinematic mounting and the hero replay action.
- [x] Replace the simulator's old full-possession sequence with the existing smooth video, launched directly by Trigger full possession.
- [x] Preserve scroll position, return focus to the triggering button, restore selected sound preference, and retain skip/Escape/reduced-motion/failure cleanup.
- [x] Add an automatic-start lifecycle regression; verify fresh landing, button launch, skip and successful completion in the actual browser. Evidence: possession-relocation/verification.md.
