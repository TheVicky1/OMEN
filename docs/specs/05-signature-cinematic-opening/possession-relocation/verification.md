# User-requested relocation to Trigger full possession

The user explicitly requested removal of the animation from the beginning and playback only after clicking the simulator's Trigger full possession button. This focused relocation supersedes the earlier opening-entry/session/replay requirements. No animation asset or visual treatment was changed.

- App initializes with the normal hero visible and no cinematic overlay. Hero Replay opening action removed.
- Simulator's full-possession action clears previous demo effects and launches the existing video through App. Its earlier static-face scare and 14-second effect timeline were removed from this button; individual demo controls remain available.
- Cinematic autoStart begins loading/playback directly without another Enter dialog. Controls now say Skip animation and possession sound. Reduced motion bypasses the lunge.
- The underlying landing content remains inert during playback; ambient effects are suspended. Completion, skip and failure restore the simulator, focus the initiating button without scrolling, and retain the sound choice. No window.scrollTo call remains in this flow.
- Actual fresh browser load: intro layer count 0, normal hero and navigation visible.
- Actual button click: OMEN possession encounter dialog, `/cinematic/approved/omen-interpolated.mp4`, paused=false, no second entry gate.
- Skip restores Trigger full possession focus, empty body overflow, zero intro overlays, and the existing simulator scroll position (1322.5 in that run).
- A second full run completed normally and returned focus to Trigger full possession with overlay count 0, remaining in the simulator (scrollY 1256.5 after the latest hot reload). Screenshot: simulator-restored.jpg.
- Added an actual component lifecycle test for immediate button-triggered playback and Escape cleanup. Existing reference-video, reduced-motion, media-time audio and cancellation regressions remain in the suite.

No commits, deployments or platform changes. Existing animation quality/source limitations are unchanged by this relocation.

Final checks: `node --test tests/*.test.cjs` exit 0 (22 tests, 22 passed, 0 failed); `npm run build` exit 0 (`tsc --noEmit` and Vite, built in 3.76 s); `git diff --check` exit 0.
