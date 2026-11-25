# Requirements: Layer 2 Phase 2 — The Horror Sound Bar

## 1. Problem Statement
Phase 1 introduced visual Horror Emoji Reactions (`👻 💀 🧟 🦇 🔪 🕯️`) synchronized across live meetings. However, visual scares alone lack auditory immersion. To elevate OMEN into a truly memorable, multi-sensory horror conferencing platform, participants need an interactive **Horror Sound Bar** allowing them to privately audition eerie sound effects and broadcast them live to everyone in the meeting—without touching microphone tracks, requiring extra downloads, or disrupting Layer 1 conferencing.

---

## 2. Goals & Non-Goals

### Goals
1. **Dedicated Horror Sound Bar UI**: Integrate an intuitive, dark horror-themed Sound Bar button and lazy-loaded panel into `MeetingControls` with category filtering, search/quick-scan cards, active playback indicators, and responsive desktop/mobile layouts.
2. **Organized Sound Library & Manifest**: Structure 6 horror categories (`Ghost & Paranormal`, `Monsters & Creatures`, `Jump Scares`, `Haunted House`, `Horror Atmosphere`, `Suspense & Tension`) backed by a centralized, typed `horror-sound-manifest.ts` under `platform/frontend/public/sounds/`.
3. **Two Distinct Playback Modes**:
   - **Private Preview**: Plays strictly on the local user's device; zero network events transmitted.
   - **Room Broadcast**: Transmits a lightweight `sound_effect` event over LiveKit's `omen-sound` data channel so all participants hear the sound locally, while the sender hears it **exactly once** (no echo duplicate).
4. **Independent Audio Engine & Controls**: Build a zero-dependency Web Audio API engine (`HorrorAudioManager`) with Master Volume, individual sound normalization, local Mute Incoming OMEN Audio, Stop All playback, and zero interference with LiveKit microphone or meeting speaker tracks.
5. **Browser Autoplay Handling**: Detect `AudioContext` `suspended`/blocked states, provide an explicit **"Enable OMEN Audio"** gesture unlock without requesting microphone permissions, and never silently fail.
6. **Concurrency, Cooldown & Security**: Enforce strict manifest-only `soundId` validation (never arbitrary URLs), per-user cooldowns (including longer cooldowns on Jump Scares), remote rate limiting, and separate concurrency rules for short `sfx` vs. single-slot `ambience` replacement.

### Non-Goals
- **No Audio File Streaming Over Data Channels**: Never transmit binary audio files through LiveKit data channels.
- **No Microphone Track Injection**: Never hijack or mix sound effects into the user's WebRTC microphone stream.
- **No Unlicensed or Invented Audio**: Do not bundle copyrighted audio or claim completion while required `.mp3`/`.ogg` assets are missing.
- **No Database, Auth, or Persistent History**: All playback state remains strictly ephemeral.
- **No Changes to `omen-landing/`**: Marketing site remains strictly untouched.

---

## 3. User Stories
- **US-01 (Private Preview)**: As a participant, I want to privately preview a horror sound before broadcasting it so I can choose the right effect without alerting the room.
- **US-02 (Room Broadcast)**: As a participant, I want to click "Play for Everyone" on a sound card so every participant in the meeting hears it near-simultaneously, while I hear it only once.
- **US-03 (Audio Consent & Volume)**: As a participant, I want to adjust OMEN sound effect volume independently or mute all incoming OMEN sounds without muting my meeting microphone or other people's voices.
- **US-04 (Browser Autoplay Unlock)**: As a participant joining via a link without mic permissions, I want a clear "Enable OMEN Audio" prompt if my browser blocks autoplay so I don't miss room sound effects.
- **US-05 (Spam & Chaos Protection)**: As a participant, I want jump-scares and ambience tracks to have sensible cooldowns and concurrency limits so the meeting remains fun and intelligible.

---

## 4. Functional Requirements

### FR-01: Sound Bar Interface & Categories
- `MeetingControls.tsx` adds a **Sound Bar** toggle button (`aria-label="Open horror sound bar"`) alongside Reactions and Chat.
- Clicking opens a lazy-loaded `SoundBarPanel` (`z-50`) displaying:
  - Header controls: **Enable OMEN Audio** banner (when `suspended`), **Mute Incoming OMEN Audio** toggle, **Master Volume** slider (`0–100%`), and **Stop All** button.
  - Category tabs: `All`, `Ghost & Paranormal` (`ghost`), `Monsters & Creatures` (`creatures`), `Jump Scares` (`jumpscares`), `Haunted House` (`haunted-house`), `Horror Atmosphere` (`atmosphere`), and `Suspense & Tension` (`suspense`).
  - Individual `SoundCard` items displaying sound name, duration, track type (`SFX` / `Ambience`), active playing state, **Preview** button (local only), and **Broadcast** button (room-wide).

### FR-02: Centralized Sound Manifest & Asset Structure
- Assets reside under `platform/frontend/public/sounds/<category>/` preferring compressed `.ogg` / `.mp3` formats.
- `horror-sound-manifest.ts` defines every approved sound with: `id`, `name`, `category`, `kind` (`'sfx' | 'ambience'`), `filePath`, `format`, `durationMs`, `description`, `defaultVolume` (`0.0–1.0` normalization), `loopable`, `cooldownMs`, `source`, and `license`.
- **Current Repository Audit Status**: `platform/frontend/public/sounds/` does not yet contain audio files. Tasks requiring real `.mp3`/`.ogg` asset integration are explicitly separated from engine/UI/protocol tasks, and missing assets must fail gracefully with an explicit UI indicator (`Audio asset pending`).

### FR-03: Two Playback Modes & Zero-Trust Sync
- **Mode 1 — Private Preview**: Invokes `HorrorAudioManager.preview(soundId)` locally. Never calls `publishData`. Respects local Master Volume (still plays when user previews intentionally, unless local output is blocked).
- **Mode 2 — Room Broadcast**:
  - Sender validates `soundId` against manifest, enforces local cooldown, plays locally once (`t = 0`), and publishes `SoundEventWire` over LiveKit topic `omen-sound` (`reliable: false`).
  - `SoundEventWire` strictly omits `senderIdentity` and `senderName`; receivers bind sender identity via `resolveSenderIdentity(participant)` and discard local echoes matching `room.localParticipant.identity`.
  - Receivers play immediately upon receipt (`t = 0`) without rejecting events based on raw device clock skew.
  - Receivers who have muted incoming OMEN audio discard audible playback cleanly while preserving normal meeting audio.

### FR-04: Concurrency, Ambience Replacement & Rate Limiting
- **Short SFX (`kind: 'sfx'`)**: Maximum `4` simultaneous SFX instances; a 5th valid SFX evicts the oldest active SFX (FIFO).
- **Long Ambience (`kind: 'ambience'`)**: Maximum `1` active ambience track; a new ambience smoothly stops/replaces the currently active ambience without interrupting active short SFX.
- **Cooldowns**:
  - Standard SFX / Ambience local cooldown: `1,500 ms` (Ambience: `2,000 ms`).
  - Jump Scares (`jumpscares` category) local cooldown: `4,000 ms` to preserve dramatic impact and prevent spam.
- **Remote Rate Limit**: Maximum `2` sound events accepted per `2,000 ms` per remote `participant.identity`.

### FR-05: Browser Autoplay Restrictions & Consent
- `HorrorAudioManager` inspects `AudioContext.state`. If `'suspended'` (autoplay blocked before user gesture), it exposes `autoplayBlocked: true` and prompts the user with **"Enable OMEN Audio"**.
- Clicking any Sound Bar control or **"Enable OMEN Audio"** calls `audioContext.resume()`.
- Never requests `navigator.mediaDevices.getUserMedia` (microphone permission) to play OMEN sounds.

---

## 5. Non-Functional Requirements
- **Lazy Asset Loading**: Never download the entire sound library on room join. Fetch & decode each sound file lazily on first preview or broadcast, caching up to `16` decoded `AudioBuffer`s in an LRU map.
- **Bundle Budget**: `SoundBarPanel` must be code-split via `React.lazy`, and `HorrorAudioManager` must use native Web Audio API (0 external audio libraries) so `MeetingRoute` stays strictly within `100 kB raw / 25 kB gzip`.
- **Accessibility**: Full keyboard navigation (`Escape` dismissal, `useFocusTrap`, ARIA labels, `aria-pressed` states, `aria-live` announcements for remote sound broadcasts) with 0 critical/serious Axe-core violations.

---

## 6. Acceptance Criteria
- [ ] **AC-01**: Sound Bar button in `MeetingControls` opens `SoundBarPanel` cleanly on desktop and 375px mobile without obstructing `VideoGrid`, `MeetingSidebar`, or controls.
- [ ] **AC-02**: Private Preview plays audio locally with zero LiveKit `omen-sound` packets sent.
- [ ] **AC-03**: Room Broadcast plays audio across all connected participants once per trigger (zero sender echo duplication), validated strictly against `HORROR_SOUND_MANIFEST`.
- [ ] **AC-04**: Master Volume, Mute Incoming OMEN Audio, and Stop All operate independently of LiveKit microphone/speaker tracks.
- [ ] **AC-05**: Suspended `AudioContext` is detected and unlocked cleanly via user gesture without requesting microphone permissions.
- [ ] **AC-06**: Licensed `.mp3`/`.ogg` audio assets are present in `platform/frontend/public/sounds/` and load without 404 errors.
- [ ] **AC-07**: All unit, integration, live multi-browser SFU, bundle budget, and Layer 1 / Phase 1 regression tests pass.

