# Test Plan: OMEN Landing Content & Architecture Rethink

## 1. Unit & Component Verification
- **Test Suite:** Node.js native test runner (`node --test tests/*.test.cjs`).
- **Target Components:** `Encounters.tsx`, `DualReality.tsx`, `Safety.tsx`.

## 2. Test Cases

### TC-1: Encounter Showcase & Escalation Timeline
- Verify default active encounter initializes properly.
- Verify clicking encounter tab updates active visual preview and A/V indicators.
- Verify timeline phase scrub advances through all 4 escalation steps (Latent, Unease, Seizure, Restore).

### TC-2: How OMEN Works — Architecture Flow
- Verify Layer 1 (Meeting features) and Layer 2 (Director console) items render without undefined fields.
- Verify simulation trigger initiates flow animation and resets cleanly.

### TC-3: Safety & Consent Interactive Controls
- Verify Emergency Exit button triggers clean restore state.
- Verify Horror Audio, Sudden Scares, and Reduced Motion toggles invert boolean states without unhandled exceptions.
- Verify device permission and zero-cloud-recording privacy guarantees are clearly articulated.

### TC-4: Build & Type Safety
- `tsc --noEmit`: 0 TypeScript errors.
- `vite build`: successful production bundle generation without broken asset references.
