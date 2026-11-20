# Rule 1: Project Context

## Project Name
OMEN

## Product Vision
OMEN is an open-source, modern video conferencing platform combining high-reliability, zero-friction video meetings with a latent, opt-in supernatural horror engine. 
Tagline: *"The meeting was never private."*

## Hackathon Context & Priorities
- **Time-Limited Delivery:** High-velocity engineering requiring fast feedback, minimal context waste, clean code, and zero fluff.
- **Stage:** Layer 1 implementation (Core Conferencing).
- **Target Users:** Remote teams, students, friends seeking instant video meetings without signups, accounts, or corporate bloat, with optional interactive entertainment.

## Layer Boundaries
- **Layer 1 (Active Focus):** Core video conferencing platform.
  - Instant meeting generation (UUIDs).
  - Frictionless guest access (display name only).
  - High-fidelity WebRTC audio, video, and screen sharing via LiveKit Cloud.
  - In-meeting ephemeral chat and standard reactions.
  - Device selection (camera/microphone) and active speaker highlighting.
  - Meeting scheduling via prefilled Google Calendar URLs.
  - Robust reconnection handling, error boundaries, and media cleanup.
- **Layer 2 (Strictly Future / Frozen):** Supernatural horror experience engine.
  - Out of scope until Layer 1 is 100% completed, tested, and validated.

## Repository Boundaries
- `omen-landing/`: Standalone marketing landing site owned by an external team. **PROTECTED - DO NOT EDIT.**
- `platform/`: Primary workspace for the core conferencing platform (client and token server).
- `docs/`: Living documentation, architectural decisions, and specification registry.
- `.agents/`: Antigravity workspace intelligence, rules, skills, and agents.

