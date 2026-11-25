# Design: Layer 2 Phase 1 — Horror Emoji System

## 1. Technical Approach & Bundle Strategy
To achieve cinematic, multi-layered 60fps horror animations **without** violating OMEN's strict production bundle budgets (`vendor-ui <= 15 kB gzip`, `MeetingRoute <= 25 kB gzip`, `app-stylesheet <= 10 kB gzip`), we will **not** introduce heavy runtime animation libraries (`framer-motion`, `lottie-web`, `pixi.js`, `three`).

Instead, we adopt a **Layered SVG + Hardware-Accelerated CSS Keyframes + Lightweight Canvas Particle** architecture:
- **Vector Artwork**: Hand-crafted, multi-layered inline SVGs with `<defs>` radial/linear gradients, `<filter>` atmospheric glows, and independent `<g>` sub-layers so body parts, eyes, flames, wings, and shadows animate independently.
- **Motion**: GPU-composited CSS `@keyframes` (`transform`, `opacity`, `filter`) defined in a dedicated stylesheet (`horror-reactions.css`) imported lazily with the reaction components.
- **Particles**: A lightweight reusable `<canvas>` or CSS-animated particle layer for rising embers (Skull), mist wisps (Ghost/Zombie), and curling smoke (Candle), running strictly inside `requestAnimationFrame` with automatic cleanup on unmount.
- **Code Splitting**: Each of the 6 horror reaction components can be clean, modular files under `platform/frontend/src/components/reactions/horror/`, ensuring clean separation of concerns and tree-shaking.

---

## 2. Architecture & Component Responsibilities

### Directory Structure
```text
platform/frontend/src/
├── services/
│   ├── collaborationProtocol.ts          # Updated ALLOWED_EMOJIS + horror metadata registry
│   └── collaborationTransport.ts         # Unchanged zero-trust wire parsing
├── hooks/
│   ├── useMeetingReactions.ts            # Updated durations, 1s cooldown, cap=6, deterministic seed
│   └── useHorrorPreferences.ts           # Enabled toggle + intensity ('full' | 'reduced') + OS reduced-motion
├── components/
│   ├── room/
│   │   ├── DeviceSettingsModal.tsx       # Adds "Horror Effects" toggle & intensity selector
│   │   └── MeetingRoom.tsx               # Passes horror preferences & stage-shake hook to overlay
│   └── reactions/
│       ├── ReactionPicker.tsx            # Updated 6 horror emoji buttons with descriptive ARIA labels
│       ├── HorrorReactionOverlay.tsx     # Central HorrorReactionManager rendering active effects (z-30, pointer-events-none)
│       ├── horror-reactions.css          # Hardware-accelerated multi-layer keyframes & reduced-motion overrides
│       └── horror/
│           ├── types.ts                  # Shared HorrorAnimationProps & metadata config
│           ├── GhostReaction.tsx         # 👻 The Phantom Crossing (4,800 ms)
│           ├── SkullReaction.tsx         # 💀 The Flaming Skull (4,500 ms)
│           ├── ZombieReaction.tsx        # 🧟 The Undead Awakening (5,200 ms)
│           ├── BatSwarmReaction.tsx      # 🦇 The Midnight Swarm (4,600 ms)
│           ├── KnifeSlashReaction.tsx    # 🔪 The Sudden Slash (3,200 ms)
│           └── CandleReaction.tsx        # 🕯️ The Haunted Flame (5,500 ms)
```

---

## 3. Real-Time Event Flow, Synchronization & Admission Policy

```text
[Sender Browser]
  1. User clicks 👻 in ReactionPicker
  2. useMeetingReactions.sendReaction('👻') checks:
     - isConnected === true
     - localCooldown elapsed (>= 1000ms since last local send; exposes isCooldownActive to picker)
  3. Generates UUID v4 id, computes deterministic seed from id
  4. If activeReactions.length >= 6 -> FIFO evicts oldest active reaction (cancels its timer)
  5. Immediately appends ActiveReaction (t = 0) & schedules removal at durationMs (4800ms)
  6. Publishes EmojiReactionWire { version: '1.0.0', type: 'emoji_reaction', id, emoji: '👻', timestamp }
     via room.localParticipant.publishData(..., { reliable: false, topic: 'omen-reaction' })

[LiveKit Cloud SFU]
  -> Broadcasts packet over WebRTC data channel (~30–150 ms propagation)

[Receiver Browser(s)]
  1. RoomEvent.DataReceived fires for topic 'omen-reaction'
  2. decodePayloadSafely() enforces 16KB limit; parseEmojiReactionWire() validates Zod schema
  3. Checks seenIdsRef (drops duplicates) & per-remote-sender rate limit (max 2 / 1000ms)
  4. Resolves sender via resolveSenderIdentity(participant) (zero-trust)
  5. Discards if identity === room.localParticipant.identity (no sender echo duplicate)
  6. If activeIdsRef.size >= 6 -> FIFO evicts oldest active reaction (cancels its timer)
  7. If horrorPreferences.enabled === false -> skips visual rendering
  8. Starts animation immediately at t = 0 upon admission & schedules removal at durationMs
```

### Synchronization & Frame-Rate Independence
- **Clock-Skew Immunity**: Playback does **not** rely on comparing receiver `Date.now()` against sender `payload.timestamp`, avoiding broken or skipped animations when participant device clocks differ. Both sender and receivers start at `t = 0` upon admission (within LiveKit SFU's sub-150ms WebRTC delivery window).
- **Delta-Time Execution**: CSS `@keyframes` run relative to element mount (`0ms`), and any `requestAnimationFrame` particle loops (e.g., Skull embers) compute progress via `performance.now() - startTimeRef.current` so visual timing stays locked to real time even if frame rate drops on lower-powered hardware.

### Adaptive Mobile Particle Budgeting
- Components using particle systems (`GhostReaction`, `SkullReaction`, `ZombieReaction`, `CandleReaction`) check `isLowPowerOrMobile()` (`window.innerWidth < 640 || (navigator.hardwareConcurrency ?? 4) <= 4`) at mount and reduce particle counts by ~50% to preserve 60fps on mobile GPUs.

---

## 4. Per-Reaction Technical Design

| Emoji | Component | Duration | Independent Animated Layers | Deterministic Seed Usage |
| :--- | :--- | :--- | :--- | :--- |
| `👻` | `GhostReaction` | `4,800 ms` | 1) Horizontal crossing (`-20vw` to `120vw`) <br>2) Sinusoidal vertical float + hem wave <br>3) Glowing cyan eye pulse <br>4) Mid-air teleport flicker (45-55%) <br>5) 6 lagging mist/smoke trail orbs | Crossing direction (`L->R` or `R->L`) & vertical lane (`15%–55%`) |
| `💀` | `SkullReaction` | `4,500 ms` | 1) Scale entrance + dramatic forward lunge (35-45%) <br>2) Intense orange/red eye-socket glow <br>3) 3 staggered SVG flame corona layers <br>4) Canvas/CSS rising ember sparks <br>5) Flame-consumption exit | Subtle horizontal placement offset (`35%–65%`) |
| `🧟` | `ZombieReaction` | `5,200 ms` | 1) Bottom-edge rising green/slate mist <br>2) Clawed hands emerge first (10-30%), then head/torso <br>3) Unnatural off-beat head twitch + glowing eyes <br>4) Brief forward reach (50-65%) <br>5) Sink-back exit | Horizontal emergence anchor (`20%–80%`) |
| `🦇` | `BatSwarmReaction` | `4,600 ms` | 1) Atmospheric edge-darkening radial vignette <br>2) 10 bat SVGs across 3 depth tiers (far/mid/near) <br>3) Desynchronized left/right wing-flap cycles <br>4) Curved multi-directional flight paths | Swarm trajectory angles & stagger delays |
| `🔪` | `KnifeSlashReaction` | `3,200 ms` | 1) Metallic blade glint entry <br>2) Rapid diagonal slash sweep <br>3) Glowing crimson-white `stroke-dashoffset` arc trail <br>4) Brief 180ms stage micro-shake & subtle crimson edge pulse (disabled in Reduced mode) | Slash angle variation (top-right->bottom-left or top-left->bottom-right) |
| `🕯️` | `CandleReaction` | `5,500 ms` | 1) Warm dark atmospheric vignette <br>2) Pillar candle + warm radial aura <br>3) Organic flickering multi-layer flame <br>4) Unseen shadow silhouette passing behind (45-68%) causing flame surge/gutter <br>5) Instant extinguish (70%) + curling smoke wisp | Slight foreground position variance |

---

## 5. Layering, Pointer Safety & Stage Micro-Shake
- **Z-Index Hierarchy**:
  - VideoGrid & ParticipantTiles: `z-0` to `z-10`
  - **`HorrorReactionOverlay`**: `z-30` with `fixed inset-0 pointer-events-none overflow-hidden`
  - `MeetingControls` & Network Warning: `z-40`
  - `MeetingSidebar`, `ReactionPicker`, `DeviceSettingsModal`, `RoomFullModal`: `z-50`
- Because `HorrorReactionOverlay` sits at `z-30` with `pointer-events-none`, animations dramatically sweep *across* the video stage without ever intercepting mouse/touch events or obscuring the control bar or sidebar.
- **Stage Micro-Shake (`🔪` Knife)**: Applied only to the `<main>` VideoGrid wrapper when `intensity === 'full'` and `!prefersReducedMotion`, via a short `180ms` CSS class (`animate-omen-stage-shake`) triggered via callback and cleaned up automatically.

---

## 6. Accessibility & Preferences (`useHorrorPreferences`)
- Persisted in `localStorage` under `omen:horror-preferences` (`{ enabled: boolean, intensity: 'full' | 'reduced' }`).
- Listens to `window.matchMedia('(prefers-reduced-motion: reduce)')` dynamically; if OS reduced-motion is active, effective intensity is locked to `'reduced'`.
- In `'reduced'` mode:
  - No stage micro-shake.
  - No rapid opacity flickers or dark edge vignettes.
  - Smooth, calm fade-in -> gentle drift -> fade-out over a reduced or steady timeline.
- All horror animations carry `aria-hidden="true"` so screen readers are not flooded by decorative visual layers, while a polite `aria-live` region announces `"{Sender} reacted with {Label}"` cleanly when enabled.

---

## 7. Failure Handling & Edge Cases
1. **Simultaneous Bursts (> 6 Reactions)**: When `activeIdsRef.size >= 6`, `useMeetingReactions` deterministically evicts the oldest active reaction (FIFO index `0`), clears its pending timer, removes its ID from `activeIdsRef`, and admits the newest reaction. Combined with the 1s local cooldown and 2/sec per-remote-sender rate limit, DOM count never exceeds 6 and valid triggers are never silently dropped.
2. **Cooldown Usability**: `useMeetingReactions` exposes `isCooldownActive: boolean`. If the user reopens `ReactionPicker` within 1,000 ms of sending, emoji buttons display a subtle disabled/cooldown indicator (`opacity-60`, `aria-disabled="true"`, tooltip `"Cooldown active — wait a moment"`) without blocking any other controls.
3. **Sender Disconnect / Room Switch**: On `room` change or unmount, `useMeetingReactions` clears all `timeoutsRef` timers, `activeIdsRef`, and `seenIdsRef`. Individual canvas/RAF loops cancel `requestAnimationFrame` in their `useEffect` cleanup.
4. **Malformed Wire Emoji**: Legacy emojis (`👍`, `👏`, etc.) or unknown strings fail `EmojiReactionWireSchema.safeParse()` and are silently dropped at the transport boundary.
5. **Preferences Disabled**: If a user disables horror animations in `DeviceSettingsModal`, `HorrorReactionOverlay` renders `null` and does not mount heavy SVG/canvas trees.

