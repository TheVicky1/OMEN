# Cinematic opening — test plan

Status: Approved. Automated tests and targeted real browser checks executed; see verification.md for actual coverage and untested cases.

## Automated verification
Test state transitions, duplicate Enter/end/error/skip idempotency, one hero finalization, storage exceptions and session refresh. Verify original asset hash, all twelve decoded frame dimensions, exact chronological order and 350 ms durations. Test readiness/error/watchdog handling, stalled-media time freezing, hidden-tab pause/resume, Strict Mode cleanup, replay, unmount, reduced-motion changes and immediate sound cancellation. Check one active clock/media instance and zero intro listeners, timers or audio after terminal paths. Preserve the existing lifecycle regression suite.

## Browser scenarios
Test entry, playback/end, skip before/during playback and transition, sound disabled and toggled during attack, slow/offline/missing/corrupt media, unsupported codec, autoplay rejection, buffering, visibility changes, resizing, replay and session refresh. Failures must reveal usable hero within the bounded watchdog. Verify Escape, keyboard controls, focus handoff, hidden hero inertness and reduced-motion bypass. Confirm navbar sticky/mobile behavior, CTA destinations, section anchors and unaffected direct meeting access.

Inspect Chromium, WebKit and Firefox where available, recording actual engines tested. Use mobile 320×568 and 390×844, tablet 768×1024, laptop 1366×768, desktop 1440×900 and ultrawide 2560×1080. Require preserved face/hands, aspect ratio, accessible controls and no overflow or overlapping navigation.

## Visual and performance evidence
Capture actual browser darkness, eyes, face, shoulders, head tilt, anticipation, first reach, mid-lunge, near hand, occlusion, interference, initial reveal and completed hero/navbar. The sparse reference does not contain every requested distinct stage: report missing stages honestly. Compare against the decoded contact sheet and inspect complete playback; no CSS character zooms, unrelated imagery or duplicate interference. Report prototype cadence separately from production motion quality. Final master needs anatomy, identity, articulation, perspective and frame-by-frame review.

Record actual network bytes, frame pacing, decoding/long-task observations and post-completion resource activity. Do not infer smoothness from absence of console errors. Report untested engines and unavailable recording capabilities.

## Commands
Inside omen-landing run existing `node --test tests/effect-lifecycle.test.cjs`, added meaningful state/lifecycle tests, `npm run typecheck` and `npm run build`. Record exit codes. No lint, Vitest or Playwright scripts currently exist; document any approved test dependency additions. Review diff whitespace and preserve teammate edits.

Baseline: node lifecycle tests 5/5 passed (exit 0); typecheck failed TS6133 unused AnimatePresence (exit 2). No successful production build or browser compatibility claim.
