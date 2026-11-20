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
# Run with coverage:
npm run test:coverage
```
- **Frontend Suites:** 14 test files passed (74 tests)
- **Backend Suites:** 7 test files passed (20 tests)
- **Total Baseline:** 21 test suites / 94 tests (100% pass rate)

### 3. Multi-Browser Live SFU Verification
```bash
# In platform/
node platform/scripts/verify-two-browsers-sfu.mjs
```
Validates real LiveKit Cloud SFU media delivery across two separate browser sessions:
- Bidirectional camera track publication and rendering.
- Live audio track active playback verification.
- Remote microphone mute and camera disable state propagation.
- Bidirectional ephemeral chat delivery with sender identity resolution.
- Floating emoji reactions with sender verification and lossy transport.
- Clean session cleanup and immediate consecutive meeting creation.

### 4. End-to-End Testing (Playwright)
```bash
# In platform/
npx playwright test
```

### 5. Production Build Validation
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

