---
name: incremental-implementation
description: >-
  Use this skill to guide the execution of approved tasks from .kiro/specs/<feature>/tasks.md.
  Ensures small task increments, strict typechecking, test verification, and progress updates.
---

# Incremental Implementation Workflow

Follow this cycle for every approved task in `.kiro/specs/<feature>/tasks.md`:

## Execution Steps

1. **Select Task:** Pick the next incomplete task whose dependencies are satisfied.
2. **Inspect Existing Files:** Read relevant code files before editing. Do not guess file contents.
3. **State Execution Plan:** State the immediate implementation step concisely to the user.
4. **Implement Focused Edit:** Modify only the files strictly required for this task. Never rewrite unaffected files.
5. **Run Verification:**
   - Typecheck: `npm run typecheck` or `npx tsc --noEmit`
   - Test: `npm test` or `npx vitest run <test-file>`
   - Build: `npm run build` (if reaching a milestone)
6. **Review Diff:** Check `git diff` to ensure no accidental regressions, unformatted code, or sensitive data leaks.
7. **Update State:**
   - Check off the task in `.kiro/specs/<feature>/tasks.md`
   - Update `docs/PROGRESS.md`
   - Record change in `docs/CHANGELOG.md`
8. **Report to User:** State what was implemented, quote the actual test output as evidence, and declare the next step.

