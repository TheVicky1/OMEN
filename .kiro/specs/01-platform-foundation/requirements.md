# Milestone 1 Requirements: Platform Foundation & Secure LiveKit Token Service

- **Spec ID:** `01-platform-foundation`
- **Milestone:** Milestone 1 — Layer 1 Core Conferencing
- **Status:** Revised with Corrections (Awaiting Final Approval Gate)
- **Target Directory:** `platform/`

---

## 1. Problem Statement
OMEN is an open-source, high-reliability video conferencing platform designed to operate with zero onboarding friction (guest-based, database-less, ephemeral rooms). Before implementing real-time WebRTC media controls, video grids, or chat in subsequent milestones, the platform requires a robust, secure, and decoupled foundation:
1. An isolated, strictly typed frontend application (React 19 + Vite 6 + Tailwind CSS 3.4 + TypeScript).
2. A lightweight, secure backend service (Node.js + Express + TypeScript + Zod) responsible for issuing cryptographically signed LiveKit access tokens.
3. Strict isolation between the core platform (`platform/`) and the independent marketing landing site (`omen-landing/`).
4. Full operational readiness for automated testing (Vitest offline token decoding), local development, and seamless handoff into Kiro's native spec-driven workflow.

---

## 2. Goals & Non-Goals

### Goals
- **G-01:** Scaffold a clean, modular platform workspace inside `platform/` with decoupled `frontend` and `backend` packages managed by standard npm workspaces.
- **G-02:** Implement a secure LiveKit token generation service (`POST /api/token`) that validates UUID v4 meeting IDs and display names using Zod, mints explicitly scoped JWT tokens via `livekit-server-sdk`, and prevents participant impersonation using server-minted `crypto.randomUUID()` identities.
- **G-03:** Provide a lightweight health check endpoint (`GET /api/health`) that reads its version directly from backend `package.json` without leaking internal credentials or infrastructure details.
- **G-04:** Enforce abuse prevention via in-memory IP-based rate limiting (5 req/min on token endpoint) and strict CORS origin restriction.
- **G-05:** Establish fail-fast environment variable validation for backend secrets (`LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `LIVEKIT_URL`) ensuring zero secret leakage to the client.
- **G-06:** Author comprehensive automated unit and integration tests using Vitest with offline JWT claim decoding and boundary validation.
- **G-07:** Configure a Vite development proxy for relative `/api` requests, eliminating hardcoded backend URLs in frontend source code.

### Non-Goals
- **NG-01:** No conferencing UI, video tiles, participant grids, or media device selector components in this milestone (deferred to Milestone 2).
- **NG-02:** No client-side LiveKit WebRTC room connection or media streaming in this milestone (deferred to Milestone 2).
- **NG-03:** No persistent database, database schemas, or ORMs (OMEN is 100% ephemeral).
- **NG-04:** No user registration, password management, session cookies, or user account models.
- **NG-05:** No separate LiveKit room-creation administrative API calls (LiveKit automatically creates rooms on first participant connection with a valid token).
- **NG-06:** No Layer 2 horror experience engine (supernatural effects, soundboards, curses, glitches) — strictly out of scope.
- **NG-07:** No modification, interference, or dependency sharing with `omen-landing/`.

---

## 3. User Stories
- **US-01 (Guest Participant):** As an anonymous meeting attendee, I want my browser to request a cryptographically signed token for a given UUID v4 meeting ID and display name, so that I can later securely connect to the LiveKit media room without creating an account.
- **US-02 (Security Engineer / Platform):** As a platform maintainer, I want participant identities to be generated cryptographically on the server using `crypto.randomUUID()` and rate-limited, so that malicious actors cannot spoof other participants, flood the token endpoint, or access LiveKit master API secrets.
- **US-03 (Developer):** As an open-source engineer, I want a single development command with a Vite proxy to run both frontend and backend concurrently, so that frontend code uses clean relative `/api` paths without hardcoding `localhost:3001`.
- **US-04 (Kiro Agent / Hackathon Judge):** As an evaluator or automated engineering tool, I want modular, testable specifications and explicit architectural boundaries, so that implementation tasks can be verified with concrete test evidence.

---

## 4. Functional Requirements

### Health & Monitoring
- **FR-01 (Health Endpoint):** The backend must expose `GET /api/health` returning HTTP 200 with `{ "status": "ok", "timestamp": "<ISO-8601>", "version": "<package.json version>" }`. The version must derive dynamically from `package.json`, and the response must never leak LiveKit credentials or internal infrastructure configurations.

### Token Issuance & Validation
- **FR-02 (Token Endpoint):** The backend must expose `POST /api/token` accepting JSON payloads.
- **FR-03 (Request Validation):** The endpoint must validate the request body against a strict Zod schema:
  - `meetingId`: String, strictly validated as a valid **UUID v4** format (`z.string().uuid()`).
  - `participantName`: String, trimmed, length between 1 and 32 characters (`min(1).max(32)`).
  - Reject unexpected properties (`.strict()`).
- **FR-04 (Invalid Payload Handling):** Requests with missing fields, invalid UUID formats, empty display names, or malformed JSON must return HTTP 400 Bad Request with standardized error details.
- **FR-05 (Server-Generated UUID Identity):** The backend must generate a unique participant identity using `crypto.randomUUID()`. The client display name must be attached to the token's `name` metadata attribute. Client requests cannot supply or override the participant ID.
- **FR-06 (Explicit LiveKit Token Permissions):** The issued LiveKit JWT token must explicitly define all VideoGrant permissions without relying on implicit SDK defaults:
  - `roomJoin: true`
  - `room: <validated_meetingId>`
  - `canPublish: true`
  - `canSubscribe: true`
  - `canPublishData: true`
  - `canPublishSources: ['camera', 'microphone', 'screen_share']`
  - `roomAdmin: false`
  - `roomCreate: false`
  - `roomList: false`
  - `roomRecord: false`
  - `ingressAdmin: false`
- **FR-07 (Token Expiration & Lifecycle):**
  - Token TTL defaults to 2 hours (7,200 seconds), configurable via environment variable `TOKEN_TTL_SECONDS`.
  - **Connection vs Session Lifecycle Contract:** LiveKit token expiration governs establishing the initial WebRTC connection. Once connected, participants are not automatically disconnected purely due to token expiration. If a participant disconnects and seeks to reconnect after token expiration, the client application will request a fresh token.
- **FR-08 (Successful Token Response):** On successful minting, the endpoint returns HTTP 200 with:
  ```json
  {
    "success": true,
    "token": "<JWT_STRING>",
    "identity": "<server_uuid>",
    "room": "<meeting_uuid>",
    "expiresIn": 7200
  }
  ```

### Room Model & Capacity
- **FR-09 (Database-less Room Model):** The backend does not maintain a room database or call LiveKit room-creation APIs. LiveKit Cloud automatically provisions the room on arrival of the first valid token.
- **FR-10 (Participant Operational Target):** The platform is architected for up to 12 concurrent participants per meeting for Layer 1. (In Milestone 1, this is an operational design target; room capacity gating can be enforced in later milestones via room configuration).

### Security & Rate Limiting
- **FR-11 (In-Memory Rate Limiting):** The token endpoint must enforce a rate limit of 5 requests per minute per IP using `express-rate-limit`. Exceeded requests must return HTTP 429 Too Many Requests with `{ "success": false, "error": { "code": "RATE_LIMIT_EXCEEDED", "message": "Too many token requests. Please wait a moment." } }`.
- **FR-12 (CORS Policy):** The backend must configure CORS to allow requests exclusively from the frontend origin specified in `FRONTEND_URL` (default: `http://localhost:5173` in development). Wildcard origins (`*`) are prohibited.
- **FR-13 (Zero Secret Leakage):** The backend must never expose `LIVEKIT_API_SECRET` or `LIVEKIT_API_KEY` in API responses, client bundles, or unhandled error stack traces.

### Frontend Foundation
- **FR-14 (Frontend Stack & Proxy):** `platform/frontend` must be configured with Vite 6, React 19, TypeScript (strict mode), and Tailwind CSS 3.4. Vite must configure a development proxy forwarding `/api` to the backend server (`http://localhost:3001`), allowing frontend code to make clean relative `/api/...` calls.
- **FR-15 (API Client Service):** The frontend must include a typed token API client service (`src/services/api.ts`) using relative `/api/token` and `/api/health` endpoints with structured error handling and AbortSignal support.

---

## 5. Non-Functional Requirements

- **NFR-01 (Performance):** Token issuance endpoint response time must be under 50ms (excluding external network latency).
- **NFR-02 (Type Safety):** 100% strict TypeScript across frontend and backend (`strict: true`, `noImplicitAny: true`, zero `any` declarations in production code).
- **NFR-03 (Build Reliability):** Both frontend (`vite build`) and backend (`tsc`) must compile cleanly with zero warnings or errors.
- **NFR-04 (Environment Fail-Fast):** If `LIVEKIT_URL`, `LIVEKIT_API_KEY`, or `LIVEKIT_API_SECRET` are missing or malformed on backend startup, the process must terminate immediately with exit code 1 and a descriptive, secret-free error message.
- **NFR-05 (Standard Package Management):** Standard npm workspaces in `platform/package.json` coordinate scripts without third-party monorepo orchestrators (Turborepo/Nx).

---

## 6. Security Requirements

- **SEC-01:** Secrets must reside strictly in `platform/backend/.env` (and never committed; tracked via `.gitignore`).
- **SEC-02:** Frontend code must only consume `VITE_` variables if needed; no LiveKit secrets or admin keys may be referenced.
- **SEC-03:** Content-Type header on `POST /api/token` must be strictly enforced as `application/json`.
- **SEC-04:** Error handlers must suppress detailed internal stack traces when `NODE_ENV=production`.

---

## 7. Edge Cases & Error Scenarios

- **EC-01 (Malformed JSON body):** Handled by body-parser error middleware, returning HTTP 400 with a clean JSON error response rather than crashing the process.
- **EC-02 (Invalid Meeting ID Format):** Request containing a non-UUID meeting ID (e.g., `room-123`, `test<script>`) immediately fails Zod UUID validation with HTTP 400.
- **EC-03 (Display Name Out of Bounds):** Empty string or name with >32 characters fails Zod validation with HTTP 400.
- **EC-04 (Token Minting Failure):** If LiveKit SDK throws during token minting, catch and return HTTP 500 with `{ "success": false, "error": { "code": "TOKEN_GENERATION_FAILED", "message": "Failed to mint room access token" } }` without exposing internal SDK stack traces.

---

## 8. Acceptance Criteria

- [ ] **AC-01:** `platform/package.json` coordinates frontend and backend scripts cleanly via standard npm workspaces.
- [ ] **AC-02:** `platform/frontend` initializes with React 19, TypeScript, Vite 6, Tailwind CSS, and dev proxy for `/api`.
- [ ] **AC-03:** `platform/backend` initializes with Node.js, Express, TypeScript, building with zero type errors.
- [ ] **AC-04:** Startup environment validation terminates cleanly if LiveKit credentials are absent.
- [ ] **AC-05:** `GET /api/health` returns HTTP 200 with dynamic version from `package.json` and zero sensitive details.
- [ ] **AC-06:** `POST /api/token` requires valid UUID v4 `meetingId` and 1–32 char `participantName`.
- [ ] **AC-07:** Participant identities are strictly generated on server via `crypto.randomUUID()`.
- [ ] **AC-08:** LiveKit tokens explicitly define all VideoGrant permissions (no admin flags; publish, subscribe, data enabled).
- [ ] **AC-09:** `POST /api/token` rate-limiting kicks in after 5 requests/minute from the same IP, returning HTTP 429.
- [ ] **AC-10:** Automated Vitest test suite decodes generated JWT offline and verifies claims, permissions, and expiration without requiring live cloud credentials.
- [ ] **AC-11:** `omen-landing/` has zero modified files.
- [ ] **AC-12:** Zero Layer 2 or meeting UI components are created prematurely.
