# Milestone 1 Test Plan: Platform Foundation & Secure LiveKit Token Service

- **Spec ID:** `01-platform-foundation`
- **Milestone:** Milestone 1 — Layer 1 Core Conferencing
- **Status:** Revised with Corrections (Awaiting Final Approval Gate)
- **Target Directory:** `platform/`

---

## 1. Testing Strategy Overview
Milestone 1 testing operates **100% offline without requiring active LiveKit Cloud credentials**.
Rather than shallow mocking that only asserts function call counts, our test suite **generates genuine JWT tokens offline using LiveKit Server SDK test credentials, decodes the raw JWT claims, and asserts directly on the decoded payload**.

---

## 2. Unit Testing Scenarios (Vitest)

### A. Environment Schema Validation (`platform/backend/tests/env.test.ts`)
- [ ] **UT-ENV-01 (Valid Config):** Passes when all required environment variables (`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `PORT`) are valid strings.
- [ ] **UT-ENV-02 (Missing Secret):** Fails and throws descriptive error when `LIVEKIT_API_SECRET` is undefined or empty.
- [ ] **UT-ENV-03 (Invalid URL Protocol):** Rejects `LIVEKIT_URL` if it does not begin with `ws://` or `wss://` (e.g. `http://localhost`).
- [ ] **UT-ENV-04 (Default Values):** Asserts `PORT` defaults to `3001` and `TOKEN_TTL_SECONDS` defaults to `7200` when omitted.

### B. Participant Identity Generator (`platform/backend/tests/identity.test.ts`)
- [ ] **UT-ID-01 (UUID v4 Format):** Asserts generated identity matches standard UUID v4 regex:
  `^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`.
- [ ] **UT-ID-02 (Distinctness):** Asserts repeated calls to `generateParticipantIdentity()` return distinct, unique values.
- [ ] **UT-ID-03 (Client Non-Manipulability):** Asserts the generator relies exclusively on `crypto.randomUUID()` and accepts no client parameter override.

### C. LiveKit Token Claims & Permissions (`platform/backend/tests/tokenClaims.test.ts`)
*Decodes the generated JWT string offline using `jose` or `jsonwebtoken` and verifies actual payload claims:*
- [ ] **UT-CLAIM-01 (Subject Identity):** Asserts `payload.sub` is a valid UUID v4 matching the server-generated participant identity.
- [ ] **UT-CLAIM-02 (Display Name):** Asserts `payload.name` matches the user's requested display name.
- [ ] **UT-CLAIM-03 (Room Claim):** Asserts `payload.video.room` matches the requested UUID v4 meeting ID.
- [ ] **UT-CLAIM-04 (Explicit Allowed Permissions):**
  - `payload.video.roomJoin === true`
  - `payload.video.canPublish === true`
  - `payload.video.canSubscribe === true`
  - `payload.video.canPublishData === true`
- [ ] **UT-CLAIM-05 (Explicit Disallowed Admin Permissions):**
  - `payload.video.roomAdmin === false` (or falsy)
  - `payload.video.roomCreate === false` (or falsy)
  - `payload.video.roomList === false` (or falsy)
  - `payload.video.roomRecord === false` (or falsy)
- [ ] **UT-CLAIM-06 (Expiration & TTL):** Asserts `payload.exp - payload.iat === 7200` seconds.

### D. Frontend API Client (`platform/frontend/src/services/api.test.ts`)
- [ ] **UT-FE-01 (Relative Path Execution):** Verifies requests are dispatched to relative `/api/token` and `/api/health`.
- [ ] **UT-FE-02 (Successful Token Retrieval):** Resolves typed `TokenResponse` on HTTP 200.
- [ ] **UT-FE-03 (Validation Error Handling):** Parses HTTP 400 response into structured `ApiError` with validation details.
- [ ] **UT-FE-04 (Rate Limit Error Handling):** Parses HTTP 429 response into `ApiError` with code `RATE_LIMIT_EXCEEDED`.
- [ ] **UT-FE-05 (AbortSignal Support):** Verifies request aborts when caller triggers `AbortController.abort()`.

---

## 3. API Integration Testing Scenarios (`supertest`)

### A. Health Endpoint (`platform/backend/tests/health.test.ts`)
- [ ] **IT-HLT-01 (Response Format):** `GET /api/health` returns HTTP 200 with `{ status: "ok", timestamp: "<ISO>", version: "<version>" }`.
- [ ] **IT-HLT-02 (Dynamic Version):** Asserts `body.version` dynamically matches the version string in backend `package.json`.
- [ ] **IT-HLT-03 (Zero Secret Exposure):** Verifies no response headers or body fields contain `LIVEKIT` keys or secrets.

### B. Token Endpoint Validation (`platform/backend/tests/token.test.ts`)
- [ ] **IT-TOK-01 (Valid UUID Request):** `POST /api/token` with `{ "meetingId": "123e4567-e89b-12d3-a456-426614174000", "participantName": "Vicky" }` returns HTTP 200.
- [ ] **IT-TOK-02 (Non-UUID Meeting ID):** `POST /api/token` with `{ "meetingId": "alpha-room-99", "participantName": "Vicky" }` returns HTTP 400 with message `"meetingId must be a valid UUID v4"`.
- [ ] **IT-TOK-03 (Display Name Bounds):**
  - Empty string `""` -> HTTP 400.
  - Name > 32 characters -> HTTP 400.
  - Valid 1–32 char name (e.g. `"Vicky Patel"`) -> HTTP 200.
- [ ] **IT-TOK-04 (Strict Schema Extra Keys):** `POST /api/token` with `{ "meetingId": "...", "participantName": "...", "role": "admin" }` returns HTTP 400.
- [ ] **IT-TOK-05 (Malformed JSON):** Raw malformed JSON body returns HTTP 400 rather than crashing the Express process.

### C. In-Memory Rate Limiting Integration Test (`platform/backend/tests/rateLimit.test.ts`)
- [ ] **IT-RL-01 (Under Limit):** Sends 5 consecutive requests from a single test IP — all 5 return HTTP 200.
- [ ] **IT-RL-02 (Rate Limit Triggered):** Sends 6th request within 60 seconds — returns HTTP 429 Too Many Requests with `{ "code": "RATE_LIMIT_EXCEEDED" }`.

---

## 4. Build, Typecheck & Verification Commands

```bash
# 1. Typecheck Backend
npm run --prefix platform/backend typecheck

# 2. Run Backend Unit & Integration Tests (100% Offline)
npm run --prefix platform/backend test

# 3. Build Backend
npm run --prefix platform/backend build

# 4. Typecheck Frontend
npm run --prefix platform/frontend typecheck

# 5. Build Frontend
npm run --prefix platform/frontend build

# 6. Verify omen-landing/ Remains Untouched
git status -- omen-landing
```

---

## 5. Manual Verification Checklist

- [ ] 1. Start backend: `npm run --prefix platform/backend dev`
- [ ] 2. Check health endpoint in browser/curl: `curl http://localhost:3001/api/health` -> HTTP 200 with dynamic package version.
- [ ] 3. Test token request via curl using valid UUID v4:
  ```bash
  curl -X POST http://localhost:3001/api/token \
    -H "Content-Type: application/json" \
    -d "{\"meetingId\": \"123e4567-e89b-12d3-a456-426614174000\", \"participantName\": \"Tester\"}"
  ```
  Verify JSON response contains a valid JWT string and UUID identity.
- [ ] 4. Test rate-limiting via curl by issuing 6 requests in a loop -> observe 6th request returns HTTP 429.
- [ ] 5. Start frontend: `npm run --prefix platform/frontend dev` -> visit `http://localhost:5173` -> observe clean foundation readiness card and verify Vite proxy routes `/api/health` cleanly.
