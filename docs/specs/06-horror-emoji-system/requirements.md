# Requirements: Layer 2 Phase 1 — Horror Emoji System

## 1. Problem Statement
Layer 1 of OMEN delivers a reliable, accessible, real-time WebRTC video conferencing platform. However, its current in-meeting reaction system consists of six generic emojis (`👍`, `👏`, `❤️`, `😂`, `😮`, `🎉`) rendered as small floating icons drifting upward. To establish OMEN's distinct identity as **Layer 2: The Experience Engine**, reactions must evolve from passive emoji badges into **six custom-designed, cinematic, ephemeral horror animations** synchronized across all participants in a live meeting.

---

## 2. Goals & Non-Goals

### Goals
1. **Replace the 6 Layer 1 Emojis** in the reaction bar and protocol schema with:
   - `👻` **Ghost** (*The Phantom Crossing*)
   - `💀` **Skull** (*The Flaming Skull*)
   - `🧟` **Zombie** (*The Undead Awakening*)
   - `🦇` **Bat** (*The Midnight Swarm*)
   - `🔪` **Knife** (*The Sudden Slash*)
   - `🕯️` **Candle** (*The Haunted Flame*)
2. **Custom Layered Animations**: Each emoji triggers its own distinctive, multi-layered 3–6 second visual sequence across the meeting stage (`HorrorReactionOverlay`).
3. **Real-Time Ephemeral Synchronization**: Reuse the existing LiveKit WebRTC lossy data channel (`omen-reaction`) with zero-trust identity binding and zero database persistence.
4. **Sender Deduplication**: Senders trigger their local animation immediately and never experience duplicate playback from echoed packets.
5. **User Control & Accessibility**: Provide controls to toggle horror animations on/off, adjust effect intensity (`Full` / `Reduced`), and strictly honor `prefers-reduced-motion`.
6. **Performance & Safety**: Maintain smooth 60fps playback across desktop, tablet, and mobile without blocking meeting controls or exceeding production bundle budgets.

### Non-Goals
- **No Audio Effects**: Sound effects / horror soundboard are explicitly deferred to a future Layer 2 phase. No unexpected audio playback may occur from emoji reactions.
- **No Persistence**: No database storage, analytics logging, or reaction history.
- **No Graphic Gore**: Visual effects (especially `🔪` Knife and `🧟` Zombie) must remain stylized, cinematic, and non-graphic (no blood splatter or gore).
- **No Changes to `omen-landing/`**: Marketing site remains strictly untouched.

---

## 3. User Stories
- **US-01 (Participant Reaction)**: As a meeting participant, I want to click one of six horror emojis in the reaction picker so that a dramatic horror animation plays simultaneously on my screen and every other participant's screen.
- **US-02 (Distinct Supernatural Events)**: As a participant, I want each of the six emojis to trigger a completely unique, memorable, multi-layered visual event (ghost crossing, flaming skull, emerging zombie, bat swarm, knife slash, haunted candle) rather than a generic floating icon.
- **US-03 (Unobstructed Controls)**: As a participant, I want horror animations to never block my microphone, camera, screen share, chat, or leave buttons even when multiple reactions arrive at once.
- **US-04 (Comfort & Accessibility)**: As a participant sensitive to motion or flashes, I want to reduce visual intensity, disable incoming horror animations entirely, or have my OS `prefers-reduced-motion` setting respected automatically.
- **US-05 (Mobile Experience)**: As a mobile user (375px viewport), I want horror animations to scale cleanly within my screen bounds without causing horizontal scroll overflow or lag.

---

## 4. Functional Requirements

### FR-01: Reaction Bar Replacement
- `ALLOWED_EMOJIS` in `collaborationProtocol.ts` must be updated to `['👻', '💀', '🧟', '🦇', '🔪', '🕯️']`.
- `ReactionPicker.tsx` retains its floating pill placement above the Reaction button in `MeetingControls.tsx`, keyboard `Escape` dismissal, outside-click dismissal, and accessible `role="menu"` semantics, displaying descriptive `aria-label`s (e.g., `"React with Ghost"`, `"React with Flaming Skull"`, etc.).

### FR-02: Six Custom Horror Animations
Each reaction must have its own dedicated component and distinct lifecycle (Entrance -> Main Sequence -> Memorable Moment -> Exit):
1. **👻 Ghost (`The Phantom Crossing`, ~4.8s)**: Materializes from one screen edge, floats across to the opposite edge with independent vertical bobbing, flowing hem movement, glowing cyan-white eyes, a trailing smoky mist, a brief mid-crossing teleportation flicker, and a smooth fade into smoke.
2. **💀 Skull (`The Flaming Skull`, ~4.5s)**: Enters dramatically, becomes surrounded by multi-layered flickering orange/red flames, glows intensely in its eye sockets, briefly lunges/enlarges toward the viewer before settling, scatters rising embers/sparks, and is consumed by flames as it exits.
3. **🧟 Zombie (`The Undead Awakening`, ~5.2s)**: Rises from the bottom edge through low-lying mist; clawed hands emerge first, followed by head and upper torso with desaturated green skin and eerie glowing eyes; performs unnatural slight head twitches, reaches briefly toward the screen, and sinks back down into the fog.
4. **🦇 Bat (`The Midnight Swarm`, ~4.6s)**: Briefly dims the screen edges, releases a swarm of 9–12 dark bat silhouettes with independently flapping wings flying across multiple unpredictable diagonal/curved paths at varying depths (including foreground fly-bys), before dispersing off-screen.
5. **🔪 Knife (`The Sudden Slash`, ~3.2s)**: Stylized metallic blade enters sharply, executes a rapid diagonal slash across the display leaving a glowing kinetic slash trail, triggers a brief subtle stage micro-shake and momentary dark/crimson edge distortion (strictly zero blood/gore), and exits swiftly.
6. **🕯️ Candle (`The Haunted Flame`, ~5.5s)**: Subtly darkens the surrounding stage, materializes a warm glowing candle in the foreground whose flame flickers organically, surges and gutters unstable as an unseen dark shadow passes behind it, then suddenly extinguishes leaving a curling trail of rising smoke that fades away.

### FR-03: Real-Time Event Flow, Synchronization & Deduplication
- Clicking an emoji invokes `sendReaction(emoji)` in `useMeetingReactions.ts`, generating a UUID v4 `id` and publishing an `EmojiReactionWire` packet over LiveKit's lossy data channel (`topic: 'omen-reaction'`).
- Wire schema omits `senderIdentity` and `senderName` (zero-trust identity binding via `resolveSenderIdentity(participant)`).
- **Synchronized Start & Clock-Skew Safety**:
  - Local sender starts animation immediately at `t = 0` upon trigger.
  - Remote receivers start animation immediately at `t = 0` upon `DataReceived` admission (typical LiveKit SFU WebRTC propagation latency: ~30–150 ms).
  - Receivers **must not** drop or skip animations based on raw wall-clock `Date.now() - payload.timestamp` comparisons, preventing client clock skew from breaking playback.
  - All SVG/CSS and `requestAnimationFrame` particle timelines must be delta-time driven (`performance.now() - startTime`) so animations progress at true real-time speed regardless of frame rate fluctuations.
- **Sender Deduplication**: Incoming `DataReceived` packets matching `room.localParticipant.identity` or an already-seen `id` are discarded to prevent duplicate playback.

### FR-04: Concurrency, Eviction Policy, Cooldown & Lifecycle Management
- A central `HorrorReactionManager` / `HorrorReactionOverlay` manages active animation instances.
- **Local Trigger Cooldown**: `1,000 ms` per local user to prevent rapid-click spam.
  - Cooldown applies **strictly** to `sendReaction` and never blocks incoming reactions or Layer 1 controls.
  - If the user reopens `ReactionPicker` during the remaining cooldown window, emoji buttons display clear visual disabled feedback (`aria-disabled="true"`, reduced opacity, and helpful tooltip) rather than silently ignoring clicks.
- **Remote Sender Rate Limit**: Maximum `2` accepted reactions per `1,000 ms` per remote `participant.identity` to protect against malicious or buggy remote flooding.
- **Global Concurrency Cap & FIFO Eviction Policy**: Maximum `6` simultaneous horror animations active on screen at any time.
  - When a 7th valid reaction arrives (local or remote) while 6 are active, the system **evicts the oldest active reaction** (FIFO index `0`), immediately cancelling its removal timer and `activeIdsRef` entry, and mounts the new reaction. This guarantees every valid reaction plays immediately while strictly bounding DOM/GPU load to 6 instances.
- **Automatic Cleanup**: Each animation schedules removal strictly matching its configured `durationMs` and clears all timeouts, `requestAnimationFrame` loops, and canvas contexts on completion or component unmount.

### FR-05: User Preferences & Accessibility
- **Toggle & Intensity**: Users can toggle horror animations (`Enabled` / `Disabled`) and select intensity (`Full` / `Reduced`) inside `DeviceSettingsModal.tsx` (persisted in `localStorage` as UI preferences only).
- **Reduced Motion**: When `prefers-reduced-motion: reduce` is active OR intensity is set to `Reduced`, screen shakes, flashing flickers, and heavy edge darkening are disabled, substituting smooth opacity fades and gentle drift.
- **Control Non-Obstruction**: The entire reaction overlay uses `pointer-events: none` and renders at `z-30` (above the video grid, strictly below `MeetingControls` at `z-40` and `MeetingSidebar` / modals at `z-50`).

---

## 5. Non-Functional Requirements
- **Performance**: GPU-composited transforms (`transform`, `opacity`) only; avoid layout-thrashing properties (`top`, `left`, `width`, `height`) during animation frames.
- **Low-Powered Mobile Performance**: On narrow/lower-powered devices (`viewport < 640px` or `hardwareConcurrency <= 4`), particle counts (embers, mist, smoke) scale down by ~50% and must pass automated 4× CPU-throttled Playwright mobile testing (`375×667`) with responsive controls (`< 100 ms` click response) and zero DOM leaks.
- **Bundle Budget**: Zero heavy animation dependencies (no `three`, `lottie-web`, or `framer-motion`). Custom SVG + CSS keyframes + lightweight canvas particles must keep all production chunks within `verify-bundle-budgets.mjs` limits.
- **Responsiveness**: Seamless scaling across 375px mobile, 768px tablet, and 1280px+ desktop viewports with zero horizontal overflow.

---

## 6. Acceptance Criteria
- [ ] **AC-01**: Reaction picker displays exclusively `👻 💀 🧟 🦇 🔪 🕯️` with accessible labels, shows clear cooldown state during the 1s cooldown window, and rejects legacy Layer 1 emojis in `EmojiReactionWireSchema`.
- [ ] **AC-02**: Clicking each emoji triggers its distinct, multi-layered 3–6s custom horror animation (no generic floating emoji fallback).
- [ ] **AC-03**: Remote participants in the same LiveKit room receive the `omen-reaction` packet and start playback immediately on receipt without clock-skew failures, while the sender sees it only once.
- [ ] **AC-04**: Simultaneous bursts exceeding 6 reactions enforce deterministic FIFO oldest-eviction, never exceeding 6 active DOM instances, while never blocking clicks on `MeetingControls` or `MeetingSidebar`.
- [ ] **AC-05**: Disabling horror effects in settings suppresses animations cleanly; enabling `Reduced` intensity or `prefers-reduced-motion` suppresses screen shake and heavy flashes.
- [ ] **AC-06**: All unit, component, bundle budget, TypeScript, E2E, 4× CPU-throttled mobile performance tests, and the Manual Visual QA checklist for all six animations pass with zero regressions to Layer 1 conferencing.

