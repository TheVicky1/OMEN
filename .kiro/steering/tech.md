---
inclusion: always
---

# Tech Stack

## Core Dependencies

### Daylight & Dark Landings (`omen-light/`, `omen-landing/`)
- **React** + **Vite** (`v6.4.x`) — Fast HMR and production bundling
- **TypeScript** — Strict type safety
- **Tailwind CSS** (`v3.4`) — Utility-first styling with custom design tokens
- **Framer Motion** — Physics-based scroll and UI micro-animations
- **Lucide React** — Crisp UI iconography
- **Web Audio API** (`omen-landing/`) — Zero-latency ambient horror soundscape

### Core Platform (`platform/frontend/`, `platform/backend/`, `api/`)
- **Frontend**: React 19 + Vite 6 + Tailwind CSS 3.4 + `livekit-client` / `@livekit/components-react` + `localIntentEngine.ts` + Web Audio API (`uiAudio.ts`, `horrorAudioManager.ts`)
- **Backend**: Node.js + Express + `livekit-server-sdk` + `@google/genai` + `jose` + Zod + Helmet + CORS
- **Deployment**: Unified Vercel single-project build (`scripts/build-vercel.mjs` + `vercel.json` + `api/index.ts`)

### Testing & Verification
- **Vitest** — Unit and integration test runner
- **Playwright** — End-to-end browser verification and layout audits
- **TypeScript (`tsc --noEmit`)** — Strict compile-time verification

