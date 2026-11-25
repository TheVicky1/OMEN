# Targeted structural correction — audit and design

Checkpoint A explicitly approved by the user on 2026-11-25. This approval does not authorize Checkpoints B or C.

## Current state
Branch remains `feat/landing-premium-phase-2`. Daylight project and prior specs are untracked; existing documentation edits and `user_redesign_spec.md` must be preserved. Read Phase 1 design/report and Phase 2 implementation report. Phase 3 has draft specifications only, no implementation report or production implementation. This targeted request replaces the active implementation scope; Phase 3's Privacy/FAQ/CTA work stays pending and excluded.

Source causes: ProductShowcase wraps all feature content in `.p1-tour-window`, a shared browser bar and a universal meeting toolbar. HD Video and chat embed the same participant component used by hero imagery. The repeated framing makes otherwise different states read as another meeting application. Simulator already has functional local state, accessible overlay drawers, honest copy feedback and cleanup; preserve these. Universe uses a 520px desktop/480px mobile scene, triangle anchors at 20/80% x and 20/82% y, portraits168px desktop/98–110px phone and a156×112px desktop hub. At small widths, scene height and portrait scale diverge. Existing path endpoints terminate at figure centers rather than visible image boundaries. CSS starts portrait and path effects with overlapping delays; the hub lacks an explicit entry stage.

## A — Discover
Refactor ProductShowcase's own markup rather than stacking overrides on the full meeting frame. Keep one selected-feature state and native selectors with `aria-pressed`/preview relationships. Use a warm stage approximately360px desktop and320–340px phone as a starting budget, verified in rendering. Compact selector alongside on desktop, two-column list below on mobile. Center the heading/support as one block.

Invitation: compact deliberate invite surface, example address, copy action and clear preview status. Video: equal framed portrait tiles, natural crops, relevant local camera/mic controls only within this demonstration. Presentation: crisp frontend-rendered shared document/design board without generic browser chrome or unrelated participant grid. Chat: focused conversation, input/send, small reaction action; no caller sidebar. Preserve local state and timeout cleanup. Remove universal toolbar/leave control from Tour as superseded by the focused demonstrations; full leave behavior remains in Simulator.

Do not edit shared ProductVisual or Participant styles globally because Hero/carousel consumes them. Use Tour-specific markup/styles or scoped selectors. Maintain equal stage bounds across state changes; features remain readable without transitions.

## B — Experience
Keep Simulator's single full app surface, max width around1000–1040px. Adjust only measured layout defects: compact heading/header, bounded tile grid and balanced framing, controlled section padding. Retain three distinct people, invitation tile, contextual drawers, keyboard trapping, focus restoration, bounded messages/reactions, honest clipboard state, leave/rejoin and Nightfall. Keep essential simulation/permission disclosure and dynamic copy status; consolidate redundant surrounding copy rather than hiding necessary information. No new permission calls or fake live functionality.

## C — Connect
Use a compact scene with three portrait nodes around a larger hub, distinct from both Tour and Simulator. Starting dimensions approximately440px desktop and380–400px phone rather than fixed480px everywhere. Tune portrait/hub sizes together, including a deliberate narrow-phone geometry; don't scale the whole diagram down. Heading and scene share controlled gutters and a tighter relationship.

Derive paths and portrait placement from a single responsive geometry model. Compute node boundary anchors including caption space rather than drawing arbitrary lines through faces. A measured scene/ResizeObserver is acceptable if required for precise responsive endpoints; no animation-frame React updates. Verify path attachments and nonoverlap in the browser, not merely numerical center positions.

Reuse existing once-only IntersectionObserver with cleanup. CSS finite staged entry: hub first, portraits next, connections last. No replay on reverse scrolling. Reduced motion immediately shows the final composition. Avoid new animation engines and unnecessary intervals.

## Safety and verification
No API/backend contract changes. Existing example URLs remain explicitly examples. React text rendering preserves escaping; clipboard rejection remains handled. Reuse existing photos consistently; no new licensing claims. Before edits preserve source/tests to a new external baseline. Compare excluded files byte-for-byte afterward. Use the established isolated Chrome/CDP workflow against verified current Vite modules, not the pre-existing built preview at5175. Visual refinements are contingent on actual screenshot review, not passing typecheck alone.
