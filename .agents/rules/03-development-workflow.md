# Rule 3: Development Workflow

## The 10-Stage Engineering Cycle
Every non-trivial feature or substantial modification must strictly follow this lifecycle:

```
UNDERSTAND ➔ INSPECT ➔ SPECIFY ➔ PLAN ➔ APPROVE ➔ IMPLEMENT ➔ TEST ➔ REVIEW ➔ UPDATE ➔ REPORT
```

1. **UNDERSTAND:** Grasp the exact user request, requirements, and constraints.
2. **INSPECT:** Read the existing codebase, inspect Git status, and check dependencies before writing code.
3. **SPECIFY:** Draft or locate the specification files in `.kiro/specs/<feature>/`:
   - `requirements.md`
   - `design.md`
   - `tasks.md`
   - `test-plan.md`
4. **PLAN:** Partition tasks into small, decoupled increments with clear acceptance criteria.
5. **APPROVE:** **CRITICAL GATE** — Present the specification and implementation plan to the user. Wait for explicit approval before implementing code.
6. **IMPLEMENT:** Execute one task (or tightly coupled slice) at a time. Do not touch unrelated files or rewrite working code.
7. **TEST:** Execute relevant automated tests (unit/integration/E2E), type checking (`tsc --noEmit`), and observe live output.
8. **REVIEW:** Review the git diff against acceptance criteria, security standards, and regression risks.
9. **UPDATE:** Mark task status in `tasks.md`, update `docs/PROGRESS.md`, and log in `docs/CHANGELOG.md`.
10. **REPORT:** Provide a clear, evidence-based summary of what was accomplished, test results, and next actions.

## Streamlined Flow for Small Bug Fixes
Small fixes do not require full 4-document specifications, but still require:
1. Inspection of the root cause.
2. Proposal of the minimal fix.
3. Execution and test verification.
4. Update to progress/changelog.

