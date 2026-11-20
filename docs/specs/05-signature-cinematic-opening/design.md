# Signature cinematic opening — design and audit

Status: Approved and implemented as a faithful reference prototype. Initial audit date: 2026-11-20. See verification.md for implementation evidence and remaining production dependency.

## Exact media audit
- Source: `/Users/harshitagupta/Downloads/Ghostly Hag Jump-Scare Animation (1).gif`.
- SHA-256: `fe9b7c23f437be282ff3976833d8cf8cfa756fa6fc744c9ef8c847245e63e0d4`.
- GIF89a; 363,571 bytes; 358 × 358 logical canvas and full frame extents; 1:1 aspect.
- Exactly 12 frames, indexed 0–11, each 350 ms; total 4,200 ms; approximately 2.857 distinct frames/second. Infinite loop metadata (`loop=0`); disposal method 2 on every frame.
- GIF indexed-palette/LZW compression, 256-entry initial palette; transparency index 255. Initial decoded corner pixels `(3,3,1)`, nearly black. Palette background index 255 resolves to `(115,73,62)` but is transparent: do not confuse this palette entry with the visible scene background.
- Genuine animated file, not a static 4×3 spritesheet. The audit contact sheet arranges its decoded frames in four columns and three rows solely for inspection. Never crop that sheet as the original source.
- Source is unchanged. Contact sheet: `reference-contact-sheet.jpg`; timing/disposal audit: `reference-frame-metadata.json`.

## Frame review
| Frame | Start ms | Observed content |
| --- | ---: | --- |
| 0 | 0 | Almost black, faint eyes already visible; no wholly black lead-in |
| 1 | 350 | Face begins emerging |
| 2 | 700 | Face and hair more visible |
| 3 | 1050 | Shoulders and stained clothing |
| 4 | 1400 | Closer face, lowered head |
| 5 | 1750 | Tilt and threatening expression |
| 6 | 2100 | Leading hand enters foreground |
| 7 | 2450 | Spread fingers reach toward viewer |
| 8 | 2800 | Closer face and hand |
| 9 | 3150 | Hand dominates foreground |
| 10 | 3500 | Lens substantially occluded |
| 11 | 3850 | Crimson horizontal interference |

The character appears visually consistent across these twelve sampled poses. Low resolution, darkness and sparse sampling prevent certification of continuous motion, finger articulation or production anatomy. The reference ends with interference, not a separate black end frame. Use actual timings instead of forcing the brief's approximate five-second cues.

## Capability audit and production decision
Pillow 10.4.0 and Node/npm are available. FFmpeg, ffprobe, Blender and ImageMagick are absent from PATH. No exposed local motion-interpolation or rigged character pipeline was identified. Raster image generation cannot create a continuous cinematic video. Canva exposes a video capability, but querying its production guides returned a plan/trial restriction; no guide or generated video was available. Do not assume an eligible character-preserving generation workflow exists behind that restriction.

Select Option B for the exact reference integration and Option C for final production. No stock search or fabricated frames. A final cinematic master remains an external dependency.

## Repository findings and preservation
Branch at audit: `fix/purge-palace-restore-clean-ui`. Pre-existing modified files: App.tsx, Navbar.tsx, OmenOpeningSequence.tsx, hooks/audio.ts, all under omen-landing/src. Preserve and adapt their work; no reset or blanket replacement.
- OmenOpeningSequence.tsx: separate PNG substitutions, scaling attack, floating red pupils, fixed timers, duplicate skip/completion callbacks, no authoritative media clock; not mounted by App.
- App.tsx: separate Gate, immediate ambient effects after full entry, no coordinated cinematic reveal; body overflow effect lacks restoration on unmount.
- Hero.tsx: independent recurring text/audio effect and unrelated decorative eyes; animation currently starts on mount.
- Navbar.tsx: absolutely centered links can collide with asymmetric side groups.
- audio.ts: synthesized global ambience/cues; no per-intro cancellation handle, muting ambience does not mute already scheduled cue sources. Requires scoped intro audio lifecycle.
- Package scripts offer typecheck/build but no lint or Vitest/Playwright commands. Existing node lifecycle suite has five tests.

## Playback architecture
Keep App as the orchestration owner; consolidate duplicate entry gates into OmenCinematicIntro. Preserve the existing full/calm product preference independently from whether an intro was skipped. App owns terminal result and sound preference and enables ambient effects only after reveal.

Use a small discriminated-union state reducer and a media adapter emitting ready, progress, waiting, ended and error. For prototype, decode the exact GIF into full composited frames with original delays, package one original-frame atlas or bounded preloaded images, and render one canvas without interpolation or character transforms. Use one requestAnimationFrame clock accumulating only visible playback time; never use a looping img GIF whose playback cannot be paused or observed. Match background near-black and preserve aspect ratio; verify no rectangle or palette artifacts. Copy the original GIF unchanged into an attributed local asset directory for provenance.

Final video adapter uses one playsInline HTMLVideoElement with MP4/WebM sources, currentTime, ended/error/waiting/playing events and requestVideoFrameCallback where available (timeupdate fallback). Swapping adapters does not change entry, state, hero or sound controls. Do not create a video merely by duplicating reference frames.

Bound initial loading/start and stalled playback to 8 seconds without progress; reset watchdog on real progress, pause when document is hidden. One finalizer cancels callbacks/listeners/watchdogs, pauses/releases resources, stops scoped intro sound and reveals hero once. Normal reveal takes approximately 600 ms; skip/failure/reduced motion reveal immediately. Keep skip functional during decoding and transition.

Sound follows adapter progress and once-per-play cue crossing. Reference audio is absent. Use a short original restrained synthesized prototype track with cancellation and gain controls; label it prototype sound, not professional cinematic audio. Do not run existing uncancellable global cues during intro. Prefer muxed production audio master later. Pausing/muting cancels or suspends relevant nodes; resume must not replay past impacts.

## External production asset contract
Supply a 1920×1080 landscape master (or correctly composed equivalent), approximately five seconds at 24 or 30 distinct fps, exact supplied character identity, black environment and fixed eye-level camera. Preserve realistic hand perspective, consistent face/hair/clothing and natural occlusion. Include one dark crimson corruption ending followed by matching near-black. No logos, text, baked-in UI or unrelated backgrounds.
Deliver browser MP4 H.264/yuv420p with fast-start metadata; optional WebM VP9 companion. Provide an embedded original/licensed audio mix, a muted poster, exact duration and cue timestamps (manifestation, anticipation, attack, occlusion, interference, reveal-safe point). Aim for <=5 MB web delivery subject to visual QA, avoiding crushed shadow detail. No stretching the square reference, duplicated-frame smoothness claim or AI upscale quality claim.

## APIs, security and dependencies
No backend/API/LiveKit changes; no secrets. Self-host assets. Any decoder or test dependency needs a recorded rationale in docs/DECISIONS.md during approved implementation. Prefer standard browser playback; no rendering framework. Browser compatibility and smoothness remain unverified until browser testing.

## Baseline evidence
`npm run typecheck`: exit 2, TS6133 unused AnimatePresence in OmenOpeningSequence.tsx:2. `node --test tests/effect-lifecycle.test.cjs`: exit 0, 5/5 passing. Build would invoke the same failing typecheck; no successful build claimed. No current-page browser verification performed at specification checkpoint.

## User-requested motion and color correction — 2026-11-20
The user rejected the faithful 12-frame cadence and explicitly requested smooth video-like movement, stronger depth and more vibrant/intense color. This authorizes a focused correction of the approved opening, including reference-preserving interpolation and stronger grading. Original source remains unchanged. Earlier capability audit was incomplete: installed OpenCV 4.11 includes optical-flow algorithms and H.264 encoding. Initial DIS/DeepFlow trials are being visually reviewed; reject warped hands or duplicate features. Investigate the official RIFE inference utility for better occlusion handling. Preserve the original camera framing; do not use CSS zoom as the character attack. Interpolated reference derivatives must remain identified as such, not labeled as newly filmed/generated production masters.
