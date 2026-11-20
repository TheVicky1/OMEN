# OMEN — Testing Strategy & Verification Guide

## Testing Principles
1. **Evidence-Based:** Never declare a test passed without executing the command and reviewing the real output.
2. **Fast Feedback:** Unit and typecheck tests must execute in seconds.
3. **Layer Isolation:** Test token signing, Zod validation, and utility functions in unit tests; test end-to-end room joining with Playwright.

## Testing Layers

### 1. Type Checking
```bash
# In platform/
npm run typecheck
# or
npx tsc --noEmit
```

### 2. Unit & Integration Testing (Vitest)
```bash
# In platform/
npm test
# Or workspace-specific:
npm test --prefix platform/frontend
npm test --prefix platform/backend
```
- **Frontend Suites:** 16 test files passed (83 tests)
  - `src/components/common/ErrorBoundary.test.tsx` (4 tests)
  - `src/hooks/useFocusTrap.test.tsx` (5 tests)
  - `src/hooks/useMeetingChat.test.ts` (7 tests)
  - `src/hooks/useMeetingReactions.test.ts` (7 tests)
  - `src/services/collaborationProtocol.test.ts` (11 tests)
  - `src/utils/calendar.test.ts` (11 tests)
  - `src/hooks/useScreenShareHandler.test.ts` (5 tests)
  - `src/hooks/useLocalPreview.test.ts` (4 tests)
  - `src/components/room/DeviceSettingsModal.test.tsx` (2 tests)
  - `src/components/room/RoomConnectionManager.test.tsx` (3 tests)
  - `src/services/mediaCleanup.test.ts` (7 tests)
  - `src/services/api.test.ts` (5 tests)
  - `src/hooks/useRoomRouter.test.ts` (5 tests)
  - `src/utils/uuid.test.ts` (5 tests)
  - `src/hooks/useAudioOutputSupport.test.ts` (1 test)
  - `src/components/room/MeetingRoom.test.tsx` (1 test)
- **Backend Suites:** 7 test files passed (20 tests)
  - `tests/token.test.ts` (6 tests)
  - `tests/rateLimit.test.ts` (1 test)
  - `tests/cors.test.ts` (2 tests)
  - `tests/health.test.ts` (2 tests)
  - `tests/tokenClaims.test.ts` (2 tests)
  - `tests/env.test.ts` (4 tests)
  - `tests/identity.test.ts` (3 tests)
- **Total Unit/Component Baseline:** 23 test suites / 103 tests (100% pass rate)

### 3. Production Bundle Budget Audit
```bash
# In platform/
npm run verify:budgets
```
Reads `dist/assets/`, calculates uncompressed and gzipped sizes via `zlib.gzipSync()`, and asserts that:
- `vendor-livekit`: <= 650 kB raw / <= 200 kB gzip
- `vendor-react`: <= 250 kB raw / <= 80 kB gzip
- `vendor-validation`: <= 100 kB raw / <= 30 kB gzip
- `vendor-ui`: <= 50 kB raw / <= 15 kB gzip
- Entry & Modal chunks: <= 100 kB raw / <= 25 kB gzip
- Stylesheet: <= 50 kB raw / <= 10 kB gzip
- Total Payload: ~1,060 kB raw / ~293 kB gzip across 9 files

### 4. Automated End-to-End Scenarios (Playwright)
```bash
# In platform/
npm run test:e2e
```
Executes 23 automated assertions in headless Google Chrome:
- **Suite 1 (Happy Path):** HomeView -> Instant Meeting -> Lobby -> Room -> Controls -> Chat -> Leave.
- **Suite 2 (Failure States & Permissions Degradation):**
  - Camera permission denied: user can join without camera (audio-only).
  - Microphone permission denied: user can join without microphone (video-only).
  - Token API 500 failure: clear actionable error banner displayed, retry action present, zero infinite hang.
- **Suite 3 (Accessibility & Responsiveness):**
  - Modal focus trapping: Tab cycling kept strictly inside `DeviceSettingsModal`.
  - Escape key dismisses modal and restores focus to triggering settings button.
  - 375px mobile viewport: Chat drawer spans 100% width, meeting room maintains zero horizontal document overflow.

### 5. Multi-Browser Live SFU Verification
```bash
# In platform/
npm run verify:sfu
# or
node platform/scripts/verify-two-browsers-sfu.mjs
```
Validates real LiveKit Cloud SFU media delivery across two separate browser sessions:
- Bidirectional camera track publication and rendering.
- Live audio track active playback verification.
- Remote microphone mute and camera disable state propagation.
- Bidirectional ephemeral chat delivery with sender identity resolution.
- Floating emoji reactions with sender verification and lossy transport.
- Clean session cleanup and immediate consecutive meeting creation.

### 6. Production Build Validation
```bash
# In platform/
npm run build
```

## Continuous Verification Checklist
- [ ] TypeScript compiles cleanly with zero errors (`tsc --noEmit`).
- [ ] No ESLint / formatting violations.
- [ ] All unit test suites pass.
- [ ] Vite production build completes with zero errors.
- [ ] Media devices release hardware tracks upon meeting leave.

