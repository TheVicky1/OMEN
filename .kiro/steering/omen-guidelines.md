# OMEN Project Steering & Engineering Guidelines

This steering configuration guides native Kiro Spec-Driven Development for OMEN.

## Architecture & Technology Stack
- **Frontend:** React 19 + Vite 6 + Tailwind CSS 3.4 + strict TypeScript ESM.
- **Backend:** Node.js + Express + `livekit-server-sdk` + Zod + Helmet + CORS.
- **Media Engine:** LiveKit Cloud (`livekit-client`, `@livekit/components-react`).
- **Testing:** Vitest for unit & integration testing, Playwright for E2E.

## Core Rules & Invariants
1. **Layer 1 Priority:** Zero Layer 2 horror features (rituals, jumpscares, soundboards) until Layer 1 conferencing is 100% complete and verified.
2. **Ephemeral Guest Model:** Zero database, zero user registration/accounts, zero persistent credentials.
3. **Protected Boundaries:** `omen-landing/` is strictly managed by an independent team. Never touch or edit `omen-landing/`.
4. **Backend Single Source of Truth:** `POST /api/token` returns `wsUrl: env.LIVEKIT_URL` along with participant token.
5. **Idempotent Cleanup:** All media preview and published tracks must be released cleanly via `disconnectAndCleanup()`, extinguishing the webcam light on leave.
6. **Permissive Fallback:** Never block a user from joining because a camera or microphone is unavailable. Support Audio-Only, Video-Only, and View-Only modes.

