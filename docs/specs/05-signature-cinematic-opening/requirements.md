# Signature cinematic opening — requirements

Status: Explicitly approved by the user on 2026-11-20; reference prototype implemented. Creative direction is already approved. The user's reconstruction request explicitly authorizes landing-page work. No platform or root configuration changes are proposed.

## Problem and scope
The current opening substitutes static eyes, entity and hand PNGs, scales them with Framer Motion, and drives phases with independent timers. App.tsx never mounts that component and instead renders Gate. Reconstruct the landing opening using only the supplied entity, followed by the existing editorial hero and working navigation.

## Goals and non-goals
Deliver a faithful reference integration prototype with complete playback, sound, session, failure, accessibility and hero lifecycle. Production visual completion separately requires a genuine continuous-motion master. No unrelated photographs, stock replacements, synthesized character geometry, CSS character zooms, invented intermediate frames, or claimed resolution improvements. Preserve platform, existing CTA destinations, and unrelated teammate work. Do not commit, publish or deploy.

## User stories
- A first-time visitor can read a concise sudden-horror disclosure, enter deliberately, toggle sound, or skip immediately.
- A motion-sensitive visitor reaches the hero without the lunge or sudden ambient effects.
- A returning visitor reaches the site without an unsolicited repeat; replay is deliberate.
- A visitor with unavailable media still reaches the functional website promptly.

## Functional requirements
1. One fixed viewport overlay, one active playback and one authoritative timeline. Hero is prepared underneath but hidden/inert during intro; navbar and ambient horror cannot compete.
2. Use exact GIF frame order and 350 ms durations. Preserve 1:1 geometry using contain and matching negative space; retain face and hands on mobile and ultrawide screens.
3. Entry contains subtle OMEN, disclosure, Enter OMEN, Skip Intro and sound control. Escape skips during every active state. No browser fullscreen or input trap.
4. States: idle, loading, awaiting-entry, playing, transitioning, revealing, completed, skipped, failed. Terminal handling is idempotent. All terminal paths release media, audio, animation callbacks, watchdogs and scroll locks.
5. Session storage access is guarded; completion and skip suppress ordinary replay. Reduced motion and calm mode bypass attack. Existing direct application/meeting routes remain outside landing interception.
6. Hidden tab pauses media and intro audio; return resumes from the same position without replaying past cues. Stalls pause dependent effects. Load/start/stall watchdogs reveal the hero rather than trapping users.
7. Reference already includes final interference: do not add a second corruption pass. Reveal follows actual final-frame completion, then restrained black-to-hero transition.
8. Sound defaults off and starts only following a gesture. Muting must stop active intro sound immediately. No release sound on skip. Ambient sound resumes only after reveal and only with the selected preference.
9. Navbar uses robust grid alignment, responsive collapse before collisions, stable CTA labels, and working mobile navigation. Preserve #join and #experience destinations.
10. Ambient effects mount only after hero reveal and permitted preferences. Hero headline, description and CTA group remain visible within ordinary laptop viewports; no unrelated residual face.

## Acceptance
Prototype passes state/lifecycle tests and browser scenarios in test-plan.md and displays only the supplied reference. Production acceptance additionally requires approximately 1920x1080, 24–30 genuinely distinct motion frames/second, approximately five seconds, stable anatomy/identity, physical acceleration and hand perspective. Twelve repeated frames cannot satisfy production acceptance.

## Edge cases
Missing/corrupt media; unsupported video codecs; rejected play promises; failed audio initialization; offline/slow/stalled downloads; resize; hidden tab; repeated clicks; Strict Mode; replay/unmount; storage denial; reduced-motion preference changes; deep links.
