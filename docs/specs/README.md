# Feature Specifications Index

All non-trivial platform features must have an approved specification directory before any implementation begins.

## Master Feature Index

- [08 — Premium Landing Phase 2](08-landing-premium-phase-2/requirements.md): completed locally; [Implementation report](08-landing-premium-phase-2/implementation-report.md) · [Design and audit](08-landing-premium-phase-2/design.md) · [Tasks](08-landing-premium-phase-2/tasks.md) · [Test plan](08-landing-premium-phase-2/test-plan.md).

- [07 — Premium Landing Phase 1](07-landing-premium-phase-1/requirements.md): implemented and verified locally; see [Report](07-landing-premium-phase-1/implementation-report.md). [Audit](07-landing-premium-phase-1/audit.md) · [Design](07-landing-premium-phase-1/design.md) · [Tasks](07-landing-premium-phase-1/tasks.md) · [Test plan](07-landing-premium-phase-1/test-plan.md).

| Spec ID | Feature Name | Status | Target Milestone | Description |
| :--- | :--- | :--- | :--- | :--- |
| [`01-platform-foundation`](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/01-platform-foundation/) | Platform Foundation & Secure LiveKit Token Service | Completed & Verified | Milestone 1 | React + Vite + Tailwind + TypeScript client & Node Express LiveKit token generation service with Zod validation and rate limiting. ([Requirements](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/01-platform-foundation/requirements.md) · [Design](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/01-platform-foundation/design.md) · [Tasks](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/01-platform-foundation/tasks.md) · [Test Plan](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/01-platform-foundation/test-plan.md)) |
| [`02-meeting-media-controls`](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/02-meeting-media-controls/) | Meeting Room & Core Media Infrastructure | Proposed (Awaiting Approval) | Milestone 2 | Real-time audio/video conferencing, pre-join lobby, adaptive video grid, active speaker highlighting, screen sharing, and media track lifecycle management. ([Requirements](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/02-meeting-media-controls/requirements.md) · [Design](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/02-meeting-media-controls/design.md) · [Tasks](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/02-meeting-media-controls/tasks.md) · [Test Plan](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/02-meeting-media-controls/test-plan.md)) |
| `03-collaboration-and-scheduling` | Ephemeral Chat & Scheduling | Pending | Milestone 3 | In-meeting data channel chat, emoji reactions, Google Calendar link generation |
| `04-hardening-and-polish` | E2E Testing & Hardening | Completed & Verified | Milestone 4 | Playwright E2E suites, mobile responsiveness, error handling polish |
| `05-layer-1-finalization` | Layer 1 Finalization & Sign-Off | Completed & Verified | Milestone 5 | Audio-only placeholders, connection quality, unified sidebar, 12-max capacity enforcement |
| [`06-horror-emoji-system`](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/06-horror-emoji-system/) | Layer 2 Phase 1: Horror Emoji System | Completed & Verified | Milestone 6 | Six custom cinematic horror reaction animations (`👻 💀 🧟 🦇 🔪 🕯️`) synchronized over LiveKit data channels ([Requirements](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/06-horror-emoji-system/requirements.md) · [Design](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/06-horror-emoji-system/design.md) · [Tasks](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/06-horror-emoji-system/tasks.md) · [Test Plan](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/06-horror-emoji-system/test-plan.md)) |
| [`07-horror-sound-bar`](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/07-horror-sound-bar/) | Layer 2 Phase 2: The Horror Sound Bar | Proposed (Awaiting Approval) | Milestone 7 | Interactive horror soundboard with 6 categories, Private Preview vs Room Broadcast over LiveKit `omen-sound`, Web Audio API engine, and autoplay consent ([Requirements](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/07-horror-sound-bar/requirements.md) · [Design](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/07-horror-sound-bar/design.md) · [Tasks](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/07-horror-sound-bar/tasks.md) · [Test Plan](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/07-horror-sound-bar/test-plan.md)) |

---

## Specification Template Directory
Standard specification templates are maintained in:
`docs/specs/templates/`
- [requirements.md](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/templates/requirements.md)
- [design.md](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/templates/design.md)
- [tasks.md](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/templates/tasks.md)
- [test-plan.md](file:///c:/Users/Vicky%20Patel/Desktop/1st%20Year/OMEN/docs/specs/templates/test-plan.md)

- [09 — Premium Landing Phase 3](09-landing-premium-phase-3/requirements.md): drafted, awaiting specification review; [Design and audit](09-landing-premium-phase-3/design.md) · [Tasks](09-landing-premium-phase-3/tasks.md) · [Test plan](09-landing-premium-phase-3/test-plan.md).
- [10 — Landing structural correction](10-landing-structural-correction/requirements.md): Checkpoint A complete locally; [Report](10-landing-structural-correction/checkpoint-a-report.md) · [Design](10-landing-structural-correction/design.md) · [Tasks](10-landing-structural-correction/tasks.md) · [Test plan](10-landing-structural-correction/test-plan.md).
- [11 — Möbius-inspired final overhaul](11-mobius-inspired-final-overhaul/requirements.md): reference/source audit complete; awaiting specification approval. [Reference analysis](11-mobius-inspired-final-overhaul/reference-analysis.md) · [Visual blueprint](11-mobius-inspired-final-overhaul/design.md) · [Audit](11-mobius-inspired-final-overhaul/audit.md) · [Media plan](11-mobius-inspired-final-overhaul/assets.md) · [Tasks](11-mobius-inspired-final-overhaul/tasks.md) · [Test plan](11-mobius-inspired-final-overhaul/test-plan.md).

- [12 — Daylight monumental footer](12-daylight-monumental-footer/requirements.md): inspected and specified; awaiting explicit specification approval.
