# Requirements: Layer 2 Phase 3 — OMEN AI Room Director (`09-omen-ai-agent`)

## 1. Problem Statement
Layer 2 Phases 1 and 2 introduced synchronized horror emoji reactions (`omen-reaction`) and the Horror Sound Bar (`omen-sound`), but participants had to manually click UI controls to trigger each effect. To make OMEN feel alive inside the meeting room, participants need an in-chat **AI Room Director (`@OMEN`)** that understands natural language—including typos, slang, and multi-action requests—and orchestrates synchronized visual effects, horror audio, reactions, and live room queries in real time.

Because external LLM APIs can experience latency spikes or quota/load limits during live demos, the AI Director must combine a **sub-10ms client-side Local Intent Engine** with a **server-side Gemini fallback cascade** so common commands and conversational prompts respond instantaneously while open-ended prompts still leverage generative AI.

---

## 2. Goals & Non-Goals

### Goals
1. **Natural Summon Detection**: Detect `OMEN` / `@OMEN` mentions in meeting chat (`useOmenAgent.ts`, `MeetingSidebar.tsx`) without interfering with normal peer-to-peer chat messages.
2. **Sub-10ms Local Intent Engine (`localIntentEngine.ts`)**: Handle 1,000+ conversational intents, greetings, privacy/architecture Q&A, horror commands, typo corrections (`TYPO_MAP`), and Levenshtein fuzzy vocabulary matching (`FUZZY_VOCAB`) directly on the client in under 1 second (typically <10ms).
3. **Multi-Modal Tool Orchestration**: Support synchronized and delayed execution of:
   - Visual effects (`trigger_visual_effect`, `stop_visual_effects`): `flicker`, `flash`, `dark_atmosphere`, `glitch`, `vignette_pulse` (`local`, `room`, or `targeted` scope).
   - Audio playback (`play_sound`, `play_random_sound`, `stop_sound`, `set_sound_volume`, `list_sounds`).
   - Horror reactions (`send_reaction` for `👻 💀 🧟 🦇 🔪 🕯️`).
   - Live room awareness (`list_participants`).
4. **Resilient Gemini Fallback (`POST /api/agent/plan`)**: Route open-ended prompts to the backend `agentPlannerService.ts` using `@google/genai` with a multi-model fallback cascade (`gemini-3.5-flash-lite` and 3.x/2.x fallbacks) and a graceful in-character busy reply if all models are rate-limited or unavailable.
5. **JWT-Authenticated Planner Endpoint**: Require a valid LiveKit room session JWT (`Authorization: Bearer <token>`) verified via `jose` before calling Gemini.
6. **Clean Chat UX**: Hide raw internal tool names/statuses (e.g., `send_reaction completed`) from the user-facing chat bubble and auto-scroll smoothly whenever new messages or OMEN replies arrive.

### Non-Goals
- **No Unauthenticated Gemini Access**: Never expose `GEMINI_API_KEY` to the frontend or allow unauthenticated calls to `/api/agent/plan`.
- **No Blocking on Layer 1 Media**: Agent execution must never disrupt WebRTC audio, video, or screen sharing.

---

## 3. Functional Requirements

### FR-01: Local Intent Resolution & Typo Tolerance
- Normalize punctuation, repeated characters, and common typos via `TYPO_MAP` and `FUZZY_VOCAB` before matching.
- Support multi-action sentences (e.g., *"OMEN, turn off the lights, play a door sound, and bring a candle"*) and composite scares (*"OMEN, scare me"*).
- Return an immediate `AgentPlanApiResponse` without network roundtrips whenever the local engine resolves the prompt.

### FR-02: Backend Planner & Security
- `POST /api/agent/plan` validates payloads with `agentPlanRequestSchema` (Zod), enforces `tokenRateLimiter`, and verifies the caller's LiveKit JWT (`sub` + `video.roomJoin` + matching `room === meetingId`).
- `agentPlannerService.ts` validates all Gemini function-call tool arguments against `SERVER_TOOL_ARG_SCHEMAS` before returning the plan to the client.

### FR-03: Client Execution & Safety
- `executionManager.ts` executes parallel groups (`parallelGroup`) and timed delays (`delayMs`) via `capabilityRegistry.ts` and `controllers.ts`, honoring `horrorEnabled` and room lifecycle cleanup (`lifecycle.ts`).

