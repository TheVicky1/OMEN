# Requirements: OMEN Landing Content & Architecture Rethink

## 1. Problem Statement
The landing page sections previously contained generic marketing copy and abstract cards rather than demonstrating what OMEN actually is: a WebRTC-based video conferencing platform augmented with a director-controlled supernatural horror orchestration layer.

Visitors need to experience and understand:
1. **The Horror Experience:** What actual paranormal encounters occur during a meeting, how they escalate along a timeline, and their specific audio/visual cues.
2. **How OMEN Works:** The concrete two-layer architecture (Layer 1: authentic video conferencing; Layer 2: private director orchestration) and how events flow from director trigger to participant manifestation.
3. **Safety and Consent:** An interactive, functional demonstration of user controls (informed pre-call consent, always-visible panic/emergency stop, audio/visual effect toggles, reduced-motion overrides, and granular camera/mic permissions).

---

## 2. Scope & Functional Requirements

### Section 1 — The Horror Experience
- **Interactive Encounter Showcase:**
  - *Uninvited Guests:* OMEN slot manifesting in the meeting grid; unknown entity claiming a camera feed.
  - *Signal Corruption:* Audio stutter, frequency hum, chromatic webcam glitching, and simulated packet corruption.
  - *Watching Presences:* Shadow figures lurking in peripheral doorways, creeping spectral hands, staring eyes.
- **Visual Preview Controls:**
  - Live interactive tabs to switch between encounters with authentic visual renders.
  - Live audio/visual effect tags (e.g. `[FX: Chromatic Glitch]`, `[AUDIO: Sub-bass 40Hz]`, `[INTENSITY: Level 3]`).
- **Encounter Escalation Timeline:**
  - Interactive scrubbable/clickable 4-phase timeline:
    1. *T+00:00 Latent:* Normal meeting, subtle background presence unnoticed.
    2. *T+02:15 Unease:* Minor audio glitches, faint whispers, fleeting shadow.
    3. *T+05:40 Seizure:* Webcam distortion, uninvited participant, targeted whisper.
    4. *T+08:00 Full Breach:* Synchronized blackout, direct confrontation, immediate clean restore.

### Section 2 — How OMEN Works (Two-Layer Architecture)
- **Layer 1: Real Video Conferencing:**
  - Peer-to-peer WebRTC video/audio.
  - Participant management & grid layouts.
  - Real-time text chat.
  - Screen sharing without forced takeovers.
  - Zero-login guest link access.
- **Layer 2: Supernatural Orchestration (Director Console):**
  - Private host-only control panel invisible to regular participants.
  - Target participant selection.
  - Encounter triggers (subtle to full possession).
  - Timeline-based scripted orchestration.
  - Emergency one-click purge / terminate.
- **Interactive Architecture Flow Diagram:**
  - Visual animated diagram connecting:
    `[Director Dashboard]` ➔ `[Secure Event Channel]` ➔ `[Meeting Grid Presentation Layer]` ➔ `[Participant Experience]` with bilateral `[Emergency Exit Override]`.

### Section 3 — Safety & Consent
- **Visual Pre-Call Consent Gateway Mock:**
  - Demonstration of the consent gate: explicit opt-in disclaimer before entering horror mode.
- **Interactive Panic Exit Control:**
  - Visual interactive "Emergency Exit" button with live preview showing all horror layers vanishing immediately to a clean meeting.
- **Participant Preference Controls:**
  - *Horror Audio:* Mute/unmute paranormal sound design independently of caller speech.
  - *Jumpscares:* Toggle sudden startling cuts on/off.
  - *Visual Glitches:* Reduced visual flicker / flashing.
  - *Reduced Motion:* Respects system `prefers-reduced-motion` with explicit manual override.
- **Granular Permissions & Privacy:**
  - Visual permission cards: Camera & mic peer-to-peer only; zero cloud recording; zero facial telemetry.

---

## 3. Design & Tone Requirements
- Strict adherence to OMEN's dark cinematic horror aesthetic.
- Restrained crimson `#B52B3C` and bone `#E8DFD4` palette against deep `#060608` voids.
- Zero generic SaaS fluff; all interactions use tactile, believable UI components.
