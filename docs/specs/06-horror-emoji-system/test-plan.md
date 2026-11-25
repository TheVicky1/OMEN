# Test Plan: Layer 2 Phase 1 — Horror Emoji System

## 1. Unit Testing Scenarios (Vitest)
- **`collaborationProtocol.test.ts`**:
  - Verify `ALLOWED_EMOJIS` equals `['👻', '💀', '🧟', '🦇', '🔪', '🕯️']`.
  - Verify `EmojiReactionWireSchema` accepts all 6 horror emojis and rejects legacy emojis (`👍`, `👏`, `❤️`, `😂`, `😮`, `🎉`) and invalid strings.
- **`useHorrorPreferences.test.ts`**:
  - Defaults to `enabled: true, intensity: 'full'` when `localStorage` is empty and `prefers-reduced-motion` is false.
  - Automatically resolves effective intensity to `'reduced'` when `matchMedia('(prefers-reduced-motion: reduce)').matches` is true.
  - Persists toggle and intensity updates cleanly to `localStorage`.
- **`useMeetingReactions.test.ts`**:
  - `sendReaction` publishes lossy `omen-reaction` packet without sender identity, starts immediately at `t = 0`, and schedules removal using the specific emoji's `durationMs` (3,200ms–5,500ms).
  - Enforces `1,000 ms` local cooldown (`isCooldownActive: true` during window, clears after 1s) without blocking incoming remote reactions.
  - Enforces `MAX_ACTIVE_REACTIONS = 6` via deterministic **FIFO oldest-eviction** (7th reaction evicts index `0`, cancels its timer, and mounts the 7th).
  - Enforces per-remote-sender rate limit (drops >2 packets/sec from the same remote identity).
  - Starts remote playback even when `payload.timestamp` is skewed relative to local `Date.now()` (clock-skew immunity).
  - Discards echoed `DataReceived` events matching `localParticipant.identity` and duplicate UUIDs.
  - Cleans up all active timers on unmount or room change.

## 2. Component & Integration Scenarios (Vitest + Testing Library)
- **`ReactionPicker.test.tsx`**:
  - Renders all 6 horror emoji buttons with descriptive ARIA labels.
  - Calls `onSelectEmoji` and closes on selection or `Escape`.
- **`HorrorReactionOverlay.test.tsx`**:
  - Routes each of the 6 emojis to its dedicated animation component (`data-testid="horror-reaction-ghost"`, `skull`, `zombie`, `bat`, `knife`, `candle`).
  - Renders `null` when `enabled === false`.
  - Applies `data-intensity="reduced"` and omits stage shake callback when intensity is `'reduced'`.
  - Container retains `pointer-events-none` and `aria-hidden="true"` for decorative layers.
- **`DeviceSettingsModal.test.tsx`**:
  - Displays Horror Effects toggle and Full/Reduced intensity controls, updating preferences immediately.

## 3. E2E & Accessibility Scenarios (Playwright + Axe-Core)
- **Happy Path Collaboration**: Open room -> click Reaction button -> verify 6 horror emojis appear -> trigger `👻` -> verify `horror-reaction-ghost` mounts in `HorrorReactionOverlay` -> verify controls (`Mute`, `Leave`, `Chat`) remain clickable -> verify automatic cleanup after duration.
- **Axe-Core WCAG 2.1 AA Scan**: Run automated Axe scans on `ReactionPicker` open state, `HorrorReactionOverlay` active state, and updated `DeviceSettingsModal` (target: 0 critical, 0 serious violations).
- **Responsive Mobile Matrix (375×667) & Low-Powered Mobile Performance Test**:
  - Trigger reactions on `375×667` mobile viewport and verify `document.documentElement.scrollWidth === document.documentElement.clientWidth` (zero horizontal overflow).
  - Using Playwright CDP (`Emulation.setCPUThrottlingRate({ rate: 4 })`) at `375×667`, trigger 6 concurrent horror reactions and verify:
    - Control bar interactions (Mute/Chat toggle) respond within `< 100 ms` without main-thread lockup.
    - Zero uncaught runtime errors.
    - Complete DOM & timer teardown once `5,500 ms` elapses (0 active horror reaction nodes remaining).
- **Multi-Browser Live SFU Check**: Two real Chromium browsers in a LiveKit Cloud room; Browser A triggers `💀` and `🦇`, Browser B receives and starts both immediately upon receipt, Browser A renders each exactly once.

## 4. Manual Visual QA Criteria (Mandatory Sign-Off)
Automated DOM/unit tests cannot evaluate artistic quality, layering, or atmospheric timing. Each of the six animations must be manually inspected in a live browser on both desktop (`1280×720`) and mobile (`375×667`) viewports:

1. **👻 Ghost (*The Phantom Crossing*)**:
   - [ ] Smooth entrance from screen edge, fluid horizontal crossing, and independent vertical bobbing + tattered hem undulation.
   - [ ] Pale cyan-white translucent glow and visible eerie glowing eyes.
   - [ ] Distinct mid-crossing teleportation flicker and trailing smoky mist wisps before dissolving cleanly.
2. **💀 Skull (*The Flaming Skull*)**:
   - [ ] Dramatic entrance followed by a perceptible forward lunge before settling.
   - [ ] Intense glowing orange/red eye sockets and 3 independently flickering flame layers around the skull.
   - [ ] Rising ember/spark particles scatter naturally; flames consume the skull smoothly on exit.
3. **🧟 Zombie (*The Undead Awakening*)**:
   - [ ] Low-lying green/slate mist rises along the bottom edge before/as the zombie emerges.
   - [ ] Clawed hands appear first, followed by tilted head and upper body in desaturated green, strictly non-graphic styling.
   - [ ] Eerie glowing eyes, unnatural head twitch, brief reach toward viewer, and smooth sink-back exit without clipping controls.
4. **🦇 Bat (*The Midnight Swarm*)**:
   - [ ] Subtle edge-darkening atmospheric vignette frames the swarm cleanly.
   - [ ] 9–12 dark bat silhouettes fly along curved, unpredictable multi-directional paths with desynchronized wing flaps.
   - [ ] Clear depth separation (far small bats vs. larger foreground fly-bys) before dispersing smoothly.
5. **🔪 Knife (*The Sudden Slash*)**:
   - [ ] Stylized metallic blade with crisp specular reflection performs a fast, sharp diagonal slash.
   - [ ] Glowing crimson-white kinetic slash trail follows the blade; brief 180ms stage micro-shake + subtle distortion occurs in Full mode.
   - [ ] Strictly stylized and non-graphic (zero blood splatter or gore); swift clean exit.
6. **🕯️ Candle (*The Haunted Flame*)**:
   - [ ] Screen dims slightly with warm foreground candlelight glow.
   - [ ] Flame flickers organically, then surges and gutters as an unseen dark shadow passes behind it.
   - [ ] Flame extinguishes suddenly, leaving a thin curling smoke trail that rises and dissipates cleanly.
7. **Cross-Cutting UX & Accessibility QA**:
   - [ ] Meeting controls, Chat, People roster, and VideoGrid remain 100% clickable during peak 6-animation bursts.
   - [ ] `Reduced` intensity (and `prefers-reduced-motion`) removes stage shake, heavy vignettes, and rapid flickers.
   - [ ] `Disabled` setting suppresses all horror animations cleanly; zero unexpected audio plays.

## 5. Verification Commands
```bash
npm run test --prefix platform
npm run typecheck --prefix platform
npm run build --prefix platform
npm run verify:budgets --prefix platform
npm run test:e2e --prefix platform
```

