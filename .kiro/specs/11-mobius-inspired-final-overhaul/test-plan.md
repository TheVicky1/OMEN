# Final overhaul validation plan

## Baseline
Fresh40 tests, typecheck and production build passed2026-11-25, exit0. No configured lint script. Preserve every meaningful functional/lifecycle test; update old layout selectors only for explicitly replaced structures, retaining equivalent behavior assertions. Do not remove tests for visual convenience.

## Focused automated/integration coverage
- Navigation/mobile disclosure, Escape/focus restoration, theme query/toggle, anchor destinations and header offsets.
- Shared motion lifecycle: reduced motion, hidden/offscreen suspension, reverse/fast scroll, resize and unmount cleanup; content readable if enhancement cannot initialize. No frame-by-frame React updates.
- Tour four-state synchronization, copy success/rejection/late completion, local device state, trimmed/bounded messages, reactions and timer disposal. Stable geometry in real browser, not just component mocks.
- Simulator preserve device/share, exclusive accessible chat/host drawers, focus trap/restore, preferences, explicit Nightfall, example-copy fallback, bounded reactions, leave/rejoin and cleanup.
- Universe deterministic responsive composition, no collisions, finite/scroll-bounded motion, final readable reduced-motion state.
- FAQ button/region relationships and keyboard toggle; CTA HTTP(S) URL validation, development default, absent/invalid production setting, no false room creation. Footer links resolve to actual sections/destinations.

## Real browser and visual matrix
1920×1080,1440×900,1280×800,1024×768,768×1024,390×844,320×740. Verify source module identity/cache route before screenshots. Existing5175 may be a stale preview; use a dedicated verified current server/profile. Capture all sections and boundaries, all Tour states, Simulator drawers/share/rejoin, Universe progress, FAQ open/closed, Footer and relevant Nightfall states. Open representative images from every viewport class; record exactly what was inspected. No comparison to inaccessible supplied screenshots.

Major motion sequences need timestamped dense frames or recordings: hero, Tour transition, Universe forward/reverse/fast scroll, theme change. Check start/intermediate/final states, no flicker/snap/hide, stable resize and reduced motion. Headless timing samples do not certify physical-device smoothness.

Maintain audit.md defect log after B/C/D/E/F. Critical/high defects must be fixed or final completion withheld. Compare section heights/content bounds as diagnostics; avoid arbitrary identical heights. Inspect image crops/watermarks/provenance and no repeated face as different identities. Check headings, whitespace, body readability, contrast, focus, control targets, no document overflow and no controls obscured by fixed layers.

## Accessibility, performance and integrity
Run an available accessibility scanner if already installed; otherwise explicitly report keyboard/semantic/contrast checks and lack of automated audit rather than inventing a score. At least one Chromium trace or Performance API run should record actual LCP/CLS, network bytes and input responsiveness, under normal and4×CPU-throttled conditions where supported. Compare to a measured current-source baseline with same viewport/cache conditions. Proposed guardrails: CLS≤0.1; no unnecessary offscreen RAF; no new heavy media/dependency; explain environmental limits instead of declaring universal scores. Real user Web Vitals remain outside local lab claims.

No hardware permission requests, external form submissions, real meeting provisioning or horror activation without existing explicit user controls. Check platform/dark landing source remains unchanged and no root/deployment/auth/backend edits. Cross-browser or physical-device gaps must be disclosed; failed checks remain failures until corrected and rerun.

## Review checkpoint outcome
Only reference/current audit is complete before specification approval. Do not mark B–F done, imply the comprehensive redesign is implemented, or reuse baseline test counts as final-redesign evidence.
