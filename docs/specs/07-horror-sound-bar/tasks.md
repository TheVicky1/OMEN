# Tasks: Layer 2 Phase 2 — The Horror Sound Bar

## Phase A: Core Architecture, Protocol & Engine (Independent of Audio Files)

- [x] **TASK-701: Sound Protocol, Manifest Schema & Preferences Hook**
  - **Description**: Add `TOPIC_SOUND = 'omen-sound'` and `SoundEventWireSchema` to `collaborationProtocol.ts`. Create `horrorSoundManifest.ts` defining the 6 categories, sound metadata interface, normalization defaults, cooldowns, and initial catalog entries. Create `useSoundPreferences.ts` for `masterVolume`, `muted`, and `localStorage` persistence.
  - **Dependencies**: None.
  - **Acceptance Criteria**: Schema rejects unknown `soundId`s and oversized payloads; preferences persist cleanly.
  - **Tests**: Unit tests in `collaborationProtocol.test.ts` and `useSoundPreferences.test.ts`.

- [x] **TASK-702: Web Audio API Engine (`HorrorAudioManager`)**
  - **Description**: Implement `horrorAudioManager.ts` using native `AudioContext`, `GainNode` master/per-sound volume graph, LRU-bounded (`16`) `AudioBuffer` lazy loader/cache, `4` SFX FIFO + `1` Ambience replacement slots, `autoplayBlocked` detection & `resume()`, graceful 404/decode error handling, `stopAll()`, and `dispose()`.
  - **Dependencies**: TASK-701.
  - **Acceptance Criteria**: Zero mic permissions requested; suspended `AudioContext` detected; missing audio files fail gracefully without throwing.
  - **Tests**: Unit tests in `horrorAudioManager.test.ts` with mocked `AudioContext` & `fetch`.

- [x] **TASK-703: Real-Time Sound Hook (`useHorrorSounds`)**
  - **Description**: Implement `useHorrorSounds.ts` managing `previewSound(id)`, `broadcastSound(id)`, `stopAll()`, `unlockAudio()`, active playing IDs, `seenIdsRef` UUID deduplication, sender echo suppression, category-aware cooldowns (1.5s / 2s / 4s jump scares), and remote sender rate limiting (2 / 2s).
  - **Dependencies**: TASK-701, TASK-702.
  - **Acceptance Criteria**: Private preview never publishes to LiveKit; broadcast plays once locally and publishes `omen-sound` packet; muted users hear nothing from remote broadcasts.
  - **Tests**: Unit/integration tests in `useHorrorSounds.test.ts`.

- [x] **TASK-704: Lazy-Loaded Sound Bar UI (`SoundBarPanel`, `SoundCategoryTabs`, `SoundCard`)**
  - **Description**: Build `SoundBarPanel.tsx`, `SoundCategoryTabs.tsx`, and `SoundCard.tsx` with dark horror styling, Master Volume slider, Mute Incoming toggle, Stop All, Enable OMEN Audio banner, distinct **Preview** vs. **Play for Everyone** buttons, active playback indicators, missing-asset indicators, `useFocusTrap`, and 375px mobile responsiveness.
  - **Dependencies**: TASK-701, TASK-703.
  - **Acceptance Criteria**: Zero obstruction of `MeetingControls` or `VideoGrid`; 0 Axe-core WCAG 2.1 AA violations.
  - **Tests**: Component tests in `SoundBarPanel.test.tsx`.

- [x] **TASK-705: MeetingControls & MeetingRoom Integration**
  - **Description**: Add Sound Bar trigger button to `MeetingControls.tsx` with `React.lazy` mount for `SoundBarPanel.tsx`, and wire `useHorrorSounds` into `MeetingRoom.tsx`. Update `verify-bundle-budgets.mjs` with a dedicated budget entry for the lazy `SoundBarPanel` chunk.
  - **Dependencies**: TASK-704.
  - **Acceptance Criteria**: `MeetingRoute` stays `< 25 kB gzip`; existing Layer 1 & Phase 1 features unaffected.
  - **Tests**: `tsc --noEmit`, Vitest suite, `npm run build`, `npm run verify:budgets`.

## Phase B: Licensed Audio Asset Integration (Requires Audio Files)

- [ ] **TASK-706: Supply & Organize Licensed Audio Assets**
  - **Description**: Add compressed, properly licensed `.mp3` / `.ogg` sound files into `platform/frontend/public/sounds/{ghost,creatures,jumpscares,haunted-house,atmosphere,suspense}/` and update `horrorSoundManifest.ts` with exact filenames, verified durations, `defaultVolume` normalization, and source/license attribution.
  - **Dependencies**: User-supplied or verified royalty-free licensed audio files (Mixkit / Pixabay / Freesound).
  - **Acceptance Criteria**: Every manifest entry resolves HTTP 200 with zero missing/404 assets and balanced loudness.

## Phase C: End-to-End, Live SFU & Regression Verification

- [ ] **TASK-707: Automated E2E, Multi-Browser Live SFU & Documentation Sign-Off**
  - **Description**: Run headless Playwright E2E + Axe-core scans on Sound Bar, execute 2-browser LiveKit Cloud SFU verification (private preview silent to remote, broadcast heard by remote, sender plays once, independent mute, invalid `soundId` rejected), run full Layer 1 + Phase 1 regression, and update `PROGRESS.md` & `CHANGELOG.md`.
  - **Dependencies**: TASK-705, TASK-706.
  - **Acceptance Criteria**: 100% pass rate across all unit, E2E, bundle budget, and live SFU checks.

---

## Technical Risks & Mitigations
| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| **Missing audio assets at build time** | Sound cards cannot play real audio | Phase B explicitly isolates real asset supply; `HorrorAudioManager` handles 404s gracefully with clear `"Audio asset pending"` UI state, and Phase 2 Sign-Off is blocked until TASK-706 is complete. |
| **Browser blocks autoplay on join** | Remote users miss incoming sound effects | Detect `AudioContext.state === 'suspended'`, display `"Enable OMEN Audio"` banner, and auto-resume on any Sound Bar gesture without requesting mic access. |
| **Bundle budget exceeded on `MeetingRoute`** | Build fails `verify:budgets` | Lazy-load `SoundBarPanel` via `React.lazy` + `Suspense`; use native Web Audio API (0 third-party dependencies). |
| **Loudness spikes across different sound files** | Unpleasant volume jumps | Per-sound `defaultVolume` normalization multiplier in `horrorSoundManifest.ts` + Master Volume cap. |

