# Möbius reference forensics

Date: 2026-11-25. Research complete enough for specification review; OMEN production implementation has not started.

Sources: [live reference](https://mobius.framer.website/), [official Framer listing](https://www.framer.com/marketplace/templates/mobius/). The listing describes a grid-led agency/portfolio template with custom interactions. That description is supporting context, not evidence that any particular motion occurred.

## Method and evidence

The in-app browser returned “browser access host unavailable.” Used actual isolated headless Chrome through the established CDP approach instead. Read-only inspection, with audio muted at the isolated browser process. Desktop1440×900, tablet768×1024, phone390×844. No template assets/source/components were imported into OMEN.

Evidence outside repository:
- `/private/tmp/omen-mobius-reference/`: 42 screenshots plus notes/report; loading samples and650px scroll increments to19500, final footer and mobile samples. Desktop document measured23544px high. This sampling does not capture every intermediate frame.
- `/private/tmp/omen-mobius-motion/`: 34 screenshots plus notes/report; held-scroll sequence, reverse/return, sticky states, navigation/media hover, closing sections, tablet, corrected mobile and reduced-motion sample.
- `/private/tmp/omen-mobius-controls/`: 10 screenshots plus notes/report; mobile menu sequence, media activation and FAQ expansion sequence.

Representative images were opened and inspected: initial/settled hero; desktop650/1950/4550/7800/10400/11700/14300; footer; held/reverse text; service states3500/4100; navigation hover; media hover/activation; tablet hero; mobile top,700/2200 and menu; closing FAQ and expanded answer, editorial article pair, menu Escape state and reduced-motion initial state. Captured does not mean every screenshot was visually inspected.

First mobile capture restored the previous bottom scroll position. It is not mobile-hero evidence. Corrected captures explicitly reset scroll to zero (`mobile-top-confirmed.png`); notes confirm `scrollY:0`. A DOM text lookup failed to activate the menu; a subsequent real pointer click at the observed menu location succeeded. These limits are retained rather than misreported.

## Confirmed composition observations

- Desktop hero uses a small descriptive rail at the upper left, navigation across the upper right, a large central stack of angled editorial images and a very large wordmark below. Photography supplies saturated color against an otherwise white/black palette. The premium impression comes from controlled scale contrast and overlap, not surface effects.
- The header remains at the top across widely separated scroll positions. A small location/time label also remains near the lower edge. These are observed fixed visual anchors, not requirements for OMEN.
- Main content repeatedly shares clear left and right column alignments. Compact side headings relate to large statements, media or lists. Founder portraits form a consistent aligned pair. Partner marks use repeated spacing. A process visualization and editorial articles provide different densities.
- Some statements use very large type and considerable empty space. OMEN should adopt the alignment/scale discipline, not reproduce the reference's long pacing or23kpx page length.
- Images are mostly crisp rectangular planes rather than soft floating UI cards. A video panel appears over oversized moving text. A numerical section uses photographic imagery clipped inside large characters. These specific compositions belong to the reference and will not be cloned.
- Phone/tablet replace desktop navigation with a menu affordance and stack introductory text above image-led content. Text remains large; the design rearranges rather than uniformly shrinking. Phone menu opens as a dark full-screen navigation overlay.
- Closing content includes a contact form, editorial FAQ and a large wordmark-led footer with columns. OMEN will not copy the studio contact form, pricing, social links, metrics or legal inventory.

## Motion/interaction observation register

Times below are sampling windows, not source-code timing measurements. Exact easing/engine/internal timeline configuration was not inspected or copied.

| Effect | Trigger, start → end; stationary elements | Timing classification and evidence | Reverse/mobile observation | OMEN adaptation |
| --- | --- | --- | --- | --- |
| Initial render | Navigation/hero absent in early captures → complete composition by the3.7s-labelled sample | Loading samples at cumulative200/700/1700/3700ms; network/render and entrance cannot be separated reliably | Phone top observed only after settled load; no claim of matching startup sequence | Content available immediately; coordinated visual enhancement under900ms, no loader gate |
| Hero hover | Pointer enters central media → image fan changes angle/extent and round arrow affordance appears; header/wordmark remain anchored | Pointer-driven transition visible in hover/exit captures, settled within the600ms observation window; exact duration unmeasured | Exit returns toward resting fan. No hover dependency required on touch | Do not copy the fan, custom cursor or rotation; use restrained image crop/CTA feedback |
| Navigation label | Pointer enters item → vertically offset duplicate letterforms move within label area | Dense0/120/500ms captures show intermediate clipped letters and settled label; time-based hover | Pointer exit observed; phone uses overlay navigation instead | Simple underline/arrow feedback; keep normal accessible link text |
| Large introductory statement | At y650 only part of statement is exposed/displaced; at y1300 complete lines settle while header stays fixed | At held y1300,0–1600ms screenshots are visually unchanged after initial settling; reverse to650 restores partial state and return1300 restores complete state. Reversible scroll-dependent behavior confirmed; precise transform mechanism remains an inference | Reverse/return captured. Mobile700 retains large readable reflow; exact progress mapping not measured | Reserve reversible scroll-linked motion for media composition; keep essential text readable |
| Side heading | Left service heading remains near same screen height while right entries pass between y3500/3800/4100 | Visual sticky behavior observed across screenshots; browser DOM text lookup did not resolve a reliable computed-position record | Phone shows stacked service content; no long pinned rail needed | At most a short desktop Tour heading rail; no mobile pinning or giant spacer |
| Media panel | Muted playing preview → pointer play affordance → click opens full-screen player with close and native controls | Preview `muted:true, paused:false`; after click a second video and dialog/iframe appeared. Activated capture remained black at0:00 after1.5s, so successful playback completion is unverified | Mobile play affordance seen. No full mobile playback test | No autoplay showcase video dependency; only genuine user-initiated OMEN media, if needed |
| Mobile menu | Tap menu → black full-screen panel with large navigation and close |100/400/900ms sequence; time-based transition settles within observation window | Escape capture shows the menu closed and a focus ring on the menu trigger; full keyboard trapping was not tested, so accessibility is not certified | Preserve OMEN keyboard/Escape/focus handling; no need to replicate overlay scale |
| FAQ | Click plus → answer expands, icon becomes close, flat pale surface appears | Closed and100/400/1000ms sequence; expansion settled by final sample; time-based | Reverse toggle not separately measured; phone expansion not verified | Accessible compact disclosure, stable focus, brief expansion and reduced-motion fallback |

The media-background text changes horizontal position between captures; continuous movement is visually present. Its exact scroll-vs-time coupling was not isolated, so no more specific implementation claim is made. No claim of reference scroll snapping, scroll hijacking, a3D engine or general parallax system is supported. Reduced-motion screenshot alone is insufficient to certify the reference's motion accessibility.

## Interpretation versus new OMEN choices

**Design inference:** repeated grid anchors let type, photography and changing density feel related even when each section differs. Bright photography carries personality that sparse layouts otherwise lack. Exact motion implementation is less important than the relationship between moving media and stable reading anchors.

**New OMEN direction:** warm editorial canvas, a single broad human photograph in the hero, focused capability stories, a deep-navy hands-on Simulator, a compact joined portrait composition without network paths, calm Split Editorial Privacy, divided FAQ and confident dark closing statement. Retain Instrument Serif/Geist, existing product controls and consent boundaries. This is an original design proposal, not something observed on Möbius.
