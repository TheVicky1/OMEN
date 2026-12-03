# OMEN — Autonomous AI Meeting Agent: Implementation Tasks

## Phase A — Repository Audit & Specification
- [x] `TASK-AGT-00`: Audit existing chat, reaction, sound bar, LiveKit transport, and backend token/auth services; author `requirements.md`, `design.md`, `tasks.md`, and `test-plan.md` under `.kiro/specs/13-omen-ai-agent/`.

## Phase B — Agent Lifecycle & Capability Registry (Frontend Core)
- [ ] `TASK-AGT-01`: Create `platform/frontend/src/services/agent/lifecycle.ts` with `AgentState` (`dormant | active | deactivating`), configurable activation/deactivation phrases, and strict non-false-positive matching.
  - **Verify:** `npx vitest run src/services/agent/lifecycle.test.ts`
- [ ] `TASK-AGT-02`: Create `platform/frontend/src/services/agent/capabilityRegistry.ts` with Zod-validated capability descriptors, risk tiers (`low | medium | high`), scopes (`local | room | targeted`), dynamic discovery, and execution wrapper.
  - **Verify:** `npx vitest run src/services/agent/capabilityRegistry.test.ts`
- [ ] `TASK-AGT-03`: Create `platform/frontend/src/services/agent/executionManager.ts` supporting sequential steps, parallel steps, `delayMs`, `AbortController` cancellation, partial failure reporting, and `commandId` deduplication.
  - **Verify:** `npx vitest run src/services/agent/executionManager.test.ts`

## Phase C — Platform Capability Controllers & Visual Effects
- [ ] `TASK-AGT-04`: Implement `useVisualEffects.ts` and `VisualEffectsOverlay.tsx` (GPU-composited `flicker`, `flash`, `dark_atmosphere`, `glitch`, `vignette_pulse` with `count`, `durationMs`, `intensity`, cancellation, and `horrorEnabled` / `prefersReducedMotion` enforcement) and register `visualEffectsController.ts`.
  - **Verify:** `npx vitest run src/hooks/useVisualEffects.test.ts`
- [ ] `TASK-AGT-05`: Implement `soundController.ts`, `reactionController.ts`, and `meetingController.ts` wrapping `useHorrorSounds`, `HORROR_SOUND_MANIFEST`, `useMeetingReactions`, `ALLOWED_EMOJIS`, and verified LiveKit participant roster.
  - **Verify:** `npx vitest run src/services/agent/controllers.test.ts`

## Phase D — Backend LLM Planner & Server-Authoritative Authorization
- [ ] `TASK-AGT-06`: Add optional agent env config (`GEMINI_API_KEY` / `OPENAI_API_KEY` / `OMEN_AGENT_MODEL`) in `platform/backend/src/config/env.ts` and create `platform/backend/src/schemas/agentSchema.ts` + `services/agentCapabilityCatalog.ts`.
- [ ] `TASK-AGT-07`: Implement `platform/backend/src/services/agentPlannerService.ts` (LLM structured tool-calling with prompt-injection boundaries, context awareness for `"another one"` / delays / targets, and deterministic schema-validated fallback when no API key is configured) and `platform/backend/src/routes/agent.ts` (`POST /api/agent/plan` protected by LiveKit JWT verification + rate limiter).
  - **Verify:** `cd platform/backend && npm run typecheck && npm test`

## Phase E — Transport, `useOmenAgent` Hook & Chat UI Integration
- [ ] `TASK-AGT-08`: Add `TOPIC_AGENT = 'omen-agent'` and `AgentEffectWireSchema` to `collaborationProtocol.ts` & `collaborationTransport.ts` (reliable LiveKit data channel, 16KB guard, verified `RemoteParticipant` identity binding).
- [ ] `TASK-AGT-09`: Implement `platform/frontend/src/hooks/useOmenAgent.ts` integrating lifecycle, conversation context, `/api/agent/plan`, `AgentExecutionManager`, room-wide `omen-agent` sync, and cleanup on deactivation/unmount.
  - **Verify:** `npx vitest run src/hooks/useOmenAgent.test.ts`
- [ ] `TASK-AGT-10`: Update `MeetingSidebar.tsx` and `MeetingRoom.tsx` to surface OMEN's Dormant/Active state, OMEN personality responses, live step-by-step execution feedback, Cancel button, and Dismiss button while preserving all Layer 1 chat functionality.
  - **Verify:** `npx vitest run src/components/chat/MeetingSidebar.test.tsx src/components/room/MeetingRoom.test.tsx`

## Phase F — End-to-End Verification & Sign-Off
- [ ] `TASK-AGT-11`: Run full `typecheck`, unit/integration suites (`platform/frontend` & `platform/backend`), production `npm run build`, and verify all 20 acceptance criteria in a live meeting room.

