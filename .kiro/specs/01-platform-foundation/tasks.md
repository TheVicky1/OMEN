# Implementation Tasks: Platform Foundation & Secure LiveKit Token Service

- **Spec ID:** `01-platform-foundation`
- **Milestone:** Milestone 1 — Layer 1 Core Conferencing
- **Status:** Completed
- **Target Directory:** `platform/`

---

## Task Dependency Graph

```mermaid
flowchart TD
    TASK-01["TASK-01: Workspace Root Config\n(npm workspaces)"] --> TASK-02["TASK-02: Backend Scaffolding & TS"]
    TASK-01 --> TASK-09["TASK-09: Frontend Scaffolding & Vite Proxy\n(React 19, Vite 6, /api proxy)"]
    TASK-02 --> TASK-03["TASK-03: Environment Zod Schema"]
    TASK-03 --> TASK-04["TASK-04: Dynamic Versioning & Health API\n(GET /api/health via package.json)"]
    TASK-04 --> TASK-05["TASK-05: In-Memory Rate Limiter & Security\n(5 req/min per IP)"]
    TASK-02 --> TASK-06["TASK-06: Identity Generator\n(crypto.randomUUID)"]
    TASK-03 --> TASK-07["TASK-07: LiveKit Token Signing Service\n(Explicit VideoGrant flags)"]
    TASK-06 --> TASK-07
    TASK-05 --> TASK-08["TASK-08: Token API Endpoint\n(Strict UUID v4 & 1-32 chars)"]
    TASK-07 --> TASK-08
    TASK-09 --> TASK-10["TASK-10: Typed Relative Frontend API Client"]
    TASK-08 --> TASK-11["TASK-11: Vitest Offline JWT Claim Tests"]
    TASK-10 --> TASK-11
    TASK-11 --> TASK-12["TASK-12: Full Build Verification & Docs"]
```

---

## Detailed Task Breakdown

### `TASK-01`: Platform Workspace Root Configuration
- **Scope:** Establish npm workspace configuration in `platform/package.json` coordinating `frontend` and `backend` packages without third-party monorepo frameworks.
- **Dependencies:** None
- **Affected Files:**
  - `platform/package.json`
  - `platform/.gitignore`
- **Acceptance Criteria:**
  - [x] `platform/package.json` defines `workspaces: ["frontend", "backend"]`.
  - [x] Standard scripts defined: `dev`, `build`, `test`, `typecheck`.
  - [x] `node_modules`, `dist`, `.env*` properly ignored.
- **Verification Command:**
  ```bash
  npm run --prefix platform
  ```
- **Status:** [x] Complete

---

### `TASK-02`: Backend Scaffolding & TypeScript Configuration
- **Scope:** Initialize `platform/backend` with `package.json`, strict `tsconfig.json`, and directory structure (`src/`, `tests/`).
- **Dependencies:** `TASK-01`
- **Affected Files:**
  - `platform/backend/package.json`
  - `platform/backend/tsconfig.json`
- **Acceptance Criteria:**
  - [x] TypeScript strict mode enabled (`strict: true`, `noImplicitAny: true`).
  - [x] Dependencies configured (`express`, `livekit-server-sdk`, `zod`, `cors`, `helmet`, `express-rate-limit`, `dotenv`).
  - [x] Dev dependencies configured (`typescript`, `vitest`, `supertest`, `jose`, `@types/express`, `@types/cors`, `@types/node`).
- **Verification Command:**
  ```bash
  npm run --prefix platform/backend typecheck
  ```
- **Status:** [x] Complete

---

### `TASK-03`: Backend Environment Configuration with Zod Validation
- **Scope:** Create `platform/backend/src/config/env.ts` using Zod to validate all required environment variables (`PORT`, `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `FRONTEND_URL`, `TOKEN_TTL_SECONDS`) on process startup, with fail-fast exit on missing credentials.
- **Dependencies:** `TASK-02`
- **Affected Files:**
  - `platform/backend/src/config/env.ts`
  - `platform/backend/.env.example`
  - `platform/backend/tests/env.test.ts`
- **Acceptance Criteria:**
  - [x] Validates `LIVEKIT_URL` starts with `wss://` or `ws://`.
  - [x] Throws clear, unexposed error and exits if required variables are missing.
  - [x] Unit test verifies valid environment loads and invalid environment throws.
- **Verification Command:**
  ```bash
  npx vitest run platform/backend/tests/env.test.ts
  ```
- **Status:** [x] Complete

---

### `TASK-04`: Dynamic Versioning & Health Endpoint
- **Scope:** Implement `platform/backend/src/config/version.ts` reading version from `package.json`, and create `GET /api/health`.
- **Dependencies:** `TASK-03`
- **Affected Files:**
  - `platform/backend/src/config/version.ts`
  - `platform/backend/src/routes/health.ts`
  - `platform/backend/src/app.ts`
  - `platform/backend/src/server.ts`
  - `platform/backend/tests/health.test.ts`
- **Acceptance Criteria:**
  - [x] `GET /api/health` returns HTTP 200 with `{ status: "ok", timestamp: "<ISO>", version: "<version_from_package.json>" }`.
  - [x] Never exposes internal secrets, paths, or infrastructure details.
  - [x] Integration test verifies HTTP 200 response with correct version.
- **Verification Command:**
  ```bash
  npx vitest run platform/backend/tests/health.test.ts
  ```
- **Status:** [x] Complete

---

### `TASK-05`: Security Middleware & In-Memory Rate Limiting
- **Scope:** Implement Helmet security headers, restricted CORS policy, in-memory IP rate limiting (5 req/min on token routes), and centralized error handling (no stack trace leaks).
- **Dependencies:** `TASK-04`
- **Affected Files:**
  - `platform/backend/src/middleware/rateLimiter.ts`
  - `platform/backend/src/middleware/errorHandler.ts`
- **Acceptance Criteria:**
  - [x] In-memory rate limiter restricts client IP to 5 requests per minute.
  - [x] Rate limit violations return HTTP 429 with `{ "success": false, "error": { "code": "RATE_LIMIT_EXCEEDED", "message": "Too many token requests. Please wait a moment." } }`.
  - [x] Centralized error handler captures errors, suppresses internal stack traces in production, and returns consistent JSON errors.
- **Verification Command:**
  ```bash
  npx vitest run platform/backend/tests/health.test.ts
  ```
- **Status:** [x] Complete

---

### `TASK-06`: Cryptographic Participant Identity Generator
- **Scope:** Create `platform/backend/src/utils/identity.ts` utilizing `crypto.randomUUID()` to produce clean, cryptographically secure participant identities.
- **Dependencies:** `TASK-02`
- **Affected Files:**
  - `platform/backend/src/utils/identity.ts`
  - `platform/backend/tests/identity.test.ts`
- **Acceptance Criteria:**
  - [x] Uses `crypto.randomUUID()`.
  - [x] Returns valid UUID v4 string.
  - [x] Sequential calls produce distinct values.
  - [x] Unit tests verify UUID format and uniqueness.
- **Verification Command:**
  ```bash
  npx vitest run platform/backend/tests/identity.test.ts
  ```
- **Status:** [x] Complete

---

### `TASK-07`: LiveKit Token Signing Service with Explicit Permissions
- **Scope:** Implement `platform/backend/src/services/tokenService.ts` using `livekit-server-sdk` with explicitly configured VideoGrant permissions and 2-hour TTL.
- **Dependencies:** `TASK-03`, `TASK-06`
- **Affected Files:**
  - `platform/backend/src/services/tokenService.ts`
  - `platform/backend/tests/tokenService.test.ts`
- **Acceptance Criteria:**
  - [x] Instantiates `AccessToken` with server credentials, server UUID identity, and user display name.
  - [x] Explicitly defines: `roomJoin: true`, `room: meetingId`, `canPublish: true`, `canSubscribe: true`, `canPublishData: true`.
  - [x] Explicitly disables admin permissions: `roomAdmin: false`, `roomCreate: false`, `roomList: false`, `roomRecord: false`, `ingressAdmin: false`.
  - [x] Unit test verifies token generation.
- **Verification Command:**
  ```bash
  npx vitest run platform/backend/tests/tokenService.test.ts
  ```
- **Status:** [x] Complete

---

### `TASK-08`: Token Endpoint & Strict UUID v4 Zod Validation
- **Scope:** Implement `POST /api/token` route and Zod schema enforcing UUID v4 `meetingId` and 1–32 char `participantName`.
- **Dependencies:** `TASK-05`, `TASK-07`
- **Affected Files:**
  - `platform/backend/src/schemas/tokenSchema.ts`
  - `platform/backend/src/routes/token.ts`
  - `platform/backend/tests/token.test.ts`
- **Acceptance Criteria:**
  - [x] Valid request with UUID v4 meeting ID returns HTTP 200 with `{ success: true, token, identity, room, expiresIn }`.
  - [x] Non-UUID `meetingId` rejected with HTTP 400.
  - [x] `participantName` <1 or >32 characters rejected with HTTP 400.
  - [x] Extra keys rejected by `.strict()` schema with HTTP 400.
- **Verification Command:**
  ```bash
  npx vitest run platform/backend/tests/token.test.ts
  ```
- **Status:** [x] Complete

---

### `TASK-09`: Frontend Scaffolding with Vite Dev Proxy
- **Scope:** Initialize `platform/frontend` with React 19, Vite 6, TypeScript, Tailwind CSS 3.4, and a Vite proxy forwarding `/api` to `http://localhost:3001`.
- **Dependencies:** `TASK-01`
- **Affected Files:**
  - `platform/frontend/package.json`
  - `platform/frontend/tsconfig.json`
  - `platform/frontend/vite.config.ts`
  - `platform/frontend/tailwind.config.js`
  - `platform/frontend/postcss.config.js`
  - `platform/frontend/index.html`
  - `platform/frontend/src/main.tsx`
  - `platform/frontend/src/App.tsx`
  - `platform/frontend/src/index.css`
  - `platform/frontend/.env.example`
- **Acceptance Criteria:**
  - [x] React 19 and Vite 6 locked.
  - [x] Vite dev proxy maps `/api` to port 3001.
  - [x] Clean typecheck (`tsc --noEmit`) and production build (`vite build`).
  - [x] Zero premature conferencing UI.
- **Verification Command:**
  ```bash
  npm run --prefix platform/frontend build
  ```
- **Status:** [x] Complete

---

### `TASK-10`: Typed Relative Frontend API Client
- **Scope:** Implement `platform/frontend/src/services/api.ts` using relative `/api/token` and `/api/health` paths with AbortController support and structured error mapping.
- **Dependencies:** `TASK-09`
- **Affected Files:**
  - `platform/frontend/src/types/api.ts`
  - `platform/frontend/src/services/api.ts`
  - `platform/frontend/src/services/api.test.ts`
- **Acceptance Criteria:**
  - [x] Uses relative paths (`/api/token`, `/api/health`).
  - [x] Supports AbortSignal for request cancellation.
  - [x] Properly parses 400 validation and 429 rate limit responses into typed `ApiError` instances.
- **Verification Command:**
  ```bash
  npx vitest run platform/frontend/src/services/api.test.ts
  ```
- **Status:** [x] Complete

---

### `TASK-11`: Vitest Offline JWT Claim Tests
- **Scope:** Implement offline JWT claims decoding test (`platform/backend/tests/tokenClaims.test.ts`) asserting directly on actual decoded JWT payload claims.
- **Dependencies:** `TASK-08`, `TASK-10`
- **Affected Files:**
  - `platform/backend/tests/tokenClaims.test.ts`
- **Acceptance Criteria:**
  - [x] Decodes token string offline.
  - [x] Asserts `sub` is a valid UUID v4 string.
  - [x] Asserts `video.room` equals requested UUID meeting ID.
  - [x] Asserts all VideoGrant permissions match explicit definition.
  - [x] Asserts `exp - nbf` equals 7200 seconds.
- **Verification Command:**
  ```bash
  npm run --prefix platform test
  ```
- **Status:** [x] Complete

---

### `TASK-12`: Full Build Verification & Documentation Update
- **Scope:** Execute production builds for both packages, confirm zero secret exposure, verify `omen-landing/` remains untouched, and update `docs/PROGRESS.md` and `docs/CHANGELOG.md`.
- **Dependencies:** `TASK-11`
- **Affected Files:**
  - `docs/PROGRESS.md`
  - `docs/CHANGELOG.md`
  - `platform/Platform.md`
- **Acceptance Criteria:**
  - [x] Backend compiles to `platform/backend/dist/` without error.
  - [x] Frontend compiles to `platform/frontend/dist/` without error.
  - [x] `git status -- omen-landing` confirms 0 modifications.
  - [x] Documentation accurately reflects Milestone 1 completion.
- **Verification Command:**
  ```bash
  npm run --prefix platform build; git status
  ```
- **Status:** [x] Complete
