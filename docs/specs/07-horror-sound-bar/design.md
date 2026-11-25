# Design: Layer 2 Phase 2 — The Horror Sound Bar

## 1. Technical Approach & Audio Engine Trade-Offs

### Web Audio API (`AudioContext`) vs. `HTMLAudioElement`
We adopt a lightweight, zero-dependency **Web Audio API (`AudioContext` + `GainNode` + `AudioBuffer`)** engine in `HorrorAudioManager.ts`:
- **Why Web Audio API**:
  1. **True Independent Volume Graph**: `AudioBufferSourceNode -> instanceGain (defaultVolume normalization) -> masterGainNode -> audioContext.destination`. Adjusting Master Volume or Muting OMEN Audio instantaneously scales/silences all active OMEN sounds without touching `<audio>` elements managed by LiveKit's `RoomAudioRenderer` or microphone tracks.
  2. **Explicit Autoplay State Detection**: `audioContext.state === 'suspended'` reliably signals browser autoplay restrictions and unlocks cleanly via `audioContext.resume()` on user gesture.
  3. **Zero Duplicate Decoding**: Fetched audio files are decoded once via `audioContext.decodeAudioData()` and stored in a bounded LRU cache (`MAX_CACHED_BUFFERS = 16`). Subsequent plays start in `< 1 ms`.
  4. **Clean Teardown**: Stopping a sound calls `source.stop()`, disconnects gain nodes, and removes tracking entries immediately.
- **Fallback for Test/Headless Environments**: When `AudioContext` is unavailable or an asset returns 404 (e.g., before real `.mp3`/`.ogg` files are supplied), `HorrorAudioManager` catches fetch/decode errors gracefully and marks the sound as `unavailable` without crashing.

---

## 2. Architecture & Component Responsibilities

```text
platform/frontend/
├── public/sounds/                            # Compressed .ogg / .mp3 assets (6 category folders)
│   ├── ghost/
│   ├── creatures/
│   ├── jumpscares/
│   ├── haunted-house/
│   ├── atmosphere/
│   └── suspense/
└── src/
    ├── services/
    │   ├── collaborationProtocol.ts          # Adds TOPIC_SOUND = 'omen-sound' & SoundEventWireSchema
    │   ├── horrorSoundManifest.ts            # Centralized sound catalog, categories, normalization & licenses
    │   └── horrorAudioManager.ts             # Web Audio API engine, LRU buffer cache, SFX/Ambience slots & cleanup
    ├── hooks/
    │   ├── useSoundPreferences.ts            # Master volume, muted state, persisted in localStorage
    │   └── useHorrorSounds.ts                # LiveKit data channel sync, cooldowns, remote rate limit, active playback state
    └── components/
        ├── room/
        │   ├── MeetingControls.tsx           # Adds Sound Bar trigger button & lazy Suspense mount
        │   └── MeetingRoom.tsx               # Wires useHorrorSounds & SoundBarPanel props
        └── sound/
            ├── SoundBarPanel.tsx             # Lazy-loaded Sound Bar drawer/popover (z-50, useFocusTrap)
            ├── SoundCategoryTabs.tsx         # Category filter pills (All + 6 categories)
            └── SoundCard.tsx                 # Individual card with Preview, Broadcast, Playing & Asset status
```

---

## 3. Real-Time Event Protocol (`omen-sound`)

### Wire Schema (`collaborationProtocol.ts`)
```ts
export const TOPIC_SOUND = 'omen-sound';

export const SoundEventWireSchema = z.object({
  version: z.literal(PROTOCOL_VERSION),
  type: z.literal('sound_effect'),
  id: z.string().uuid(),
  soundId: z.string().min(1).max(64),
  action: z.enum(['play', 'stop_ambience']),
  timestamp: z.number().int().positive(),
});
```

### Security & Zero-Trust Validation
- **Strict Manifest Allowlist**: Incoming `soundId` is validated against `HORROR_SOUND_MAP.has(soundId)`. Arbitrary URLs or file paths cannot exist on the wire and are rejected.
- **Zero-Trust Identity**: `senderIdentity` and `senderName` are omitted from `SoundEventWire` and resolved strictly from `resolveSenderIdentity(participant)` on `RoomEvent.DataReceived`.
- **16 KB Payload Guard**: Enforced by `decodePayloadSafely()` before JSON parsing.
- **Sender Echo Suppression**: Packets where `identity === room.localParticipant.identity` are discarded immediately; the sender plays locally once at trigger time.

---

## 4. Playback Modes, Concurrency & Rate Limiting

| Rule | Policy | Reasoning |
| :--- | :--- | :--- |
| **Private Preview** | Local `HorrorAudioManager.preview(soundId)` only; never calls `publishData` | Lets users audition sounds silently before broadcasting |
| **Room Broadcast** | Local `play(soundId)` at `t = 0` + `publishData({ reliable: false, topic: 'omen-sound' })` | Immediate local feedback + low-latency room broadcast |
| **Short SFX Cap** | Max `4` concurrent `sfx` instances; 5th evicts oldest (FIFO) | Allows overlapping scares without clipping audio hardware |
| **Ambience Cap** | Max `1` concurrent `ambience`; new ambience replaces active ambience | Prevents muddy overlapping background loops |
| **Local Cooldown** | `1,500 ms` standard SFX, `2,000 ms` ambience, `4,000 ms` jump scares | Prevents spam while keeping jump scares impactful |
| **Remote Rate Limit** | Max `2` accepted events per `2,000 ms` per `participant.identity` | Protects room against noisy/malicious senders |
| **Duration Guard** | SFX auto-stop `<= 15,000 ms`, Ambience auto-stop `<= 45,000 ms` | Ensures forgotten loops never play indefinitely |

---

## 5. Browser Autoplay & Volume Control Graph
- **Graph**: `AudioBufferSourceNode` → `normalizedGainNode (sound.defaultVolume)` → `masterGainNode (muted ? 0 : masterVolume)` → `audioContext.destination`.
- **Autoplay Detection**: Whenever `audioContext.state === 'suspended'` during initialization or an incoming remote `play`, `HorrorAudioManager` sets `autoplayBlocked = true`.
- **Gesture Unlock**: Clicking **"Enable OMEN Audio"** (or any Sound Bar Preview/Broadcast button) invokes `audioContext.resume()`, clearing `autoplayBlocked` and immediately enabling incoming room broadcasts without requesting microphone access.

---

## 6. Bundle Budget & Performance Strategy
- `SoundBarPanel` is code-split via `React.lazy` in `MeetingControls.tsx`, keeping `MeetingRoute` well below `25 kB gzip`.
- `HorrorAudioManager` lazy-fetches `.ogg`/`.mp3` files **only** when a user previews or receives a broadcast, caching up to `16` decoded `AudioBuffer`s (LRU eviction calls no extra allocations and releases old buffers for GC).
- On room disconnect or `MeetingRoom` unmount, `HorrorAudioManager.dispose()` stops all active `AudioBufferSourceNode`s, clears all `setTimeout` duration guards, clears the LRU cache, and closes the `AudioContext`.

