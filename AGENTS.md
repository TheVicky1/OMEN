# OMEN — Agent Operating Guidelines

Welcome to the OMEN engineering workspace. All agents working in this repository must strictly adhere to the following rules, boundaries, and workflows.

## 1. Protected Areas & Ownership Boundaries
- **`omen-landing/` is PROTECTED:** This directory hosts the marketing landing website managed by an independent team. DO NOT modify, overwrite, restructure, delete, or interfere with `omen-landing/` unless explicitly instructed with authorized confirmation.
- **`platform/` is the Core Application Workspace:** All video conferencing platform engineering, backend services, real-time media integration, and frontend platform code reside strictly within `platform/`.
- **Root Configurations:** Never modify root configuration without understanding cross-project impact.

## 2. Core Operating Rules
Detailed rules are modularized and enforced in `.agents/rules/`:
- **Rule 1: Project Context** (`.agents/rules/01-project-context.md`): Product vision, hackathon context, Layer 1 vs Layer 2 boundaries.
- **Rule 2: Architecture** (`.agents/rules/02-architecture.md`): Approved stack (React, Vite, Tailwind CSS, LiveKit, Node/Express, TypeScript), component boundaries, data flow.
- **Rule 3: Development Workflow** (`.agents/rules/03-development-workflow.md`): UNDERSTAND → INSPECT → SPECIFY → PLAN → APPROVE → IMPLEMENT → TEST → REVIEW → UPDATE → REPORT.
- **Rule 4: Coding Standards** (`.agents/rules/04-coding-standards.md`): TypeScript strictness, component conventions, error handling, zero unnecessary abstractions.
- **Rule 5: Testing & Quality** (`.agents/rules/05-testing-and-quality.md`): Vitest, Playwright, typecheck (`tsc --noEmit`), evidence-based verification.
- **Rule 6: Security** (`.agents/rules/06-security.md`): LiveKit token security on backend, zero token exposure, input validation via Zod, safe shell execution.
- **Rule 7: Hackathon Scope** (`.agents/rules/07-hackathon-scope.md`): Strict Layer 1 prioritization. Zero Layer 2 implementation until Layer 1 is complete and validated.

## 3. Spec-Driven Development Requirement
For any substantial feature:
1. Produce specifications under `.kiro/specs/<feature-name>/`:
   - `requirements.md`
   - `design.md`
   - `tasks.md`
   - `test-plan.md`
2. Wait for explicit user approval before writing code.
3. Execute tasks incrementally and verify with actual command output.
4. Keep `docs/PROGRESS.md` continuously updated.