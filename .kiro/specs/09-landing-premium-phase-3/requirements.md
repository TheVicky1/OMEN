# Phase 3 requirements

Status: drafted for explicit specification review; production implementation has not begun.

## Problem and goals
Finish the approved Daylight landing iteration without redesigning completed sections. The Tour introduction is disconnected and its neutral preview/selector treatment feels unfinished. Privacy retains the correct split concept but uses dense jargon, redundant badges and inconsistent typography. FAQ contains unsupported claims; the final CTA falsely reports room creation after local email validation. Footer includes unverified operational status.

As a visitor, I want a coherent product tour, understandable privacy information, useful accessible answers and an honest route into the working meeting application.

## Authorized behavior
- Product Tour: centered “Less setup. More connection.” introduction, orange second phrase, one supporting line; pale-peach selected option with a single restrained accent; warm finished preview shell. Preserve all four feature mappings and current local preview interactions, including explicit simulation disclosure.
- Privacy: retain Split Editorial. Navy left panel with “Privacy isn't a feature. It's the foundation.”; four sans-serif rows: Browser-native access, Protected communication, Device permissions, Consent-based sharing. Explain verified behavior without absolute privacy, peer-to-peer topology or performance guarantees.
- FAQ: editorial heading “A few good questions.” beside a single-column divided accordion; concise evidence-based answers. Keyboard-operable disclosure controls with stable IDs/expanded relationships, visible focus and reduced-motion support.
- Final CTA: navy concluding surface, ivory statement “Your next great conversation starts here.”, one orange emphasis and “Start a Free Call” action. Remove email capture and fabricated success. Enter the actual platform flow; no new meeting infrastructure.
- Footer: real section links, OMEN wordmark and factual copyright. No invented legal/social pages or operational badges.

## Non-goals
No redesign of Navbar, Hero, carousel, Simulator, Universe or actual meeting application. No backend, WebRTC, authentication, deployment or horror changes. No new fonts, raster assets or dependencies planned. Preserve all tracked/untracked teammate work; no staging/commits/pushes/PRs/merges/deployment.

## Acceptance and edge cases
At six baseline viewports, modified sections must have readable text, controlled spacing, coherent stacking, no page overflow or header overlap. All Tour states keep stable preview dimensions. FAQ works by pointer, Enter/Space and keyboard focus; long answers wrap. Reduced motion remains understandable. Nightfall has readable compatible surfaces. CTA configuration failures must never show fake success or link to an invented endpoint. Claims must be checked against source, and unsupported guarantees removed.
