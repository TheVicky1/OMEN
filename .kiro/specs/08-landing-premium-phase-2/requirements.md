# Phase 2 requirements

Status: user authorized audit/specification followed directly by implementation, 2026-11-24. This explicit authorization satisfies the approval gate; no broader scope is authorized.

## Objective and boundaries
Refine only the local Daylight project's Live Simulator (`Simulator.tsx`, `#experience`) and Connection Universe (`DualReality.tsx`, `#realities`). Preserve Phase 1, all routes/anchors, global theme callback, actual media/backend architecture and excluded sections. No deployment or Git publication.

## User stories and functionality
- Visitors can operate a clearly identified local meeting demo: microphone/camera state, screen-share preview, invite copy, contextual chat, bounded reactions, host preferences, leave/rejoin, and the existing user-triggered Nightfall callback.
- Visitors understand that portraits and media settings are simulated; no camera/mic/share permissions or real meetings are invented. Invitation copy identifies an example link and reports failure honestly.
- Chat/host controls open contextually without permanently shrinking the grid. Panels are keyboard accessible, support Escape and restore focus. Device/reaction interactions preserve stable geometry.
- Universe communicates “Better Together.” / “One link. Everyone together.” through three distinct, consistently named portraits, a substantial central connection motif and one purposeful geometric structure. Remove topology modes, fake telemetry and perpetual orbit/parallax.
- Entry choreography runs once, settles, respects reduced motion, and does not restart or consume frame loops when offscreen.

## Acceptance / edge cases
Use unchanged Phase 1 typography, tokens and shared classes. Compact headings, readable controls, 44px touch targets, no false network/resolution/privacy guarantees, no decorative controls. Distinct scene structures: functional application vs editorial social composition.

Verify 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and narrow 320px layout. No overflow, portrait/caption collisions, stuck drawers, focus loss, uncontrolled reactions, false clipboard success or callbacks after unmount. Preserve 31 baseline tests and Phase 1 source bytes; typecheck/build pass. Browser screenshots and actual interactions are required where available; report cross-browser/asset-provenance limits.
