<div id="top"></div>

<div align="center">
<img src="./omen-logo.png" alt="OMEN Logo" width="320" />

<h3>A Privacy-First Real-Time WebRTC Video Conferencing Platform with a Hybrid AI Horror Engine</h3>

<p><em>Professional video calls on the surface. An interactive, AI-orchestrated supernatural experience underneath.</em></p>

<br />

[![Live App](https://img.shields.io/badge/Live_Demo-myomen.vercel.app-000000.svg?style=for-the-badge&logo=vercel&logoColor=white&color=b52b3c)](https://myomen.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-d4af37.svg?style=for-the-badge)](#contributing--license)
[![React](https://img.shields.io/badge/React-19-050505.svg?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-050505.svg?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-050505.svg?style=for-the-badge&logo=vite&logoColor=646CFF)](https://vitejs.dev/)
[![LiveKit](https://img.shields.io/badge/LiveKit-WebRTC_SFU-050505.svg?style=for-the-badge&logo=signal&logoColor=3ECF8E)](https://livekit.io/)
[![Gemini AI](https://img.shields.io/badge/Google-Gemini_AI-050505.svg?style=for-the-badge&logo=google&logoColor=4285F4)](https://ai.google.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-050505.svg?style=for-the-badge&logo=node.js&logoColor=339933)](https://nodejs.org/)

<br />

[Overview](#overview) | [Dual-Layer Experience](#the-dual-layer-experience) | [System Architecture](#system-architecture) | [OMEN AI Pipeline](#hybrid-ai--local-intent-engine) | [Features](#core-features) | [Quick Start](#quick-start) | [Project Structure](#project-structure)

</div>

---

## Overview

**OMEN** is a full-stack, open-source **real-time WebRTC video conferencing platform** engineered with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS**, **LiveKit SFU**, **Node.js / Express**, and **Google Gemini AI**.

Most video conferencing apps force a tradeoff between bloated enterprise accounts and barebones prototypes. OMEN delivers **zero-friction, guest-first encrypted meetings** with sub-second room joins, paired with an **opt-in interactive horror engine** and an **AI Room Director (`@OMEN`)** that orchestrates synchronized visual anomalies, spatial soundscapes, and animated reactions across every participant in real time.

### Why OMEN Stands Out

- **Zero-Friction Guest Entry:** No sign-ups, no passwords, and no database persistence. Share a UUID meeting link and join in seconds.
- **Dual-Portal Narrative Journey:** Transitions seamlessly from a calm, editorial light landing experience (`omen-light` at `/`) into an atmospheric dark descent (`omen-landing` at `/dark`) and finally into the live conferencing room (`platform` at `/app`).
- **Hybrid Sub-10ms AI Director:** Combines a **client-side Local Intent Engine** (typo normalization, fuzzy matching, and 1,000+ intent patterns) with a **Gemini AI fallback cascade** on the backend so commands execute instantaneously without blocking on LLM latency or rate limits.
- **Zero-Latency Web Audio Soundscape:** Preloaded and duration-trimmed audio buffers power tactile UI cues and room-wide horror SFX with mute/horror preference isolation.
- **Single-Project Unified Deployment:** All three frontends and the Express API deploy together as one unified Vercel build (`dist/` + `/api/index.ts`) with clean path rewrites.

---

## The Dual-Layer Experience

OMEN is built around a strict separation between **Layer 1 (Core Conferencing)** and **Layer 2 (Interactive Horror Engine)**:

### Layer 1: Enterprise-Grade Video Conferencing
- **Instant UUID Rooms:** One-click room creation and shareable bearer meeting links.
- **Pre-Join Lobby & Hardware Diagnostics:** Live camera preview, microphone audio level meter, and input/output device selection before entering a room.
- **Real-Time WebRTC SFU:** Adaptive audio, HD video, active speaker prioritization, and screen sharing powered by LiveKit Cloud.
- **Ephemeral Collaboration:** Real-time room chat, standard emoji reactions, and Google Calendar meeting scheduling with zero server-side message storage.
- **Capacity & Admission Control:** Backend room capacity checks and serialized admission coordination to protect SFU limits.

### Layer 2: The Interactive Horror Engine (Opt-In)
- **Synchronized Room Effects:** Trigger screen flickers, glitch distortions, camera flashes, vignette pulses, and dark atmosphere overlays locally or room-wide via LiveKit data channels.
- **Horror Reaction Overlays:** Custom animated reaction assets (`👻`, `💀`, `🧟`, `🦇`, `🔪`, `🕯️`) rendered in a dedicated overlay layer.
- **Soundboard & Spatial Audio Cues:** Room-synchronized horror sound effects with independent volume control and instant stop-all safety controls.
- **AI Room Director (`OMEN`):** Summon `OMEN` directly in chat to trigger multi-step synchronized combos (e.g., *"OMEN, scare me"*), targeted participant effects, live participant queries, or open-ended horror storytelling.

---

## System Architecture

### 1. Unified Multi-App & Cloud Infrastructure

OMEN unifies three frontend experiences and a serverless-compatible Express backend behind a single routing layer in `vercel.json`:

```mermaid
flowchart TB
    User["User Browser (WebRTC + Web Audio)"]

    subgraph Vercel["Unified Hosting & Routing (vercel.json)"]
        Light["/ -> omen-light (Editorial Light Portal)"]
        Dark["/dark -> omen-landing (Dark Descent Portal)"]
        App["/app -> platform/frontend (Core Meeting App)"]
        API["/api/* -> api/index.ts (Express Serverless Bridge)"]
    end

    subgraph Backend["platform/backend (Express + TypeScript)"]
        Health["GET /api/health"]
        Token["POST /api/token (Zod + Rate Limiter + Admission)"]
        Agent["POST /api/agent/plan (JWT Auth + Planner)"]
    end

    subgraph External["External Cloud Services"]
        LiveKit["LiveKit Cloud SFU (WebRTC Media + Data Channels)"]
        Gemini["Google Gemini API (AI Fallback Cascade)"]
    end

    User --> Light
    Light -->|"Enter the Dark"| Dark
    Dark -->|"Timed Descent / Enter Call"| App
    App -->|"HTTPS REST"| API
    API --> Health
    API --> Token
    API --> Agent
    Token -->|"Room List / HS256 JWT"| LiveKit
    Agent -->|"Structured Plan"| Gemini
    App <-->|"WSS Signaling + WebRTC + Data Channels"| LiveKit
```

### 2. Hybrid AI & Local Intent Engine

To guarantee sub-second responsiveness and resilience during high API load, OMEN processes `@OMEN` commands through a **two-tier hybrid pipeline** in `platform/frontend/src/services/agent/`:

```mermaid
flowchart LR
    Input["User Chat Message"] --> Summon{"OMEN Summoned?"}
    Summon -->|"No"| Chat["Standard Ephemeral Chat (LiveKit Data Channel)"]
    Summon -->|"Yes"| Normalize["Typo Map & Fuzzy Vocabulary Normalization"]
    Normalize --> LocalMatch{"Local Intent Engine Match? (1,000+ Patterns)"}

    LocalMatch -->|"Match Found (<10ms)"| PlanLocal["Build Multi-Step Execution Plan"]
    LocalMatch -->|"Open-Ended Query"| BackendAPI["POST /api/agent/plan (Bearer LiveKit JWT)"]

    BackendAPI --> GeminiCascade["Gemini Planner Service (Model Cascade)"]
    GeminiCascade -->|"Success"| PlanAI["Structured Tool Plan"]
    GeminiCascade -->|"Quota / Error"| Fallback["In-Character Graceful Fallback Reply"]

    PlanLocal --> Exec["Agent Execution Manager (Parallel / Delayed Steps)"]
    PlanAI --> Exec

    Exec --> Visual["Visual Effects (Flicker, Glitch, Dark Atmosphere)"]
    Exec --> Audio["Horror Audio Manager (SFX / Volume / Stop)"]
    Exec --> React["Horror Reactions (👻 💀 🧟 🦇 🔪 🕯️)"]
    Exec --> Query["Live Room Queries (Participants / Sounds)"]
```

### 3. Security, Admission & Token Flow

LiveKit API secrets never touch the browser. Every room join and AI planner call is validated and authenticated:

```mermaid
sequenceDiagram
    participant C as Client (platform/frontend)
    participant B as Backend (/api/token & /api/agent/plan)
    participant L as LiveKit Cloud SFU

    C->>B: POST /api/token { meetingId, participantName }
    B->>B: Zod Schema Validation + Express Rate Limiter
    B->>L: Check Active Room Capacity (AdmissionCoordinator)
    L-->>B: Room Slot Available
    B-->>C: Signed HS256 LiveKit JWT + wsUrl
    C->>L: Connect WebRTC (Audio, Video, Screen Share, Data Channels)
    C->>B: POST /api/agent/plan (Authorization: Bearer <LiveKit JWT>)
    B->>B: Verify JWT Signature & Room Claim via jose
    B-->>C: Validated Execution Plan
```

---

## Core Features

| Domain | Capability | Implementation Highlights |
| :--- | :--- | :--- |
| **Video & Audio** | HD WebRTC SFU Conferencing | `@livekit/components-react` + `livekit-client` with adaptive streaming and active speaker detection |
| **Pre-Join Lobby** | Device Selection & Preview | Live camera preview, real-time `AudioLevelMeter`, mic/camera/speaker switching |
| **Screen Sharing** | Tab, Window & Display Share | Native WebRTC screen share tracks with clean layout transitions |
| **Ephemeral Chat** | Real-Time Room Messaging | LiveKit data channel transport, auto-scroll, zero database storage |
| **AI Director** | Hybrid Local + Gemini Planner | `localIntentEngine.ts` (fuzzy typo repair + multi-action parsing) + `agentPlannerService.ts` |
| **Visual Effects** | Synchronized Room Anomalies | `flicker`, `glitch`, `flash`, `dark_atmosphere`, `vignette_pulse` with instant `stop_visual_effects` |
| **Audio Engine** | Zero-Latency Soundscape | Preloaded `uiAudio.ts` + `horrorAudioManager.ts` with room sync and duration-trimmed assets |
| **Security** | Hardened Express API | `helmet`, strict `cors`, `express-rate-limit`, `zod` validation, `jose` JWT verification |

---

## Quick Start

### Prerequisites

- **Node.js**: `v20.x` or newer
- **npm**: `v10+`
- **LiveKit Cloud Account**: Free project credentials from [livekit.io](https://livekit.io)
- **Google Gemini API Key** *(optional, for open-ended AI fallback)*: From [Google AI Studio](https://aistudio.google.com/)

### 1. Clone & Install

```bash
git clone https://github.com/TheVicky1/OMEN.git
cd OMEN

# Install core platform workspaces (frontend + backend)
cd platform
npm install
```

### 2. Configure Environment Variables

Create `platform/backend/.env`:

```env
PORT=3001
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
GEMINI_API_KEY=your_gemini_api_key
TOKEN_TTL_SECONDS=7200
RATE_LIMIT_MAX=30
RATE_LIMIT_WINDOW_MS=60000
```

Create `platform/frontend/.env`:

```env
VITE_LIVEKIT_URL=wss://your-project.livekit.cloud
VITE_API_URL=http://localhost:3001
```

### 3. Run Locally

Run the core conferencing platform (backend + frontend):

```bash
# Terminal 1 - Backend API (http://localhost:3001)
cd platform
npm run dev:backend

# Terminal 2 - Core Frontend (http://localhost:5173)
cd platform
npm run dev:frontend
```

Optional: Run the Light or Dark landing portals locally:

```bash
# Light Theme Portal (http://localhost:5174 or next available port)
cd omen-light && npm install && npm run dev

# Dark Descent Portal
cd omen-landing && npm install && npm run dev
```

### 4. Unified Production Build (Vercel)

From the repository root:

```bash
npm install
npm run build
```

This executes `scripts/build-vercel.mjs`, producing a unified `dist/` output:
- `/` -> `omen-light`
- `/dark/` -> `omen-landing`
- `/app/` -> `platform/frontend`
- `/api/*` -> `api/index.ts` (wrapping `platform/backend/src/app.ts`)

---

## API Reference

| Method | Endpoint | Auth / Middleware | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns service health status, timestamp, and app version |
| `POST` | `/api/token` | `tokenRateLimiter` + Zod | Validates room/participant input, checks capacity, issues signed LiveKit JWT |
| `POST` | `/api/agent/plan` | `tokenRateLimiter` + LiveKit Bearer JWT (`jose`) + Zod | Generates structured multi-step OMEN AI tool plans via Gemini fallback cascade |

---

## Verification & Quality Gates

The `platform/` workspace includes unit tests, typechecking, bundle budget checks, and Playwright E2E scripts:

```bash
cd platform

# TypeScript typechecking across frontend & backend
npm run typecheck

# Unit & component tests (Vitest)
npm run test

# Production builds for frontend & backend
npm run build

# Bundle budget verification
npm run verify:budgets
```

---

## Project Structure

```text
OMEN/
├── api/
│   └── index.ts                  # Vercel serverless bridge to Express app
├── scripts/
│   └── build-vercel.mjs          # Unified multi-app production build script
├── omen-light/                   # Light editorial landing website (/)
├── omen-landing/                 # Dark horror descent experience (/dark)
├── platform/                     # Core WebRTC conferencing monorepo (/app & /api)
│   ├── backend/
│   │   └── src/
│   │       ├── app.ts            # Express app, Helmet, CORS, route mounting
│   │       ├── server.ts         # Local Node HTTP server entrypoint
│   │       ├── routes/           # health.ts, token.ts, agent.ts
│   │       ├── services/         # tokenService, roomService, admissionCoordinator, agentPlannerService
│   │       ├── schemas/          # Zod request schemas
│   │       └── middleware/       # rateLimiter, errorHandler
│   ├── frontend/
│   │   └── src/
│   │       ├── components/       # Home, Lobby, Meeting Stage, Chat, Soundbar, Reactions
│   │       ├── hooks/            # Room router, LiveKit media, chat, sound & horror prefs, OMEN agent
│   │       └── services/
│   │           ├── agent/        # localIntentEngine, capabilityRegistry, controllers, executionManager
│   │           ├── collaborationProtocol.ts
│   │           ├── horrorAudioManager.ts
│   │           └── uiAudio.ts
│   └── scripts/                  # Playwright SFU, E2E, and bundle budget verification scripts
├── docs/                         # Specs, architecture notes, and progress logs
├── vercel.json                   # Unified rewrites and build configuration
├── package.json                  # Unified Vercel root dependencies & build script
└── LICENSE                       # MIT License
```

---

## Technology Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 6 | Fast modular UI rendering across all three apps |
| **Styling & Motion** | Tailwind CSS, Framer Motion, Lucide React | Responsive design, editorial light UI, and GPU-composited horror effects |
| **Real-Time Media** | LiveKit Client SDK, LiveKit Components | WebRTC SFU audio/video streams, screen share, and ephemeral data channels |
| **AI & Intent Engine** | Custom Local Intent Engine + `@google/genai` | Sub-10ms local intent execution with Gemini fallback for open-ended queries |
| **Backend** | Node.js, Express 4, Zod, `jose`, Helmet | Secure token minting, JWT verification, rate limiting, and capacity control |
| **Testing & Tooling** | Vitest, Testing Library, Supertest, Playwright | Unit, integration, accessibility (`axe-core`), and multi-browser SFU verification |

---

## Contributing & License

Contributions, issues, and feature ideas are welcome! Feel free to fork the repository, create a feature branch, run `npm run typecheck && npm run test` inside `platform/`, and open a pull request.

OMEN is open-source software released under the **MIT License**.

<div align="center">

<br />

**The meeting was never private.**

[Back to top](#top)

</div>
