# Test Plan: [Feature Name]

## 1. Unit Testing Scenarios (Vitest)
- [ ] Test 1: Verify valid input parsing.
- [ ] Test 2: Verify error thrown on invalid input.

## 2. Integration Testing Scenarios
- [ ] Test 1: Verify token server produces valid signed JWT.
- [ ] Test 2: Verify client handles expired or invalid token gracefully.

## 3. End-to-End Scenarios (Playwright)
- [ ] Flow 1: Create room -> join as guest -> publish camera track -> verify presence.

## 4. Edge Cases & Error Testing
- [ ] Deny camera permission -> verify friendly UI error prompt.
- [ ] Drop network connection -> verify reconnecting state indicator appears.

## 5. Manual Verification Checklist
- [ ] Step 1: Open browser tab.
- [ ] Step 2: Trigger action.
- [ ] Step 3: Observe result.

