# Phase 1 audit — 2026-11-24

Status: source and asset audit complete; browser visual audit incomplete. No production source changes made.

## Workspace and baseline
- Target: `omen-landing-light/`, an entirely untracked Daylight/Nightfall React 18 + Vite 6 + TypeScript strict + Tailwind 3.4 project. Existing dependencies include Framer Motion and Lucide; no additions needed.
- Branch: `feat/light-landing-theme`, HEAD `d40ceea`. No upstream configured for this branch. Remote `main` is two commits ahead of this HEAD, verified through GitHub compare; these changes concern the protected dark landing. Do not merge or overwrite them as part of this redesign.
- Preserve untracked `omen-landing-light/` and `user_redesign_spec.md`. Do not treat this entire directory as agent-authored work when recommending commits.
- `omen-landing/` remains protected; `platform/` remains untouched.
- Baseline `npm run build` (includes typecheck): exit 0. `node --test tests/*.test.cjs`: 22 passed, exit 0. Existing tests exercise cinematic effects, not navbar/carousel/tour behavior. No lint script configured.
- Six referenced screenshots are not present in the conversation. Local Vite preview started successfully. IAB reported browser host unavailable; native Chrome showed the OMEN page title/URL but returned stale New Tab screenshots. No browser layout findings are claimed from those images.

## Causes and proposed corrections
| Area | Evidence in current source | Correction |
| --- | --- | --- |
| Navigation | Fixed capsule, 1140px container, crowded equal-side grid with five links beginning at 1024px; 10–13px labels; mobile `dark:` classes do not follow the React theme state | Single 1248px alignment system, approximately 72px header, desktop links only when space permits, intentional mobile disclosure, direct theme variants, anchor offsets |
| Hero hierarchy | 10px technical eyebrow, two different serif roles, 12–14px body, compact mismatched CTAs, carousel plus highlight ribbon plus Marquee | Approved headline, concise 16px support, consistent 44px actions, simple ivory surface, one showcase; remove hero ribbon and intervening ticker mount |
| Typography | Geist/Instrument Serif loaded locally, but Cinzel, Cormorant, Syncopate and additional families loaded externally and mixed through scoped components | Use already-loaded Instrument Serif for Phase 1 headings and Geist for functional text; leave downstream typography alone |
| Background | Fixed scene stack in CinematicBackdrop applies hero photography and additional vignette/overlay layers | Daylight hero/tour use opaque intentional section surfaces to prevent bleed; preserve backdrop scenes used by later sections |
| Carousel content | Eight cards, 350px high, categories, badges, detailed previews, body, tag; unsupported latency/capacity/4K/spatial/AI/file claims; explicit horror card in Daylight | Six concise verified-capability tiles using code-rendered UI, one title and one line; no Daylight horror imagery or teaser tile |
| Carousel motion | RAF restarts on hover/focus/drag, keeps running while paused/reduced-motion/offscreen; width derived from first card and hardcoded gap; no pointer capture; resume timer not cleaned up | Single position owner and scheduling lifecycle; measure real set width, modulo normalization, pointer capture/cancel, scroll-friendly touch handling, suspend scheduling when paused/offscreen/hidden/reduced-motion |
| Tour composition | 7/5 columns, nested bordered shells, fixed 320/350px scene with flex stretching; four dense selector cards with opacity reduction, numbering, badge/ring/shadow | Approximately 62/38 layout, one restrained frame, stable responsive scene, four readable compact feature options with one accent treatment |
| Tour state | Five-second interval advances based only on mouse hover; focus/touch selection not persistent; clipboard reports success without awaiting; timers lack cleanup | Visitor-owned selection; brief preview transition; preserve mic/camera/chat/reactions/copy with honest success/failure feedback and timer cleanup |
| Product accuracy | Guaranteed 4K/60fps/sub-50ms, 50 guests, P2P/absolute privacy claims; platform docs record SFU and 12-person enforcement | Benefit-oriented verified copy, no unverified transport/performance/security guarantees |

## Assets and functional boundaries
- Inspected the actual hero JPEG: 1376×768 lifestyle room/laptop composition. No visible watermark; repository provenance/license evidence is insufficient to certify reuse. A neutral hero avoids relying on it.
- `prepare-daylight-assets.py` references Unsplash sources but does not establish complete provenance for every shipped asset. Do not claim licenses verified.
- SHA-256 confirms `maya.jpg` = `harshita.jpg`, and `devon.jpg` = `vicky.jpg`. Reuse each distinct portrait as the same consistent person; never label identical photos as different participants. Prefer crisp code-native previews over new asset downloads.
- App theme is React state, initially from `?theme=nightfall`; retain that contract and toggle callback.
- Existing Start Free Call links point to `#join`; this is a landing demo destination, not a room creation route. Preserve destination, do not invent a backend or silently claim a working call launch. Keep demo-only messaging where applicable.

## Intended change surface
`omen-landing-light/src/components/{Navbar,Hero,HorizontalFeatureChain,ProductShowcase}.tsx`; scoped Phase 1 CSS in `src/styles/index.css` (or a dedicated imported stylesheet); `src/App.tsx` only for removing the hero-adjacent Marquee and necessary scoped wrapper; focused tests. Add small shared preview components only if actual duplication warrants them.

No redesign of Simulator, DualReality, Safety, FAQ, FinalCTA, Footer, meeting code or dark landing. Preserve global tokens and external fonts used by those components; add scoped aliases instead of globally replacing their values.

## Proposed atomic commits after explicit authorization
1. `docs: specify premium landing phase one`
2. `feat(landing): refine phase one foundation and navigation`
3. `feat(landing): redesign hero and continuous feature chain`
4. `feat(landing): refine product tour and interaction coverage`
5. `test(landing): verify phase one responsive and theme behavior`

No commit, push, PR, merge or deployment authorized. Suggested feature branch: `feat/landing-premium-phase-1`, created only after spec approval and without importing unrelated remote changes.
