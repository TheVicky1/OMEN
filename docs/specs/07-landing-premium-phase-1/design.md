# Phase 1 design

Status: approved explicitly by user on 2026-11-24.

Implementation note: the Daylight accent is a darker accessible brand orange (`#c95010`) for text contrast. Existing global tokens remain unchanged. A small shared ProductVisual owns repeated illustrative scenes; no raster assets or dependencies were added.

## Visual direction
Warm ivory `#FAFAF9`, white functional surfaces, existing navy `#0F172A`, existing orange `#F97316` used sparingly, slate secondary text and low-contrast borders. Add Phase 1-scoped tokens, not global replacement shades. Target content width 1248px; gutters 20px mobile, 32px tablet, 40px desktop. Radii approximately 10px controls / 16px preview and tiles. Minimal shadows.

Use locally loaded Instrument Serif for marketing headings and Geist for functional UI. Hero fluid range approximately 40–68px, tour title 36–48px, feature title 20–24px, body 16px, secondary metadata 12–13px. Validate actual line breaks in browser; heading may use two intentional desktop phrases, but wraps naturally on narrow screens. Standard controls 44px minimum height. Shared 160–220ms state transitions; no continuous decoration beyond requested chain motion.

## Responsibilities and layout
- Navbar: one 1248px grid with balanced outer regions, centered middle links at a breakpoint that actually fits them; compact mobile disclosure at tablet widths. Approximately 72px header and matching scroll offset. Theme variants follow `isNightfall` rather than unmatched `dark:` styles.
- Hero: neutral scoped Daylight background covers the global fixed photograph without altering downstream backdrop behavior. Tight editorial hierarchy, meaningful 16px support, primary/secondary actions, then a flat chain of tiles approximately 288–320px wide with a consistent visual-to-caption ratio. Remove highlight ribbon and App's hero-adjacent Marquee mount.
- HorizontalFeatureChain: owns data and track motion; simple code-rendered mini product scenes using a consistent participant identity map. Do not introduce fake live controls inside decorative previews. If a tile is interactive, provide a real keyboard-operable destination; otherwise avoid clickable styling.
- ProductShowcase: one framed preview and four concise options in approximately 62/38 columns; stacked preview/options on mobile. Consistent browser chrome, distinct photo crops, stable scene dimensions and readable toolbar. Native buttons with selected-state semantics and a labelled preview region. Only active description needs emphasis; inactive text stays legible.

## Motion and state
One offset ref and one scheduling owner control the chain. Measure the distance between equivalent repeated groups using ResizeObserver; use modulo normalization to handle any drag distance. Pointer capture + movement threshold distinguish drag from activation; `touch-action: pan-y` preserves vertical scrolling. Pause scheduling on hover, keyboard focus, drag, document hidden, offscreen and reduced-motion. Reset frame timestamp on resume; cancel observer/listeners/frame/timers on cleanup. Duplicate visual sets must not create duplicate focusable controls or screen-reader content. Keyboard inspection must remain possible when animation is disabled.

Tour selected feature is React state and stays under visitor control. Keep existing local microphone/camera toggles, local chat submission and transient reactions where relevant. Await clipboard write before showing success; present failure without throwing. Track transient timers for cleanup. No API additions, data persistence or camera/mic requests introduced.

## Accuracy, assets and risks
No new raster asset dependency planned: reuse three distinct portraits consistently and draw product UI in DOM/CSS. Existing hero photo is unnecessary to the composition and its provenance is not certified. Do not modify protected or excluded assets. Current CTAs are anchors to the demo join section; retain them, documenting that limitation rather than inventing call routes.

## Validation
See test-plan.md. Screenshots are an acceptance gate, not inferred from successful compilation. Audit lacked supplied screenshots and working browser captures; resolve before claiming Phase 1 complete. Shared style regressions require viewing later sections in both themes without redesigning them.
