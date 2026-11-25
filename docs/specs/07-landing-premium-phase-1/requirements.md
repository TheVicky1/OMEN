# Phase 1 requirements

Status: approved explicitly by user on 2026-11-24.

## Objective and scope
Refine the existing Daylight navbar, Hero, straight horizontal feature chain and Product Tour into a coherent product presentation. Preserve React theme switching, existing anchors, demo behavior, meeting code and routes. Source target is the existing untracked `omen-landing-light/` project.

Non-goals: redesigning any later section, dark landing, backend/media architecture, new effects/features, publishing or Git mutations beyond an authorized safe feature branch.

## User stories
- As a first-time visitor I can understand the communication product without a supernatural reveal.
- As a visitor I can browse the upright feature chain by autoplay, drag and keyboard without disrupting page scrolling.
- As a visitor I can select one of four tour features and understand its focused preview without animation.
- As a mobile/keyboard/reduced-motion user I retain the same navigation, theme and tour controls.

## Functional requirements
1. Retain five navbar anchor destinations and Start Free Call destination; Lights Out toggles existing state. Mobile menu supports Escape, focus restoration, visible focus and correct expanded/control semantics. No wrapping desktop navigation.
2. Hero uses approved headline, concise supporting copy, two existing meaningful CTA destinations, and a single feature showcase. No extra ticker, technical eyebrow, fake metrics or frightening Daylight art.
3. Continuous chain remains flat, upright and constant velocity with equal-size cards, seamless wrapping, hover/focus pause, pointer drag, no autoplay/drag conflict. No wheel, perspective, scaling or rotation. Reduced-motion users can inspect static content and navigate without autoplay; provide accessible manual access without redundant decorative arrows.
4. Tiles contain a visual, concise title, and at most one supporting sentence. Use verified video, invitation, group call, screen share, chat and reaction capabilities. No fake statistics, file sharing claims, guaranteed resolution/FPS/latency, or absolute privacy claims.
5. Tour retains one primary preview controlled by four options: Instant Links, HD Video, Screen Sharing, Chat & Reactions. Selection is immediate and stable; retain working demo controls and honest clipboard feedback. No scroll hijacking or timer stealing visitor selection.
6. Scope any token/style additions so later sections retain their appearance. Preserve Nightfall styling in changed components without changing its product behavior.

## Acceptance and edge cases
- Shared 1200–1280px alignment, readable serif marketing/sans UI roles, restrained borders and orange accents, 4/8px spacing rhythm.
- Navbar, headline, actions and meaningful carousel content visible at ordinary laptop dimensions; no arbitrary full-screen section height.
- Verify 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 320×740. No page overflow, clipped active controls, unintended blank areas or anchor/header collisions.
- Test resize during drag, pointer leaving/canceling, hidden tab resume, offscreen suspension, reduced-motion changes, touch vertical scroll, clipboard denial/unavailability, repeated interactions and component cleanup.
- Distinct people use distinct assets; missing imagery has a clean fallback. Do not claim asset licensing verified without evidence.
- Completion requires actual reviewed browser screenshots and interaction checks, passing typecheck/build/existing tests, and transparent reporting of unsupported lint/browser infrastructure.
