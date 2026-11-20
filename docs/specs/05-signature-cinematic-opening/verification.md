# Cinematic opening — initial implementation checkpoint

**Superseded playback:** the user subsequently rejected the sparse cadence. See [motion-revision/verification.md](motion-revision/verification.md) for the delivered 60 fps neural-interpolated video and stronger grade. This file records the earlier prototype checkpoint.

Date: 2026-11-20. User explicitly approved the technical specifications before implementation. Status: **faithful reference integration prototype implemented; continuous-motion production acceptance remains unmet**.

## What changed
- The active opening no longer switches separate eyes/entity/hand PNG layers or scales those layers to imitate an attack. OmenOpeningSequence now renders the approved twelve original poses from a lossless atlas. Legacy PNG files and the old disconnected Gate file were retained to avoid deleting unrelated assets; neither is used by this intro.
- One playback lifecycle owns asset loading, visible-time playback, corruption completion, 600 ms hero reveal, skip, sound, watchdogs and cancellation. Canvas redraws only on frame changes; the single animation callback stops on completion/unmount. No independent phase timers drive the character.
- Entry provides disclosure, deliberate start, skip and optional sound. Escape, reduced motion, media failure and bounded loading/stall failure release the site. Storage exceptions do not block it. Replays require a deliberate action.
- ProductionVideo in the manifest switches to one native playsInline video. Its currentTime and ended/error events govern the lifecycle; embedded audio supersedes synthesis. No real production master is supplied or claimed.
- App prepares the landing content behind a hidden/inert layer, reveals it beneath the fading final frame, and mounts competing ambient effects only after completion. Hero focus does not scroll the page away from its composition. Navigation uses grid columns and collapses before its desktop groups collide.
- Sound is scoped to one intro and stops on skip/failure/unmount. Muting sets the output gain to zero immediately. Stale cues are discarded after slow frames to avoid stacked impacts. Existing ambient cue output now mutes with its control, and navbar sound state subscribes to preference updates.

## Exact asset verification
Original GIF SHA-256 is unchanged: `fe9b7c23f437be282ff3976833d8cf8cfa756fa6fc744c9ef8c847245e63e0d4`. GIF: 358×358, twelve frames at 350 ms each, 4.2 seconds, 363,571 bytes. No audio. Its existing last frame already contains crimson corruption.

Lossless atlas: 1432×1074, 286,624 bytes. Python/Pillow verification compared every RGB pixel of all twelve cells with the corresponding decoded GIF frame composited over #030301: **all match exactly**. The offline reconstruction utility verifies source hash, frame count, dimensions and durations before writing the atlas.

## Automated evidence
Executed in omen-landing:
- `node --test tests/*.test.cjs`: **exit 0**, `tests 18`, `pass 18`, `fail 0`.
- `npm run typecheck`: **exit 0**, `tsc --noEmit`.
- Final `npm run build`: **exit 0**, `tsc --noEmit && vite build`, `1970 modules transformed`, `built in 6.56s`.
- `git diff --check`: **exit 0**.
- Atlas comparison: `PASS: all 12 atlas cells exactly match decoded source pixels, no lossy changes.`

Tests exercise the real component effects through the repository's existing deterministic TypeScript/React VM harness: one clock through loading/playing/reveal; terminal idempotency; hidden-tab freeze/resume; Escape/audio cleanup; failed manifest; eight-second loading watchdog; reduced-motion bypass; storage denial; precise frame boundaries; source integrity; active sound mute/close and stale-cue suppression. The existing five effect lifecycle tests also remain passing.

A reduced-motion test exposed a terminal-state playback guard issue during implementation; the active lifecycle now explicitly accepts only loading/playing/revealing. No timing loop starts for skipped/completed/failed states.

No lint script is configured; no lint pass is claimed. No new npm dependencies were added.

## Actual browser verification
Used the available in-app browser against the Vite development server under React Strict Mode. Captured a complete progression twice, including an initial 180-capture sequence and a final 190-capture sequence. The latter observed 134 playing snapshots, 12 revealing snapshots and 44 hero snapshots. These counts describe the test captures, **not animation frame rate**.

Inspected captured eyes, emerging face, shoulders, tilt, first reaching hand, larger foreground hand, near lens occlusion, existing crimson interference, and hero/nav reveal. See browser/playback-contact-sheet.jpg and selected browser/sequence-*.jpg. Final settled layout: browser/final-hero.jpg. No separate pure-black lead-in or interpolated anticipation movement was fabricated; these are absent from the source. The character identity is preserved, but the original 350 ms pose holds are visibly stepped. This does not satisfy smooth production motion.

Verified via visible browser interactions:
- Initial disclosure and deliberate entry; successful full playback and final hero reveal.
- Repeated deliberate replay; refresh after completion bypasses intro.
- Skip on entry; skip during playback; Escape during playback.
- Sound on/off controls during playback, with correct pressed/label state. Perceptual audio quality and audiovisual latency were not instrumented.
- Missing/undecodable configured production video immediately recovers to the hero. A temporary missing-video manifest used for this test was restored; productionVideo is null in the delivered manifest.
- Mobile menu opens, its Experience link navigates to #experience, home navigation works, and desktop link groups remain aligned.
- Actual captured layouts include 1200×750 desktop, 325×703 portrait and 760×721 default. Browser viewport overrides did not consistently correspond to requested screenshot pixels, so unconfirmed laptop/ultrawide dimensions are not claimed as covered.
- DOM inspection after skip: intro layers 0, intro canvases 0, intro videos 0, body overflow restored to empty, horizontal overflow false.

During one replay attempt an existing ambient skull event intercepted the interaction before the intro started; dismissing it with Escape allowed replay. Ambient effects are unmounted throughout the actual intro. Broader ambient design is unchanged.

## Performance and compatibility limits
The atlas is a single approximately 280 KiB decode rather than twelve network image requests. The original GIF is preserved for provenance and is not referenced for runtime loading. Canvas draw calls occur only when the displayed reference frame changes. Tests confirm clock cancellation; real DOM checks confirm media layers are removed after skip. Build output: JS 368.60 kB / gzip 116.05 kB, CSS 64.84 kB / gzip 12.53 kB for the entire existing landing bundle.

These are asset/build measurements and targeted lifecycle observations, not a browser CPU/GPU/frame-time benchmark. The browser inspection surface did not expose performance resource entries. No comprehensive frame-time, long-task, network-throttle or CPU trace is claimed. Independent Firefox/WebKit testing, every requested viewport, browser recording export, every transition-time skip, real codec success and genuine production-video sync remain pending. Reduced motion, tab visibility and watchdogs were exercised in automated lifecycle tests, not through browser preference/network emulation.

## Files and boundaries
Source: src/App.tsx; components/OmenOpeningSequence.tsx, Hero.tsx, Navbar.tsx; cinematic/playback.ts and sound.ts; hooks/audio.ts; styles/index.css (all inside omen-landing).
Assets/utilities: public/cinematic/approved/{reference.gif,frames.webp,media.json,README.md}; scripts/prepare-cinematic.py.
Tests: tests/cinematic.test.cjs, cinematic-lifecycle.test.cjs, cinematic-sound.test.cjs; existing effect-lifecycle suite preserved.
Docs: specification directory, spec index, PROGRESS.md, CHANGELOG.md and DECISIONS.md.

Four landing source files were already modified when work began; changes were integrated without reset. No platform, backend, root configuration, meeting routes, credentials or hosting configuration was modified. Direct meeting functionality was not browser-tested because the supplied workspace's platform is not an implemented running meeting app. Existing early-access and experience destinations remain in place. No commit, push, merge, deployment or publication occurred.

## Remaining production dependency
Supply the approximately five-second, properly composed 1920×1080, 24–30 distinct fps MP4/WebM master and original/licensed synchronized audio described in design.md. The current environment cannot produce that master with the available tools. Repeating or blending these twelve frames cannot meet the required physical movement standard. Configuration and replacement instructions are in public/cinematic/approved/README.md. Production visual sign-off must remain open until that video passes anatomy, identity, perspective, motion and browser acceptance checks.

Recommended commit message once authorized: `feat(landing): integrate faithful cinematic intro playback and hero reveal`.
