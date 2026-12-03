# OMEN — Autonomous AI Meeting Agent: Technical Design

## 1. Existing Reusable Components (Repository Audit)
| Existing Module | Path | Role in Agent Architecture |
| :--- | :--- | :--- |
| Meeting Chat Hook | `platform/frontend/src/hooks/useMeetingChat.ts` | Preserves human chat on `omen-chat`; extended/paired with agent lifecycle & local OMEN conversation timeline. |
| Meeting Sidebar UI | `platform/frontend/src/components/chat/MeetingSidebar.tsx` | Hosts the OMEN Chat UI, dormant/active presence banner, live execution status cards, cancel & deactivate controls. |
| Horror Sound Hook & Manifest | `platform/frontend/src/hooks/useHorrorSounds.ts`, `platform/frontend/src/services/horrorSoundManifest.ts` | Reused directly by the **Sound Controller** (`listSounds`, `previewSound`, `broadcastSound`, `stopAll`, `setMasterVolume`). |
| Horror Reactions Hook & Meta | `platform/frontend/src/hooks/useMeetingReactions.ts`, `platform/frontend/src/services/collaborationProtocol.ts` | Reused directly by the **Reaction Controller** (`sendReaction` with `ALLOWED_EMOJIS` & `HORROR_REACTION_META`). |
| Horror Preferences | `platform/frontend/src/hooks/useHorrorPreferences.ts` | Enforces `horrorEnabled` and `effectiveIntensity` (`full | reduced`) + `prefersReducedMotion`. |
| Collaboration Transport | `platform/frontend/src/services/collaborationTransport.ts` | Reused for 16KB size-guarded JSON encode/decode and LiveKit `participant` identity binding. |
| Backend Express App & Security | `platform/backend/src/app.ts`, `middleware/rateLimiter.ts`, `config/env.ts` | Hosts new `POST /api/agent/plan` and `POST /api/agent/authorize` routes with Helmet, CORS, Zod, and rate limiting. |

## 2. High-Level Architecture

```
MeetingSidebar (OMEN Chat UI: Dormant / Active / Execution Timeline)
       │
       ▼
useOmenAgent (Lifecycle Manager + Conversation Context + Cancellation)
       │
       ├──► Backend: POST /api/agent/plan (Authenticated Room + LLM Tool Planner + Zod Validation)
       │
       ▼
AgentExecutionManager (Sequential / Parallel / Delays / AbortController / Idempotency)
       │
       ▼
CapabilityRegistry (Dynamic Tool Discovery, Schemas, Risk Tiers, Permissions)
       │
       ├──► VisualEffectsController (New: CSS/DOM Stage Effects Overlay + reliable room sync)
       ├──► SoundController (Wraps useHorrorSounds + HORROR_SOUND_MANIFEST)
       ├──► ReactionController (Wraps useMeetingReactions + ALLOWED_EMOJIS)
       └──► MeetingInteractionController (Validates room/participant targets & UI state)
```

## 3. New Components Required

### Backend (`platform/backend/src/`)
1. `config/env.ts` (update): Optional `GEMINI_API_KEY` / `OPENAI_API_KEY` / `OMEN_AGENT_MODEL` + `OMEN_AGENT_PROVIDER` environment variables (never sent to browser; graceful deterministic/schema-validated planner fallback if API key is unset in local/CI test environments).
2. `schemas/agentSchema.ts`: Zod schemas for `AgentPlanRequest`, `AgentToolCall`, `AgentPlanResponse`, `AgentAuthorizeRequest`, and risk-tier metadata.
3. `services/agentCapabilityCatalog.ts`: Server-side mirror of registered capability schemas (`visual_effect`, `stop_visual_effects`, `play_sound`, `play_random_sound`, `stop_sound`, `set_sound_volume`, `send_reaction`, `send_reaction_sequence`, `stop_reactions`, `list_capabilities`) so the LLM only ever sees registered capabilities and validated JSON schemas.
4. `services/agentPlannerService.ts`:
   - Builds a prompt-injection-hardened system prompt (separating untrusted user/chat content from system tool instructions).
   - Calls the configured LLM provider (`fetch` to Gemini/OpenAI REST API — zero heavy SDK bloat) with structured JSON / function-calling output.
   - Validates every returned step (`toolName`, `args`, `delayMs`, `parallelGroup`, `scope`, `targetParticipant`) against Zod schemas.
   - Rejects unknown tools or unverified participant targets.
5. `routes/agent.ts`:
   - `POST /api/agent/plan` (rate-limited, verifies LiveKit JWT or room-bound session token, validates input with `agentPlanRequestSchema`, returns validated `AgentPlan`).
   - `POST /api/agent/confirm` (explicit confirmation token/check for `high`-risk actions).

### Frontend (`platform/frontend/src/`)
1. `services/agent/capabilityRegistry.ts`:
   - Central extensible registry (`registerCapability`, `unregisterCapability`, `getCapabilities`, `getCapabilityDescriptorsForPlanner`, `executeCapability`).
   - Each capability defines: `name`, `description`, `inputSchema` (Zod), `riskLevel` (`low | medium | high`), `scope` (`local | room | targeted`), `requiresConfirmation`, and `execute(input, ctx)`.
2. `services/agent/lifecycle.ts`:
   - Configurable activation & deactivation phrase matcher (`matchLifecycleIntent`) that distinguishes explicit commands (`"OMEN, summon."`, `"OMEN bye bye"`) from ordinary conversation mentioning OMEN (`"Did you see OMEN?"`).
3. `services/agent/executionManager.ts`:
   - Executes `AgentPlan` steps (sequential, parallel batches, `delayMs` timers), tracks `ExecutionStatus` (`planning | running | completed | failed | cancelled`), supports `AbortController` cancellation, prevents duplicate execution via `commandId` deduplication, and cleans up all active effects/timers on deactivation.
4. `services/agent/controllers/`:
   - `visualEffectsController.ts` + `hooks/useVisualEffects.ts` + `components/room/VisualEffectsOverlay.tsx`: GPU-composited (`opacity`, `transform`, `filter`) overlay supporting `flicker`, `flash`, `dark_atmosphere`, `glitch`, `vignette_pulse`, controllable `count`, `durationMs`, `intensity`, and immediate cancellation.
   - `soundController.ts`: Registers `play_sound`, `play_random_sound`, `stop_sound`, `set_sound_volume`, `list_sounds` backed directly by `HORROR_SOUND_MANIFEST` and `useHorrorSounds`. Tracks `lastPlayedSoundId` for `"another one"` context.
   - `reactionController.ts`: Registers `send_reaction`, `send_reaction_sequence`, `stop_reactions` backed by `useMeetingReactions` and `ALLOWED_EMOJIS`.
   - `meetingController.ts`: Registers `list_participants`, `get_room_state` using verified LiveKit `participants`.
5. `hooks/useOmenAgent.ts`:
   - Coordinates `lifecycle`, `conversationContext` (bounded last 12 turns + active effects + last sound/reaction + room roster), backend `/api/agent/plan`, `AgentExecutionManager`, and reliable `omen-agent` room-wide effect sync (`reliable: true`, sender bound from LiveKit `RemoteParticipant`, respecting recipient `horrorEnabled` & `prefersReducedMotion`).
6. `components/chat/MeetingSidebar.tsx` (update):
   - Renders OMEN's state banner (**Dormant** with summon hint vs **Active** with pulsing crimson OMEN indicator + **Dismiss** button), OMEN messages, live step execution timeline (`Planning...`, `Flickering screen...`, `Done`), inline **Cancel** button for running/delayed sequences, and high-risk confirmation prompt if ever triggered.

## 4. Transport & Security Design
- **Dedicated Reliable Channel (`TOPIC_AGENT = 'omen-agent'`):** Room-wide visual/agent effect broadcasts use `room.localParticipant.publishData(bytes, { reliable: true, topic: TOPIC_AGENT })` — never the lossy `omen-reaction` channel.
- **Server-Authoritative Planning & Auth:** `POST /api/agent/plan` requires a valid LiveKit room token (`Authorization: Bearer <livekitToken>`) verified with `jose` against `LIVEKIT_API_SECRET`, binding `participantIdentity` and `meetingId` authoritatively on the server!
- **Prompt Injection Defense:** User/chat messages are passed strictly as untrusted user data; tool definitions and permissions are server-owned; every tool argument is re-validated with Zod on both server and client before execution.
- **Consent & Accessibility:** Remote room-wide visual/sound effects respect each recipient's `horrorEnabled` and `prefersReducedMotion` settings.

## 5. Testing Strategy
- **Backend Unit & Route Tests (`platform/backend/tests/`):** `agentSchema.test.ts`, `agentPlanner.test.ts`, `agentRoute.test.ts` (auth, rate limit, prompt injection, schema validation, mocked LLM + deterministic fallback).
- **Frontend Unit & Integration Tests (`platform/frontend/src/`):** `lifecycle.test.ts`, `capabilityRegistry.test.ts`, `executionManager.test.ts`, `visualEffects.test.tsx`, `useOmenAgent.test.ts`, `MeetingSidebar.test.tsx`.
- **Verification:** `npm run typecheck`, `npm test`, `npm run build` across both workspaces, plus live two-browser / E2E verification.

