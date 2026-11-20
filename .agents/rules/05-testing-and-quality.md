# Rule 5: Testing and Quality

## Testing Strategy
1. **Type Checking:** Run `tsc --noEmit` on every task completion to ensure zero type errors.
2. **Unit & Integration Tests (Vitest):**
   - Test room state transition logic, token generation schemas, device enumeration parsing, and URL generators.
   - Mock external network calls and WebRTC peer connection primitives where appropriate.
3. **End-to-End Tests (Playwright):**
   - Verify critical flows: room creation -> joining as guest -> UI control interaction -> meeting leave.
4. **Build Verification:**
   - Execute `npm run build` or Vite build before declaring milestones complete.

## Verification Integrity (Zero Fabrication)
- **Never claim a test passed without running it.**
- **Always capture and quote the actual exit code and tool output** as concrete evidence in reports.
- If a test fails, diagnose the root cause instead of skipping or deleting the test.

