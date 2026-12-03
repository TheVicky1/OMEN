# Milestone 4 Task Breakdown & Implementation Roadmap

## 1. Implementation Governance: Strict Stage Gates

In accordance with OMEN Engineering Rules, tasks MUST proceed in strict sequential stages:
`SPECIFY → REVIEW → APPROVE → IMPLEMENT → TEST → REVIEW`

Every implementation task defines its own standalone unit/integration test requirements, regression risks, and verification commands. The final E2E suite is NOT the first point of evaluation.

---

## 2. Task Matrix

| Task ID | Stage | Description | Target Files | Dependencies | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`TASK-401`** | **Specification** | Author & synchronize complete Milestone 4 specifications across `.kiro/specs/` and `.kiro/specs/` | `.kiro/specs/04-*`, `.kiro/specs/04-*` | None | [x] Completed |
| **`TASK-402`** | **Approval Gate** | Present refined M4 specification to user and await explicit written authorization | Conversation | `TASK-401` | [x] Completed |
| **`TASK-403`** | **Implementation** | Implement Application & Scoped Stage Error Boundaries with track release & stage reset | `platform/frontend/src/components/common/` | `TASK-402` | [x] Completed |
| **`TASK-404`** | **Implementation** | Implement Production Code-Splitting & Vite Manual Chunking with Automated Budget Enforcement | `platform/frontend/src/components/room/MeetingRoom.tsx`, `platform/frontend/vite.config.ts`, `platform/scripts/verify-bundle-budgets.mjs` | `TASK-402` | [x] Completed |
| **`TASK-405`** | **Implementation** | Implement Keyboard Accessibility, Focus Trapping Hook, ARIA Live Regions & State Announcements | `platform/frontend/src/hooks/useFocusTrap.ts`, `platform/frontend/src/components/` | `TASK-402` | [x] Completed |
| **`TASK-406`** | **Implementation** | Implement Responsive Layout Hardening (375px mobile full-width drawer, 100dvh, scroll-safe controls) | `platform/frontend/src/components/chat/ChatPanel.tsx`, `platform/frontend/src/components/room/VideoGrid.tsx` | `TASK-402` | [x] Completed |
| **`TASK-407`** | **Verification** | Author Deterministic Headless Playwright E2E Test Suite for Failure States & Room Lifecycles | `platform/scripts/verify-e2e-scenarios.mjs` | `TASK-403`–`TASK-406` | [x] Completed |
| **`TASK-408`** | **Verification** | Execute Final Multi-Browser Live SFU Verification on LiveKit Cloud | `platform/scripts/verify-two-browsers-sfu.mjs` | `TASK-407` | [x] Completed |
| **`TASK-409`** | **Documentation**| Synchronize Living Documentation (`docs/PROGRESS.md`, `CHANGELOG.md`, `TESTING.md`) & Final Report | `docs/`, `.kiro/` | `TASK-408` | [x] Completed |

---

## 3. Granular Task Specifications & Acceptance Gates

### `TASK-403`: Application & Scoped Stage Error Boundaries
- **Files in Scope:**
  - `platform/frontend/src/components/common/ErrorBoundary.tsx`
  - `platform/frontend/src/components/common/StageErrorBoundary.tsx`
  - `platform/frontend/src/components/common/ErrorBoundary.test.tsx`
  - `platform/frontend/src/components/room/MeetingRoom.tsx`
- **Acceptance Criteria:**
  1. Catches rendering exceptions without unmounting the outer document or controls.
  2. Application boundary immediately calls `mediaCleanupCoordinator.stopAllTracks()` to turn off camera LEDs.
  3. Stage boundary renders styled recovery card with "Reset Stage" button while preserving `meetingId` and LiveKit connection.
  4. Sanitizes error output to avoid logging tokens or sensitive user info.
- **Unit/Integration Test Requirements:**
  - Vitest test throwing synthetic errors inside stage boundary; asserts "Reset Stage" remounts children cleanly.
- **Regression Risks:** Breaking normal video grid rendering if boundary catches un-thrown errors.
- **Verification Command:** `npm test --prefix platform/frontend src/components/common/ErrorBoundary.test.tsx`
- **Pass/Fail Criteria:** 100% test pass rate, exit code 0.

---

### `TASK-404`: Production Code-Splitting & Automated Bundle Budget Enforcement
- **Files in Scope:**
  - `platform/frontend/src/components/room/MeetingRoom.tsx`
  - `platform/frontend/vite.config.ts`
  - `platform/scripts/verify-bundle-budgets.mjs`
  - `platform/package.json`
- **Acceptance Criteria:**
  1. `ScheduleMeetingModal` and `DeviceSettingsModal` dynamically loaded via `React.lazy()` with `<Suspense>`.
  2. Vite Rollup `manualChunks` separates `vendor-livekit`, `vendor-react`, and `vendor-ui`.
  3. Every individual generated `.js` chunk in `dist/assets/` is strictly < 500 kB uncompressed.
  4. Vite build emits zero chunk size warnings (`chunkSizeWarningLimit` remains 500 kB).
  5. Script `verify-bundle-budgets.mjs` verifies raw and gzipped sizes against budgets.
- **Unit/Integration Test Requirements:**
  - Vitest test asserting dynamic modal loading renders correctly under `Suspense`.
- **Regression Risks:** Missing exports in lazy-loaded modules causing runtime import errors.
- **Verification Command:** `npm run build --prefix platform && node platform/scripts/verify-bundle-budgets.mjs`
- **Pass/Fail Criteria:** Build succeeds with 0 chunk warnings and budget enforcement script exits with code 0.

---

### `TASK-405`: Keyboard Accessibility, Focus Trapping & ARIA Announcements
- **Files in Scope:**
  - `platform/frontend/src/hooks/useFocusTrap.ts`
  - `platform/frontend/src/hooks/useFocusTrap.test.ts`
  - `platform/frontend/src/components/room/MeetingControls.tsx`
  - `platform/frontend/src/components/chat/ChatPanel.tsx`
  - `platform/frontend/src/components/room/DeviceSettingsModal.tsx`
  - `platform/frontend/src/components/schedule/ScheduleMeetingModal.tsx`
- **Acceptance Criteria:**
  1. `useFocusTrap` traps `Tab`/`Shift+Tab` cycling inside open modals; restores focus to trigger on close.
  2. `Escape` dismisses modals and drawers.
  3. All icon buttons declare `aria-label` and `aria-pressed` reflecting dynamic mute/camera states.
  4. ARIA live regions (`aria-live="polite"`) announce new incoming chat messages and mic state changes.
  5. High-contrast focus rings (`focus-visible:ring-2`) visible on keyboard focus.
- **Unit/Integration Test Requirements:**
  - Vitest tests for `useFocusTrap` simulating Tab loops and Escape dismissals.
- **Regression Risks:** Focus traps preventing clicks on modal backdrop or close buttons.
- **Verification Command:** `npm test --prefix platform/frontend src/hooks/useFocusTrap.test.ts`
- **Pass/Fail Criteria:** 100% test pass rate, exit code 0.

---

### `TASK-406`: Responsive Layout Hardening (375px Mobile Viewport)
- **Files in Scope:**
  - `platform/frontend/src/components/chat/ChatPanel.tsx`
  - `platform/frontend/src/components/room/MeetingControls.tsx`
  - `platform/frontend/src/components/room/VideoGrid.tsx`
- **Acceptance Criteria:**
  1. At 375px viewport (mobile): ChatPanel renders full-screen (100vw, 100dvh) with clear touch close button.
  2. Meeting control bar is horizontally scrollable with touch momentum, preventing button clipping.
  3. Video grid collapses to 1 column with clean vertical scroll and 16:9 aspect ratios.
- **Unit/Integration Test Requirements:**
  - CSS layout assertions and DOM class tests in Vitest.
- **Regression Risks:** Breaking desktop grid auto-sizing when altering Tailwind responsive classes.
- **Verification Command:** `npm run typecheck --prefix platform && npm test --prefix platform`
- **Pass/Fail Criteria:** Zero typecheck errors, all existing unit tests pass.

---

### `TASK-407`: Deterministic CI Playwright E2E Suite
- **Files in Scope:**
  - `platform/playwright.config.ts`
  - `platform/e2e/happy-path.spec.ts`
  - `platform/e2e/failure-states.spec.ts`
  - `platform/e2e/accessibility.spec.ts`
- **Acceptance Criteria:**
  1. Runs headlessly in CI with `--use-fake-ui-for-media-stream` and `--use-fake-device-for-media-stream`.
  2. Validates all 16 failure scenarios in the traceability matrix.
  3. Automated accessibility scan via `@axe-core/playwright` asserts 0 critical/serious violations.
  4. Full suite executes in < 60 seconds total.
- **Regression Risks:** Flaky tests due to fixed timeouts; must use locator-based auto-waiting.
- **Verification Command:** `npx playwright test`
- **Pass/Fail Criteria:** 100% test pass rate, exit code 0.

---

### `TASK-408`: Final Multi-Browser Live SFU Verification
- **Files in Scope:**
  - `platform/scripts/verify-two-browsers-sfu.mjs`
- **Acceptance Criteria:**
  1. Runs against `wss://omen-wk3i0o71.livekit.cloud`.
  2. Successfully passes all 9 live multi-browser verification checkpoints.
- **Verification Command:** `node platform/scripts/verify-two-browsers-sfu.mjs`
- **Pass/Fail Criteria:** Exit code 0 with all checks marked `[VERIFIED]`.

---

### `TASK-409`: Living Documentation & Final Completion Report
- **Files in Scope:**
  - `docs/PROGRESS.md`
  - `docs/CHANGELOG.md`
  - `docs/TESTING.md`
  - `.kiro/specs/04-e2e-hardening/`
  - `.kiro/specs/04-e2e-hardening/`
- **Acceptance Criteria:**
  1. All Milestone 4 tasks marked completed.
  2. Test count and verification evidence recorded accurately.
- **Verification Command:** `git diff --check`
- **Pass/Fail Criteria:** Zero whitespace or conflict errors, clean git status.
