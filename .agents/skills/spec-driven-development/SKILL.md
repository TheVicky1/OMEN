---
name: spec-driven-development
description: >-
  Use this skill whenever defining or planning any substantial feature for OMEN.
  It guides creating requirements.md, design.md, tasks.md, and test-plan.md, and enforcing
  the approval gate before code implementation.
---

# Spec-Driven Development Workflow

This skill ensures disciplined, rigorous engineering by requiring complete technical specifications before code is written.

## Directory Standard
All specifications must be stored under:
`.kiro/specs/<feature-name>/`

And registered in:
`.kiro/specs/README.md`

## The 4 Required Specification Documents

### 1. `requirements.md`
- **Problem Statement:** Why does this feature need to exist?
- **Goals & Non-Goals:** Explicit boundaries.
- **User Stories:** "As a [user], I want to [action] so that [benefit]."
- **Functional Requirements:** Exact behavior and inputs/outputs.
- **Non-Functional Requirements:** Latency, reliability, responsive design.
- **Acceptance Criteria:** Verifiable pass/fail criteria.
- **Edge Cases & Error Scenarios:** Network disconnects, permission rejections, empty inputs.

### 2. `design.md`
- **Technical Approach:** High-level solution and trade-offs.
- **Architecture & Component Responsibilities:** Which components own what.
- **Data Flow & State Management:** LiveKit tracks, hooks, events, and React state.
- **API Contracts:** Token request/response formats, Zod schemas.
- **Security & Error Handling:** Input validation, error boundaries.
- **Testing Strategy:** Which automated tests will validate this design.

### 3. `tasks.md`
- **Ordered Implementation Plan:** Small, decoupled tasks with task IDs (`TASK-01`, `TASK-02`).
- **Dependencies:** What must be done before this task can start.
- **Acceptance Criteria:** Specific criteria per task.
- **Testing Requirements:** Commands to verify the task.
- **Status Checkboxes:** `[ ] Pending`, `[/] In Progress`, `[x] Complete`.

### 4. `test-plan.md`
- **Unit Testing Scenarios:** Logic tests (Vitest).
- **Integration Testing Scenarios:** Component + hook interactions.
- **E2E Scenarios:** User flows (Playwright).
- **Manual Verification Checklist:** Step-by-step UI actions.

## The Approval Gate
**MANDATORY:** Once specifications are drafted, present them to the user. DO NOT write production code until the user explicitly reviews and approves the specification.

