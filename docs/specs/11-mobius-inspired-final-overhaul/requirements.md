# Final creative overhaul — requirements

Status: proposed; explicit post-specification approval required before production edits.

## Goal
As a first-time visitor, I understand OMEN, recognize its human character, discover verified capabilities, try the local product demo, understand privacy/consent and enter the actual meeting application through an honest action. A single editorial system must connect all public landing sections.

## Scope
Target is the existing `omen-landing-light/` public Daylight/Nightfall application. All seven sections, Navbar, associated landing styles/media/motion and directly related tests may change after approval. Preserve the separate protected `omen-landing/`, all `platform/` implementation, real room URLs, authentication, backend/signaling, authorization and horror engine. No deployment configuration change, purchase, publishing or Git staging/commit/push/PR/merge authorized.

## Required behaviors
- Preserve existing section anchors and accessible navigation, theme query/state contract, Lights Out user choice and existing horror/consent boundaries. No unexpected audio, camera/screen capture or new jumpscare.
- Hero retains approved headline and immediate primary CTA; no delayed loading access. A remaining moving chain must stay upright/linear, but this proposal removes the redundant chain from the hero.
- Tour retains four selected capabilities and local copy/video/chat/reaction demonstrations in stable dimensions; never duplicates the full Simulator dashboard.
- Simulator retains device-state toggles, chat, bounded reactions, example invitation feedback, host preferences, leave/rejoin, focus management and theme callback. Clearly distinguish simulation from live media.
- Universe communicates social connection through a substantial compact media composition, not a network diagram or another meeting dashboard.
- Privacy preserves Split Editorial and factual browser/transport/device/sharing explanations. FAQ uses accessible concise disclosures. Closing CTA removes fake room-generation success; Footer contains only real links/details.
- Media needs legitimate provenance, consistent participant identities, natural crops and stable dimensions. No reference images/code/branding reuse, AI interface screenshots, watermark masking or synthetic photography.

## Quality and acceptance
Consistent12-column desktop system with deliberate tablet/phone reflow; readable functional text; all section bounds and headings clear at1920×1080,1440×900,1280×800,1024×768,768×1024,390×844,320×740. No giant dead zones, overlaps, clipped essential content, random surface alternation or layout movement during interactions. Each section has one clear focal point and distinct responsibility.

Motion uses existing Motion/CSS/native APIs, with one dominant idea per section, deterministic cleanup, no per-frame React render loops, normal scrolling and immediate readable reduced-motion fallbacks. Visual defects require actual browser review. Preserve40 baseline tests; add interaction/lifecycle regressions. Typecheck/build must pass; report actual lint availability and measured performance rather than invented scores.

## Failure scenarios
Missing media: deliberate nonbroken fallback, with asset deficiency reported as unfinished where visual goals depend on it. Missing platform URL: no simulated success or invented live endpoint. Denied clipboard: readable selectable example. Animation initialization failure: visible essential content. Fast/reverse scroll, viewport resize and offscreen lifecycle: no flicker, stale state or leaked work. Invalid/missing browser APIs must not prevent reading/navigation.
