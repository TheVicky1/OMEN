# OMEN — Autonomous AI Meeting Agent: Test Plan

## 1. Unit Tests (Vitest)
- **`lifecycle.test.ts`:**
  - Starts in `dormant`; ordinary chat (`"Hey everyone"`, `"I love OMEN"`) does not activate.
  - Configurable activation phrases (`"OMEN, summon."`, `"OMEN wake up"`, `"Summon OMEN"`) transition to `active`.
  - Deactivation phrases (`"OMEN, bye bye"`, `"Dismiss OMEN"`, `"OMEN sleep"`) transition to `dormant` and invoke cleanup.
- **`capabilityRegistry.test.ts`:**
  - Dynamic registration/discovery of capabilities (including a mock `"nightmare_mode"` capability).
  - Zod schema rejection for invalid tool arguments; risk-tier & scope metadata enforcement.
- **`executionManager.test.ts`:**
  - Sequential steps, parallel steps, `delayMs` execution, `AbortController` cancellation mid-delay, partial failure reporting, and duplicate `commandId` suppression.
- **`useVisualEffects.test.ts`:**
  - Triggers `flicker` with requested `count`/`durationMs`, respects `horrorEnabled=false` and `prefersReducedMotion`, cancels cleanly on stop/deactivation.
- **`controllers.test.ts`:**
  - Sound controller selects from `HORROR_SOUND_MANIFEST`, avoids repeat on `"another one"`, stops active sounds.
  - Reaction controller dispatches only `ALLOWED_EMOJIS` via `useMeetingReactions`.
  - Targeted actions validate participant against live roster and reject unknown names truthfully.

## 2. Backend Route & Planner Tests (Vitest + Supertest)
- **`agentRoute.test.ts` & `agentPlanner.test.ts`:**
  - Rejects unauthenticated `POST /api/agent/plan` (missing/invalid LiveKit JWT -> `401`).
  - Validates request body with Zod (`400` on oversized/malformed input).
  - Prompt-injection payload inside chat history cannot invoke unregistered tools or escalate permissions.
  - Returns validated multi-step `AgentPlan` for LLM responses and safe clarification when ambiguous.

## 3. Component & Hook Integration Tests
- **`useOmenAgent.test.ts`:**
  - End-to-end flow: dormant ignores commands -> summon activates -> natural-language command plans & executes -> `"another one"` uses previous sound context -> `"stop everything"` cancels -> `"OMEN bye bye"` cleans up.
- **`MeetingSidebar.test.tsx`:**
  - Displays dormant vs active OMEN indicator, renders live execution step status, Cancel button aborts running sequence, Dismiss button deactivates OMEN, human chat still sends normally.

## 4. Live Meeting Verification Checklist
1. Join a meeting at `http://localhost:5173`, open Chat, confirm OMEN shows **Dormant** state.
2. Send `"Anyone tried OMEN?"` -> sent as normal chat, OMEN stays dormant.
3. Send `"OMEN, summon."` -> OMEN activates and responds.
4. Send `"Flicker the screen three times"` -> screen visibly flickers 3 times.
5. Send `"Play a scary sound"` -> sound from Sound Bar plays; send `"Another one"` -> a different sound plays.
6. Send `"Surprise everyone in 5 seconds"` -> executes after 5s; test `"Stop everything"` mid-delay -> cancels cleanly.
7. Send `"OMEN, bye bye"` -> active effects/audio stop and OMEN returns to dormant.

