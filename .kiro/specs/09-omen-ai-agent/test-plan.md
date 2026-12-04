# Test Plan: OMEN AI Room Director (`09-omen-ai-agent`)

## 1. Unit & Integration Test Suites

### Frontend (`platform/frontend`)
- **`src/services/agent/localIntentEngine.test.ts`**: Verifies greeting/identity/privacy Q&A resolution, `TYPO_MAP` & `FUZZY_VOCAB` repair, multi-action parsing, `"scare me"` combo generation, and pass-through to Gemini for open-ended queries.
- **`src/services/agent/capabilityRegistry.test.ts`**: Validates tool schemas, parameter bounds, and unknown tool rejection.
- **`src/services/agent/controllers.test.ts`**: Verifies visual effect, sound playback, reaction broadcast, and participant listing controller dispatch.
- **`src/services/agent/executionManager.test.ts`**: Tests parallel group execution, delayed steps, and cancellation on abort.
- **`src/services/agent/lifecycle.test.ts`**: Ensures clean teardown of pending agent timers and effects on room exit.
- **`src/hooks/useOmenAgent.test.ts`**: Tests summon detection, local-first short-circuiting, `/api/agent/plan` fallback, and error handling.
- **`src/components/chat/MeetingSidebar.test.tsx`**: Verifies chat rendering, smooth auto-scroll behavior, and suppression of internal tool execution labels.

### Backend (`platform/backend`)
- **`tests/`**: Validates `agentPlanRequestSchema`, `jose` JWT verification (`POST /api/agent/plan`), and `agentPlannerService` fallback behavior under mocked Gemini responses.

## 2. Verification Commands
```bash
cd platform
npm run typecheck
npm run test
npm run build
```

