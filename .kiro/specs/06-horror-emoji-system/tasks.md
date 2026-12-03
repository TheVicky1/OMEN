# Tasks: Layer 2 Phase 1 — Horror Emoji System

## Implementation Plan

- [x] **TASK-601: Protocol, Metadata Registry & Preferences Hook**
  - **Description**: Update `ALLOWED_EMOJIS` in `collaborationProtocol.ts` to `['👻', '💀', '🧟', '🦇', '🔪', '🕯️']` with descriptive metadata (name, label, durationMs). Create `useHorrorPreferences.ts` managing `enabled` and `intensity` (`'full' | 'reduced'`) with `localStorage` persistence and `prefers-reduced-motion` detection.
  - **Dependencies**: None.
  - **Acceptance Criteria**: Legacy emojis rejected by `EmojiReactionWireSchema`; all 6 horror emojis validated; `useHorrorPreferences` respects OS reduced-motion.
  - **Tests**: Update `collaborationProtocol.test.ts`; add `useHorrorPreferences.test.ts`.

- [x] **TASK-602: Reaction Hook & Picker Upgrade**
  - **Description**: Update `useMeetingReactions.ts` to support per-reaction `durationMs`, `1,000 ms` local send cooldown (`isCooldownActive`), per-remote-sender rate limit (2/sec), `MAX_ACTIVE_REACTIONS = 6` with deterministic FIFO oldest-eviction, clock-skew-safe immediate playback, and deterministic visual seed derived from `id`. Update `ReactionPicker.tsx` with horror styling, descriptive ARIA labels, and visual cooldown feedback.
  - **Dependencies**: TASK-601.
  - **Acceptance Criteria**: Sender never sees duplicate animations; cooldown prevents rapid spam with clear UI feedback; FIFO eviction keeps active count <= 6 without dropping valid clicks.
  - **Tests**: Update `useMeetingReactions.test.ts` (cooldown, FIFO eviction at cap=6, remote rate limit, per-emoji durations, unmount timer cleanup) and `ReactionPicker.test.tsx`.

- [x] **TASK-603: HorrorReactionManager (`HorrorReactionOverlay`) & Shared CSS Foundation**
  - **Description**: Replace `FloatingReactionsOverlay.tsx` with `HorrorReactionOverlay.tsx` (`z-30`, `pointer-events-none`), routing each `ActiveReaction.emoji` to its dedicated animation component, displaying subtle non-blocking sender attribution pill, and enforcing `horrorPreferences`. Create `horror-reactions.css` and shared `horror/types.ts`.
  - **Dependencies**: TASK-601, TASK-602.
  - **Acceptance Criteria**: Overlay never blocks `MeetingControls` or `MeetingSidebar`; suppressed cleanly when disabled.
  - **Tests**: Component tests for `HorrorReactionOverlay.test.tsx`.

- [x] **TASK-604: Ghost Reaction (`👻` — The Phantom Crossing)**
  - **Description**: Implement `GhostReaction.tsx` (4,800ms) with layered translucent cyan-white SVG phantom, independent vertical float & shroud wave, glowing eyes, mid-crossing teleportation flicker, and trailing mist/smoke particles.
  - **Dependencies**: TASK-603.
  - **Acceptance Criteria**: Crosses viewport smoothly, respects `reduced` intensity, cleans up on unmount.

- [x] **TASK-605: Flaming Skull Reaction (`💀` — The Flaming Skull)**
  - **Description**: Implement `SkullReaction.tsx` (4,500ms) with detailed dark-bone SVG skull, dramatic forward lunge, glowing orange-red eye sockets, 3-layer animated fire corona, rising ember particles, and flame-consumption exit.
  - **Dependencies**: TASK-603.
  - **Acceptance Criteria**: Multi-layer fire & embers animate independently; zero RAF/timer leaks on unmount.

- [x] **TASK-606: Zombie Reaction (`🧟` — The Undead Awakening)**
  - **Description**: Implement `ZombieReaction.tsx` (5,200ms) with bottom-edge rising fog, staggered clawed hands then head/torso emergence, desaturated green non-graphic artwork, eerie glowing eyes, unnatural head twitch, forward reach, and sink-back exit.
  - **Dependencies**: TASK-603.
  - **Acceptance Criteria**: Emerges cleanly from bottom edge without clipping controls or causing overflow.

- [x] **TASK-607: Bat Swarm Reaction (`🦇` — The Midnight Swarm)**
  - **Description**: Implement `BatSwarmReaction.tsx` (4,600ms) with subtle edge-darkening vignette and 10 articulated SVG bats across 3 depth tiers with desynchronized wing-flaps and deterministic multi-directional flight paths.
  - **Dependencies**: TASK-603.
  - **Acceptance Criteria**: Independent wing flaps, depth scaling, smooth dispersal; vignette skipped in `reduced` mode.

- [x] **TASK-608: Knife Slash Reaction (`🔪` — The Sudden Slash)**
  - **Description**: Implement `KnifeSlashReaction.tsx` (3,200ms) with stylized metallic reflection blade, rapid diagonal slash, glowing kinetic arc trail, and brief `180ms` stage micro-shake + subtle dark/crimson distortion (zero blood/gore).
  - **Dependencies**: TASK-603.
  - **Acceptance Criteria**: Stylized and non-graphic; micro-shake and distortion strictly disabled in `reduced` mode.

- [x] **TASK-609: Haunted Candle Reaction (`🕯️` — The Haunted Flame)**
  - **Description**: Implement `CandleReaction.tsx` (5,500ms) with warm dark atmosphere, foreground wax candle, organic flickering flame, passing shadow silhouette triggering flame surge/gutter, sudden extinguish, and rising curling smoke trail.
  - **Dependencies**: TASK-603.
  - **Acceptance Criteria**: Distinct extinguish moment followed by dissipating smoke trail.

- [x] **TASK-610: Settings Integration, MeetingRoom Wiring & Full Verification**
  - **Description**: Add Horror Effects toggle & intensity selector to `DeviceSettingsModal.tsx`. Wire `HorrorReactionOverlay` and stage micro-shake into `MeetingRoom.tsx`. Run full Vitest suite, `tsc --noEmit`, production build + `verify:budgets`, Playwright E2E + Axe-core accessibility audit, 4× CPU-throttled mobile performance test (`375×667`), live multi-browser SFU verification, and complete the Manual Visual QA Checklist for all six animations. Update `docs/PROGRESS.md` and `docs/CHANGELOG.md`.
  - **Dependencies**: TASK-604 through TASK-609.
  - **Acceptance Criteria**: 100% test pass rate, 0 Axe-core violations, all bundle budgets passing, mobile CPU-throttled test passing, Manual Visual QA signed off, zero Layer 1 regressions.

---

## Technical Risks & Mitigations
| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| **Bundle budget breach** from SVG/CSS size | Build audit fails | Keep inline SVGs lean with reusable `<defs>`, avoid heavy libraries, verify via `npm run verify:budgets --prefix platform`. |
| **Mobile GPU frame drops** with 6 concurrent effects | Janky animations on 375px viewports | Use strictly GPU-composited `transform`/`opacity`, limit particle counts on narrow viewports, enforce `MAX_ACTIVE_REACTIONS = 6`. |
| **Controls obscured or unclickable** | User cannot mute/leave during scare | Enforce `pointer-events: none` and `z-30` on `HorrorReactionOverlay` while controls stay at `z-40`/`z-50`. |
| **Sender sees duplicate animation** | Double playback on click | Existing `room.localParticipant.identity` echo filter + `seenIdsRef` UUID guard in `useMeetingReactions.ts`. |

