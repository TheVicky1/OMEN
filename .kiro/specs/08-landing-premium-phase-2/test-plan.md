# Phase 2 test plan

Baseline: `npm run typecheck` exit 0; `node --test tests/*.test.cjs` 31/31 pass, exit 0. No lint script configured.

Simulator: device state indicators; stable geometry during mute/camera/share; screen preview is accurately labelled; copy resolve/reject/unavailable paths; bounded reaction count and cleanup; trimmed bounded chat; drawer exclusivity, focus trap/Escape/return focus; no page scroll caused by chat; editable explicitly simulated host preferences; Nightfall callback is user initiated; leaving/rejoining resets demo, cancels timers and preserves global theme.

Universe: three unique source portraits, one central motif, normalized nonoverlapping geometry at six sizes; entry triggers once upon intersection, settles without loops; reverse scroll does not replay; reduced motion static display. No invented locations/latency/topology claims.

Run Node component tests and entire suite; typecheck and production build. Browser Chromium at 1440×900, 1280×800, 1024×768, 768×1024, 390×844, 320×740: screenshots of meeting resting/chat/host/share/left states and Universe; check overflow, heading clearance, controls and captions. Nightfall Simulator and unchanged Phase 1 QA. Clipboard results use explicitly documented test mocks; no real media permission testing needed because this is a local demo.

Compare Phase 1 source/style bytes and excluded components against `/private/tmp/omen-phase2-baseline/`. Review actual rendered PNGs; report exact limitations, no fabricated premium/visual sign-off.
