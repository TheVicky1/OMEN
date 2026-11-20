# Smoothness, depth perception and color correction

User feedback: the faithful GIF playback remained visibly stepped, with weak depth and subdued color. The user's correction explicitly requested smooth video-like movement and stronger/intense color. This checkpoint supersedes the earlier atlas-only default.

## Root cause and correction
The previous path displayed twelve poses for 350 ms each. A smooth browser clock could not change that underlying cadence. The corrected default is an actual H.264 video containing RIFE-generated intermediate movement, played by the existing native video adapter. There is no CSS scale attack or crossfade slideshow.

Installed OpenCV capabilities were missed in the initial environment audit. Tested DIS and DeepFlow interpolation first: both created visible hand ghosting/warping, so those outputs were rejected. Downloaded the official portable [RIFE ncnn Vulkan release](https://github.com/nihui/rife-ncnn-vulkan/releases/tag/20221029) into a temporary directory; used rife-v4.6 with temporal consistency averaging on the Apple M4 GPU. Sandboxed GPU access was unavailable; explicitly approved tool escalation enabled Metal access. The release's CPU path returned a corrupted sample and was rejected. No model/binary or neural runtime was added to the website dependencies.

## Delivered media
- Asset: `omen-landing/public/cinematic/approved/omen-interpolated.mp4`.
- H.264, 358×358, 60 fps, 252 frames, 4.2 seconds, 200,809 bytes.
- 211 distinct pre-encoding character frames. Every one of the eleven graded character key poses matches its source pixels exactly at 0.00, 0.35, 0.70, 1.05, 1.40, 1.75, 2.10, 2.45, 2.80, 3.15 and 3.50 seconds. The remaining frames retain the original final hand/corruption holds.
- The original corruption image is appended as a cut at 3.85 seconds; interpolation does not turn the character into interference.
- Grade: shadow-preserving midtone lift, 35% increased saturation, strengthened red definition. Skin, stained clothing and the foreground hand remain much more visible. Pure black is retained. Before/after: `color-before-after.jpg`, original at left and revised at right.
- Original GIF hash remains `fe9b7c23f437be282ff3976833d8cf8cfa756fa6fc744c9ef8c847245e63e0d4`.
- Video hash: `34a1d3a4058ecf1ae3c511703553ae3c9525b41c48b4a4760c54fabb70769292`.

The approaching hand has clearer foreground separation and continuous inferred travel, improving apparent depth. No real 3D geometry or new camera perspective is claimed. The output retains the source's 358-pixel detail, and newly inferred hand/face detail cannot be guaranteed to equal footage authored at full cinematic resolution. It is an improved neural-interpolated reference derivative, not the final newly authored cinematic master.

## Playback and regression coverage
Manifest referenceVideo now selects the interpolated clip by default. A future productionVideo still takes precedence. The reference clip uses scoped original synthesized audio keyed to video.currentTime; production footage uses embedded master audio. Skip, mute, hidden-tab handling, watchdogs, session policy and hero reveal remain shared. No extra corruption pass or competing timeline was added.

`node --test tests/*.test.cjs`: **exit 0**, 21 tests, 21 passed, 0 failed. New regression checks cover selection of the 60 fps asset, reference audio following actual video time instead of wall-clock time, no sparse canvas draws during video playback, and embedded production audio ownership. Prior state/lifecycle/audio/source-integrity tests remain passing.

`npm run build`: **exit 0**, including `tsc --noEmit`; 1970 modules transformed, built in 2.11 s. No new npm packages. Offline generation and decoded-file inspection verify 252 frames at exactly 60 fps and 4.2 seconds; key-pose and unique-frame checks guard against merely duplicating the GIF.

## Actual browser findings
Verified the site against the local Vite server, not only the video file. DOM inspection showed the active source `/cinematic/approved/omen-interpolated.mp4`, intrinsic dimensions 358×358, paused=false, and advancing actual media time. Captured the complete sequence into 190 screenshots: 113 playing, 14 revealing and 63 completed-hero observations. These capture counts are not a display-FPS measurement.

Inspected the head progression, hand approach and final corruption/reveal. Intermediate frames are visibly more continuous than the earlier 350 ms pose holds. The new grade reveals blood, hair, skin and hand detail instead of concealing most of the figure. See `intermediate-frame-review.jpg` and selected actual-browser images in `../browser-motion-revision/`.

Retested portrait playback at a DOM-confirmed 390×844 viewport; the video preserves its square content within black space. Sound enabled before entry, muted during playback and skipped successfully. After skip: intro layers 0, intro videos 0, body overflow restored to empty, horizontal overflow false. Browser viewport override was reset afterward. Final preview tab retained for the user.

The browser surface did not expose getVideoPlaybackQuality, so no measured display-FPS/dropped-frame claim is made. Independent cross-engine testing and a production-resolution 3D master remain outside verified coverage. Comparison of sampled frames cannot certify every inferred anatomical detail; inspect the provided complete video as the reviewable result.

## Reproducibility and scope
`omen-landing/scripts/build-smooth-cinematic.py` handles source hash/timing verification, grading, offline RIFE generation, key-pose equality, unique-frame assertions and H.264 encoding. ReferenceVideo configuration, component source selection, scoped reference audio and tests were updated. Existing site/meeting functionality and CTA destinations were preserved. No commit or deployment occurred.
