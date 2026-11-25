# Targeted structural correction — requirements

Status: Checkpoint A explicitly approved and completed locally on 2026-11-25. B/C remain unapproved and unimplemented.

## Goal and user stories
As a visitor, I discover capabilities through focused Product Tour demonstrations, experience the product in the Live Simulator, and feel human connection through Connection Universe. These sections must have distinct visual structures rather than repeated meeting dashboards.

## Functional requirements
1. Preserve four Tour selectors and synchronized content. Instant Links shows a compact invitation composer with functioning example-link copy and honest failure feedback. HD Video alone shows compact participant video tiles. Screen Sharing shows a legible presentation, not a terminal. Chat & Reactions shows a conversation with working local submission and bounded reaction feedback. Remove shared meeting chrome and universal toolbar; place any retained demonstration control within its relevant state.
2. Tour states share a stable responsive stage footprint. Center “Less setup. More connection.” and one short supporting line above the composition. Use warm surfaces, compact readable selection and no extra enclosing dashboard.
3. Simulator remains the only full meeting application. Preserve mic, camera, chat, reactions, example invitation, host preferences, leave/rejoin and explicit theme callback. It remains labelled a simulation; no live media claim or hardware access is introduced. Refine proportions without a permanent sidebar or removed accessibility behavior.
4. Universe uses three distinct consistently named portraits and a substantial OMEN hub within one compact composition. Shorten scene height, tighten distances and align visible connection endpoints precisely. Sequence hub, portraits, connections, then settled state. No orbit, random float or perpetual animation.

## Non-functional requirements and acceptance
Use existing font/palette/radius/motion tokens. No new dependency or raster asset planned. At 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 320×740: no horizontal page overflow, clipped copy, portrait/hub collisions or header overlap. Tour selections must not change section height or jump scroll position. Simulator controls remain keyboard/touch usable; drawer focus and Escape behavior remain intact. Universe settles once and remains understandable with reduced motion or failed image loading.

## Boundaries
Only ProductShowcase, Simulator, DualReality, associated localized styles and directly related tests/harnesses/documentation. Navbar, Hero/carousel, Privacy, FAQ, FinalCTA/Footer, meeting backend, authentication, Horror Director and signaling remain untouched. No commits, staging, pushes, PRs, merges, publishing or deployment.

## Evidence limitation
The two referenced new screenshots are not accessible in the supplied conversation. Do not claim comparison to them. Use actual current rendering and the user's written structural requirements; if images become accessible, review them before implementation decisions are finalized.
