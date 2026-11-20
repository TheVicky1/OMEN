# OMEN — Changelog

All notable changes, architectural decisions, and development milestones are documented here.

## [Unreleased]

### Added - 2026-11-20
- **Milestone 0: Antigravity Engineering Operating System & Workspace Setup**
  - Established `AGENTS.md` and `.agents/rules/` with 7 core project rules (Context, Architecture, Workflow, Coding Standards, Quality, Security, Hackathon Scope).
  - Established `.agents/skills/` with workflows for Spec-Driven Development, Incremental Implementation, and Systematic Debugging.
  - Defined 4 specialized agent profiles: Architect, Implementer, Reviewer, and Tester.
  - Created `.agents/hooks.json` for safety guards and pre-tool automation.
  - Implemented living documentation system under `docs/` (`PROJECT.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `PROGRESS.md`, `TESTING.md`, `DEVELOPMENT.md`).
  - Created specification templates under `docs/specs/templates/` and master index `docs/specs/README.md`.
  - Established dedicated `platform/` directory boundary, strictly isolating it from the protected `omen-landing/` marketing site.

