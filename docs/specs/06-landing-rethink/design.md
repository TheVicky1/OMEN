# Design: OMEN Landing Content & Architecture Rethink

## 1. Overview
This specification details the structural, visual, and interactive redesign of three primary sections in `omen-landing/`:
1. `Encounters.tsx`: Redesigned as **"The Horror Experience"** showcase.
2. `DualReality.tsx`: Redesigned as **"How OMEN Works"** (Two-Layer Architecture & Visual Flow).
3. `Safety.tsx`: Redesigned as **"Safety & Participant Controls"** (Interactive visual controls & privacy architecture).

---

## 2. Component Design & Layouts

### Section 1: The Horror Experience (`Encounters.tsx`)
```
+---------------------------------------------------------------------------------+
|                                 THE HORROR EXPERIENCE                           |
|       "Scripted supernatural encounters engineered inside live WebRTC video."   |
+---------------------------------------------------------------------------------+
| [ Encounter Switcher Tabs ]                                                     |
| [Uninvited Guests]  [Signal Corruption]  [Watching Presences]  [Auditory Haunting] |
+-------------------------------------------------------+-------------------------+
| LIVE VISUAL PREVIEW                                   | ENCOUNTER METRICS       |
| - High-contrast photographic preview                  | - Threat Level: Low/Mid |
| - Active A/V indicator tags:                          | - Target Feed: Specific |
|   * [FX: Chromatic Glitch]                            | - Duration: 4.5s        |
|   * [AUDIO: Binaural Whisper 35Hz]                    | - Trigger: Director     |
|   * [PARTICIPANT: Local Cam Feed]                     |                         |
|                                                       | ESCALATION TIMELINE     |
|                                                       | [0:00] [2:15] [5:40]    |
|                                                       | Latent ➔ Unease ➔ Breach|
+-------------------------------------------------------+-------------------------+
```
- **State Management:**
  - `activeEncounter`: Selected encounter key (`guests`, `signal`, `presence`, `audio`).
  - `activePhase`: Timeline phase scrub indicator (`latent`, `unease`, `seizure`, `restore`).
- **Interactive FX indicators:** Real-time badge toggles with subtle audio preview cue via `playCue()`.

---

### Section 2: How OMEN Works (`DualReality.tsx`)
```
+---------------------------------------------------------------------------------+
|                                    HOW OMEN WORKS                               |
|        "Two distinct layers: real video communication and hidden horror."       |
+---------------------------------------------------------------------------------+
|   LAYER 1: AUTHENTIC MEETING PLATFORM   |   LAYER 2: DIRECTOR ORCHESTRATION     |
|   - Real-time WebRTC audio & video      |   - Private host console (hidden)     |
|   - Multi-participant grid & active mic |   - Precision participant targeting   |
|   - Encrypted meeting text chat         |   - Scripted encounter queue          |
|   - User-initiated screen sharing       |   - Timeline event automation         |
|   - Zero-signup instant guest access    |   - Instant kill-switch purge         |
+-----------------------------------------+---------------------------------------+
|                       INTERACTIVE ARCHITECTURE FLOW DIAGRAM                     |
|                                                                                 |
|   [ DIRECTOR CONSOLE ]                                                          |
|           │ (Target: Maya · Trigger: Shadow Figure · 4s)                        |
|           ▼                                                                     |
|   [ REAL-TIME EVENT STREAM ] (WebRTC DataChannel / Server Broker)               |
|           │                                                                     |
|     ┌─────┴────────────────────────────────┐                                    |
|     ▼                                      ▼                                    |
| [ NORMAL PARTICIPANTS ]             [ TARGET PARTICIPANT ]                      |
| (Real video, unaffected audio)      (Subtle glitch, shadow manifest, whisper)   |
|                                            │                                    |
|                                            ▼ [ EMERGENCY STOP OVERRIDE ]        |
|                                            (Immediate clean purge to Normal)    |
+---------------------------------------------------------------------------------+
```
- **Interactive Flow Toggle:** Allows the user to click "Simulate Event Trigger" to see the pulse animate through the diagram from Director to Target.

---

### Section 3: Safety & Consent (`Safety.tsx`)
```
+---------------------------------------------------------------------------------+
|                                 SAFETY & CONSENT                                |
|        "Terror is a choice. You hold the controls at every millisecond."        |
+---------------------------------------------------------------------------------+
|  [ PRE-CALL CONSENT GATEWAY ]        |  [ EMERGENCY EXIT DEMONSTRATION ]        |
|  - Explicit opt-in modal preview     |  - High-visibility red panic stop        |
|  - "Enter horror" vs "Normal meeting"|  - Instant one-click abort simulation    |
|  - Clear boundaries & trigger notice |  - Restores clean feed in <50ms          |
+--------------------------------------+------------------------------------------+
|  [ PARTICIPANT LIVE CONTROL BOARD ]                                             |
|  [Toggle] Horror Sound Design:  [ON / OFF]                                      |
|  [Toggle] Sudden Visual Scares: [ON / OFF]                                      |
|  [Toggle] Motion & Flash Reduction: [REDUCED / NORMAL]                          |
|  [Card] Device Permissions: Camera / Mic local only · Zero cloud storage        |
|  [Card] Privacy Architecture: P2P streaming · No face scanning or AI logging    |
+---------------------------------------------------------------------------------+
```
- **Interactive Control Widgets:** Fully clickable toggles reflecting actual preferences and showing immediate feedback state.
