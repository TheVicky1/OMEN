# Daylight monumental footer

Status: awaiting explicit specification approval before production code.

## Scope and user story
As a Daylight visitor, I see a refined closing frame and can return to the top or visit the project's repository.
Target the existing `omen-light/src/components/Footer.tsx` and directly necessary footer styles only. Its Space Grotesk, ivory, navy and coral configuration matches the request. Preserve all existing unrelated dirty files, preceding sections, Nightfall and the meeting application. No dependency, commit, push, PR or deployment.

## Requirements and acceptance
- Warm ivory (#FAF8F5), existing navy (#0C111D), muted metadata and warm-gray top divider.
- Left: © 2026 OMEN. All rights reserved. Center: Made for real connections. Right: GitHub and Back to top, with understated separators.
- GitHub destination verified from origin: https://github.com/TheVicky1/OMEN. No actual privacy route exists in omen-light; omit Privacy rather than relabel the general FAQ as a policy.
- Exactly one tiny orange marker near the center metadata.
- Selectable uppercase OMEN in existing Space Grotesk, weight 700 (font-supported bold), tight tracking and fluid sizing. Target 85–95% of available desktop content width; all letters visible on one line at every size.
- Vertical navy → muted navy-gray → ivory gradient; upper half unmistakably legible, with a solid-color fallback.
- One-time entrance for metadata and wordmark; no continuous animation, blocked input or layout shift. Reduced motion removes movement and smooth scrolling.
- At 1440, 1280, 1024, 768, 390 and 320px: no footer overflow, cropped letters, overlapping metadata or excessive empty space.
- Back to top supports mouse, keyboard, visible focus and smooth scrolling, with instant behavior under reduced motion.

## Edge cases
Stack metadata deliberately on smaller screens; allow long copyright text to wrap naturally. Keep readable text if gradient clipping is unsupported or forced colors are active. Repeated/reverse scrolling must not hide revealed content.
