# Test Plan: Layer 2 Phase 2 — The Horror Sound Bar

## 1. Unit Testing Scenarios (Vitest)
- **`collaborationProtocol.test.ts`**:
  - `SoundEventWireSchema` validates valid `play` and `stop_ambience` payloads on `TOPIC_SOUND`.
  - Rejects payloads missing UUID, invalid action, oversized >16 KB payloads, or unknown `soundId`s at transport/manifest validation.
- **`useSoundPreferences.test.ts`**:
  - Defaults to `masterVolume: 0.8`, `muted: false`; persists updates to `localStorage`.
- **`horrorAudioManager.test.ts`**:
  - Lazy-fetches and caches decoded `AudioBuffer` up to LRU limit (`16`), evicting oldest buffer cleanly.
  - Enforces max `4` concurrent `sfx` slots via FIFO eviction and `1` `ambience` slot via replacement.
  - Applies `sound.defaultVolume * (muted ? 0 : masterVolume)` to GainNodes without touching external audio elements.
  - Detects `AudioContext.state === 'suspended'`, sets `autoplayBlocked: true`, and clears it on `resume()`.
  - Handles 404 / decode failure gracefully without throwing uncaught rejections.
  - `stopAll()` and `dispose()` stop all active source nodes and clear timers/cache.
- **`useHorrorSounds.test.ts`**:
  - `previewSound()` plays locally and never calls `room.localParticipant.publishData`.
  - `broadcastSound()` plays locally once and publishes `omen-sound` (`reliable: false`) without sender identity.
  - Discards incoming echoes matching `localParticipant.identity` and duplicate UUIDs.
  - Enforces category-specific cooldowns (`1.5s` SFX, `2s` ambience, `4s` jump scares) and remote sender rate limit (`2 / 2s`).
  - Muted receiver drops audible playback of incoming remote events.

## 2. Component & Integration Scenarios (Vitest + Testing Library)
- **`SoundBarPanel.test.tsx`**:
  - Renders category tabs, sound cards with distinct **Preview** and **Broadcast** buttons, Master Volume slider, Mute toggle, and Stop All button.
  - Displays **"Enable OMEN Audio"** banner when `autoplayBlocked` is true and invokes `unlockAudio()` on click.
  - Traps focus (`useFocusTrap`) and dismisses on `Escape`.

## 3. E2E & Multi-Browser Live SFU Scenarios (Playwright)
- **Headless E2E & Axe-Core (`verify-e2e-scenarios.mjs` / Sound Bar suite)**:
  - Open Sound Bar on `1280×720` and `375×667` mobile; verify zero horizontal overflow, unobscured controls, and 0 critical/serious Axe-core WCAG 2.1 AA violations.
- **Live Multi-Browser LiveKit Cloud SFU**:
  - **Private Preview**: Alice clicks **Preview** on a sound -> Alice's audio plays locally; Bob receives zero `omen-sound` data packets.
  - **Room Broadcast**: Alice clicks **Play for Everyone** -> Bob receives event and plays sound; Alice hears it once (no echo duplicate).
  - **Bidirectional & Independent Mute**: Bob mutes OMEN Audio -> Alice broadcasts -> Bob does not play sound locally while Alice's room audio/video continues normally.
  - **Invalid Sound ID Rejection**: Malformed/unregistered `soundId` injected over data channel is rejected cleanly.

## 4. Regression & Verification Commands
```bash
npm run test --prefix platform
npm run typecheck --prefix platform
npm run build --prefix platform
npm run verify:budgets --prefix platform
npm run test:e2e --prefix platform
npm run verify:sfu --prefix platform
```

