# Implementation Tasks: OMEN AI Room Director (`09-omen-ai-agent`)

## Phase 1 — Backend Secure Agent Planner
- [x] **TASK-901**: Define `agentSchema.ts` with `agentPlanRequestSchema` and `SERVER_TOOL_ARG_SCHEMAS` for strict Zod validation (`Requirement FR-02`, `Property P2`).
- [x] **TASK-902**: Implement `agentPlannerService.ts` using `@google/genai` with `FunctionDeclaration` tool schemas and resilient multi-model fallback cascade (`Requirement FR-02`, `Property P3`).
- [x] **TASK-903**: Implement `routes/agent.ts` (`POST /api/agent/plan`) with `jose` LiveKit room JWT verification, `tokenRateLimiter`, and `clockTolerance: env.TOKEN_TTL_SECONDS` (`Requirement FR-02`, `Property P1`).

## Phase 2 — Client Capability Registry & Execution Engine
- [x] **TASK-904**: Implement `capabilityRegistry.ts`, `controllers.ts`, `executionManager.ts`, and `lifecycle.ts` under `platform/frontend/src/services/agent/` (`Requirement FR-03`, `Properties P2, P4`).
- [x] **TASK-905**: Implement `useVisualEffects.ts` and `useOmenAgent.ts` to synchronize room-wide visual anomalies, sound effects, and horror reactions (`Requirement FR-03`).

## Phase 3 — Sub-10ms Local Intent Engine & Chat UX Polish
- [x] **TASK-906**: Implement `localIntentEngine.ts` with `TYPO_MAP`, `FUZZY_VOCAB`, 1,000+ conversational/horror intent patterns, and multi-step combo planning (`Requirement FR-01`, `Property P3`).
- [x] **TASK-907**: Add graceful in-character fallback when Gemini is busy/rate-limited (`Requirement FR-02`, `Property P3`).
- [x] **TASK-908**: Hide internal tool step names/statuses from chat bubbles and add smooth automatic scroll-to-bottom in `MeetingSidebar.tsx` (`Requirement Goals #6`).

