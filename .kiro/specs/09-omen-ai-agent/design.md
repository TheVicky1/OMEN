# Design: OMEN AI Room Director (`09-omen-ai-agent`)

## 1. Architecture Overview

The OMEN AI Agent uses a **two-tier hybrid planning architecture** paired with a **capability-gated execution engine** on the frontend:

```mermaid
flowchart LR
    Chat["MeetingSidebar / Chat Input"] --> Hook["useOmenAgent.ts"]
    Hook --> Local["localIntentEngine.ts (Typo Repair + Fuzzy + 1,000+ Intents)"]
    Local -->|"Matched (<10ms)"| Exec["executionManager.ts"]
    Local -->|"Unmatched"| API["POST /api/agent/plan (Bearer LiveKit JWT)"]
    API --> Verify["jose JWT Verify + Zod + Rate Limiter"]
    Verify --> Gemini["agentPlannerService.ts (@google/genai Cascade)"]
    Gemini -->|"Structured Plan"| Exec
    Gemini -->|"429 / Unavailable"| Busy["In-Character Graceful Fallback"]
    Exec --> Registry["capabilityRegistry.ts + controllers.ts"]
    Registry --> Effects["Visual Effects / Horror Audio / Reactions / Room Query"]
```

---

## 2. Key Modules

### Frontend (`platform/frontend/src/services/agent/` & `hooks/`)
- **`localIntentEngine.ts`**: Normalizes input text, repairs typos (`TYPO_MAP`), performs fuzzy vocabulary matching (`FUZZY_VOCAB`), resolves target participant names, and emits typed `AgentPlanApiResponse` plans for greetings, identity/privacy Q&A, multi-modal horror commands, and `"OMEN, scare me"` combos.
- **`capabilityRegistry.ts`**: Defines the client-side tool registry (`trigger_visual_effect`, `stop_visual_effects`, `play_sound`, `play_random_sound`, `stop_sound`, `set_sound_volume`, `list_sounds`, `send_reaction`, `list_participants`) and validates inputs.
- **`controllers.ts`**: Bridges validated tool invocations to `useVisualEffects`, `HorrorAudioManager` / `useHorrorSounds`, `useMeetingReactions`, and LiveKit room participant state.
- **`executionManager.ts`**: Schedules step execution with support for `parallelGroup` batching, `delayMs` offsets, abort signals, and idempotent teardown via `lifecycle.ts`.
- **`useOmenAgent.ts`**: Orchestrates summon detection, local-first resolution, backend `/api/agent/plan` fallback, and clean reply insertion into the chat feed.

### Backend (`platform/backend/src/`)
- **`routes/agent.ts`**: `POST /api/agent/plan` endpoint protected by `tokenRateLimiter`, `agentPlanRequestSchema` (Zod), and `verifyRoomSessionToken()` using `jose` (`HS256`, `clockTolerance: env.TOKEN_TTL_SECONDS`).
- **`services/agentPlannerService.ts`**: Invokes `@google/genai` with structured `FunctionDeclaration` schemas, model fallback cascade, and strict `SERVER_TOOL_ARG_SCHEMAS` validation on returned tool calls.

---

## 3. Correctness Properties
- **P1 (Zero-Secret Exposure)**: `GEMINI_API_KEY` and `LIVEKIT_API_SECRET` exist strictly on the backend; the frontend only sends its room-scoped LiveKit JWT.
- **P2 (Bounded Tool Execution)**: Every planned tool step (both local and Gemini-generated) is validated against typed schemas before touching DOM effects, audio buffers, or LiveKit data channels.
- **P3 (Resilient Availability)**: Local intents never fail due to Gemini quota/load, and backend Gemini failures degrade gracefully to an in-character response without crashing the meeting UI.
- **P4 (Clean Teardown)**: Leaving a room cancels pending `executionManager` timers and resets active visual/audio effects via `lifecycle.ts`.

