---
name: debugging-workflow
description: >-
  Use this skill whenever a bug, test failure, runtime exception, or unexpected behavior is reported in OMEN.
  Enforces a systematic reproduce -> root cause -> minimal fix -> regression test -> verify cycle.
---

# Systematic Debugging Workflow

When an issue or test failure arises, strictly follow this procedure:

## 1. Reproduce
- Identify the exact command, input, or interaction that triggers the bug.
- Run the command or test to observe the exact error message and stack trace.

## 2. Root Cause Analysis
- Inspect the stack trace, relevant files, and recent diffs.
- Determine the fundamental cause (e.g., unhandled null, race condition, missing event cleanup, wrong prop type).
- Do not patch symptoms or add superficial null checks without understanding the source.

## 3. Minimal Fix
- Formulate the smallest possible patch that completely addresses the root cause.
- Avoid wide refactoring while fixing a bug.

## 4. Regression Prevention
- Add or update an automated unit/integration test that fails without the fix and passes with it.

## 5. Verify & Evidence
- Run the full test suite and type checking.
- Document the root cause, fix, and test verification output in the report.

