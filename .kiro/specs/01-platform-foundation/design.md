# Milestone 1 Technical Design: Platform Foundation & Secure LiveKit Token Service

- **Spec ID:** `01-platform-foundation`
- **Milestone:** Milestone 1 — Layer 1 Core Conferencing
- **Status:** Revised with Corrections (Awaiting Final Approval Gate)
- **Target Directory:** `platform/`

---

## 1. System Architecture

OMEN follows a decoupled client-server architecture with an ephemeral, database-less design. The backend service serves strictly as a token issuer and health reporter; it does not store meeting rooms in a database or proxy real-time WebRTC media streams. Media distribution and automatic room provisioning are handled directly by LiveKit Cloud SFU.

```mermaid
flowchart LR
    subgraph Browser ["Client Browser"]
        FE["React 19 + Vite 6 Client\n(platform/frontend)"]
    end

    subgraph BackendService ["Token Service (Node/Express)"]
        Proxy["Vite Dev Proxy\n(/api ➔ :3001)"]
        BE["Express API\n(platform/backend)"]
        Val["Zod Validator\n(UUID v4, 1-32 chars)"]
        RL["In-Memory Rate Limiter\n(5 req/min per IP)"]
        UUID_Gen["crypto.randomUUID()\n(Server-minted identity)"]
        LK_Signer["LiveKit Token Signer\n(livekit-server-sdk)"]
    end

    subgraph ExternalCloud ["External Cloud"]
        LK_Cloud["LiveKit Cloud SFU\n(wss://your-project.livekit.cloud)"]
    end

    FE -->|"1. POST /api/token\n(meetingId: UUID, participantName)"| Proxy
    Proxy --> BE
    BE --> Val
    Val --> RL
    RL --> UUID_Gen
    UUID_Gen --> LK_Signer
    LK_Signer -->|"2. Mint JWT\n(Explicit VideoGrant)"| BE
    BE -->|"3. Return JWT Token + UUID Identity"| FE
    FE -.->|"Future Milestone 2:\nDirect WebRTC (Auto-provisions room)"| LK_Cloud
```

---

## 2. Directory Structure

The platform is structured using standard npm workspaces under `platform/`:

```
platform/
├── package.json               # Root workspace coordinator (npm workspaces: ["frontend", "backend"])
├── .gitignore                 # Platform ignore (node_modules, dist, .env)
├── Platform.md                # Platform architectural boundary
├── frontend/                  # React 19 + Vite 6 + Tailwind Client
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   ├── vite.config.ts         # Includes /api proxy to http://localhost:3001
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── public/
│   │   └── favicon.svg
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── index.css
│       ├── services/
│       │   └── api.ts         # Relative /api client with AbortController
│       └── types/
│           └── api.ts         # Shared Token & Health Response Types
└── backend/                   # Node.js + Express Token Service
    ├── package.json
    ├── tsconfig.json
    ├── .env.example
    ├── src/
    │   ├── app.ts             # Express app setup, middleware, routes
    │   ├── server.ts          # Server listener entry with fail-fast env check
    │   ├── config/
    │   │   ├── env.ts         # Zod-validated environment config
    │   │   └── version.ts     # Reads version dynamically from package.json
    │   ├── middleware/
    │   │   ├── rateLimiter.ts # In-memory 5 req/min IP limiter
    │   │   └── errorHandler.ts# Centralized error handler (no stack leaks)
    │   ├── routes/
    │   │   ├── health.ts      # GET /api/health (dynamic version)
    │   │   └── token.ts       # POST /api/token (UUID v4 + 1-32 chars)
    │   ├── schemas/
    │   │   └── tokenSchema.ts # Zod request validation schema
    │   ├── services/
    │   │   └── tokenService.ts# LiveKit JWT generation with explicit permissions
    │   └── utils/
    │       └── identity.ts    # crypto.randomUUID() participant generator
    └── tests/
        ├── health.test.ts     # Health endpoint integration test
        ├── token.test.ts      # Token generation & validation tests
        ├── tokenClaims.test.ts# Offline JWT claim decoding verification
        ├── identity.test.ts   # UUID v4 generator unit test
        └── env.test.ts        # Environment schema validation tests
```

---

## 3. Frontend Architecture & Relative API Configuration

### Technology Stack
- **Framework:** React 19.0.0 (locked)
- **Bundler / Dev Server:** Vite 6.0.0 (locked)
- **Styling:** Tailwind CSS 3.4
- **Testing:** Vitest

### Development Proxy Configuration
To avoid hardcoding `http://localhost:3001` across the frontend, `platform/frontend/vite.config.ts` configures a local proxy:
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
```

### Typed API Client (`platform/frontend/src/services/api.ts`)
The frontend client uses standard relative calls:
- `fetch('/api/health')`
- `fetch('/api/token', { method: 'POST', body: JSON.stringify({ meetingId, participantName }) })`
- Configurable fallback to `import.meta.env.VITE_API_URL` for standalone/production builds where frontend and backend reside on different domains.

---

## 4. Backend Architecture & Responsibilities

### Technology Stack
- **Runtime:** Node.js (v20+ / v24+)
- **Framework:** Express 4.21
- **Language:** TypeScript 5.7 (Strict mode)
- **Validation:** Zod 3.24
- **LiveKit SDK:** `livekit-server-sdk` 2.9+
- **Security:** `cors`, `helmet`, `express-rate-limit`
- **Testing:** Vitest + `supertest` + `jose` (for offline JWT decoding verification)

### Dynamic Versioning (`src/config/version.ts`)
The backend reads its version directly from `package.json`:
```typescript
import packageJson from '../../package.json';
export const APP_VERSION = packageJson.version || '0.1.0';
```
This guarantees that `GET /api/health` never drifts from the actual release version.

### Participant Identity Generator (`src/utils/identity.ts`)
```typescript
import { randomUUID } from 'node:crypto';

export function generateParticipantIdentity(): string {
  return randomUUID();
}
```
Uses standard cryptographically secure UUID v4 strings, completely removing arbitrary timestamp prefixes.

### Explicit LiveKit Token Permissions (`src/services/tokenService.ts`)
LiveKit token permissions are explicitly defined to prevent reliance on SDK defaults:
```typescript
import { AccessToken } from 'livekit-server-sdk';
import { env } from '../config/env';
import { generateParticipantIdentity } from '../utils/identity';

export interface TokenResult {
  token: string;
  identity: string;
  room: string;
  expiresIn: number;
}

export async function createMeetingToken(meetingId: string, participantName: string): Promise<TokenResult> {
  const identity = generateParticipantIdentity();
  const ttl = env.TOKEN_TTL_SECONDS;

  const at = new AccessToken(env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET, {
    identity,
    name: participantName,
    ttl,
  });

  // Explicit Layer 1 VideoGrant definition
  at.addGrant({
    roomJoin: true,
    room: meetingId,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
    canPublishSources: ['camera', 'microphone', 'screen_share'],
    roomAdmin: false,
    roomCreate: false,
    roomList: false,
    roomRecord: false,
    ingressAdmin: false,
  });

  const token = await at.toJwt();

  return {
    token,
    identity,
    room: meetingId,
    expiresIn: ttl,
  };
}
```

---

## 5. Token Lifecycle & Room Creation Strategy

### Room Lifecycle (Database-less)
- OMEN does not invoke a LiveKit administrative "create room" endpoint, nor does it store room IDs in a database.
- LiveKit Cloud automatically provisions a room when the first participant connects with a valid token referencing that room ID.
- The room automatically tears down after all participants disconnect (governed by LiveKit Cloud's default empty room timeout).

### Token Expiration vs Connected Session Lifecycle
- **Connection Gate:** Token TTL (default: 2 hours) dictates the window within which a participant can initiate a connection to the room.
- **Active Session:** In LiveKit, once a participant is connected, token expiration does not terminate an active WebRTC call.
- **Reconnection Contract:** If an attendee disconnects (network drop or tab refresh) after the initial 2-hour token window, the client application will make a fresh call to `POST /api/token` to obtain a current token before reconnecting.

---

## 6. Sequence Diagram: Token Generation Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Client Browser (React)
    participant Proxy as Vite Proxy (/api)
    participant API as Express API (/api/token)
    participant RL as In-Memory Rate Limiter
    participant Val as Zod Validator
    participant TS as Token Service
    participant LK as LiveKit Server SDK

    User->>Proxy: POST /api/token { meetingId: UUID_v4, participantName }
    Proxy->>API: Forward to Express (:3001)
    API->>RL: Check IP request count
    alt Exceeded (> 5 req/min)
        RL-->>User: 429 Too Many Requests { code: "RATE_LIMIT_EXCEEDED" }
    else Under Limit
        RL->>Val: Validate payload against tokenRequestSchema
        alt Non-UUID v4 or Invalid Name (>32 chars)
            Val-->>User: 400 Bad Request { code: "VALIDATION_ERROR", details }
        else Valid Payload
            Val->>TS: createMeetingToken(meetingId, participantName)
            TS->>TS: identity = crypto.randomUUID()
            TS->>LK: new AccessToken(KEY, SECRET, { identity, name, ttl })
            TS->>LK: addGrant(explicit VideoGrant)
            LK-->>TS: Signed JWT String
            TS-->>API: { token, identity, room, expiresIn }
            API-->>User: 200 OK { success: true, token, identity, room, expiresIn }
        end
    end
```

---

## 7. API Contracts

### Health Check Endpoint
- **URL:** `GET /api/health`
- **Response (200 OK):**
```json
{
  "status": "ok",
  "timestamp": "2026-11-20T16:00:00.000Z",
  "version": "0.1.0"
}
```

### Token Request Endpoint
- **URL:** `POST /api/token`
- **Headers:** `Content-Type: application/json`
- **Request Body Schema (Zod):**
```typescript
import { z } from 'zod';

export const tokenRequestSchema = z.object({
  meetingId: z
    .string({ required_error: 'meetingId is required' })
    .uuid('meetingId must be a valid UUID v4'),
  participantName: z
    .string({ required_error: 'participantName is required' })
    .trim()
    .min(1, 'participantName cannot be empty')
    .max(32, 'participantName cannot exceed 32 characters')
}).strict(); // Rejects unexpected parameters
```

- **Success Response (200 OK):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "identity": "6ec0bd7f-11c0-43da-975e-2a8ad9ebae0b",
  "room": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
  "expiresIn": 7200
}
```

---

## 8. In-Memory Rate Limiting Architecture & Limitations
- **Configuration:** In-memory sliding window using `express-rate-limit`:
  - Window: 60 seconds (1 minute).
  - Max requests: 5 requests per IP address.
- **Architectural Limitation:** In-memory rate limiting applies per Node.js process. In a future horizontally scaled, multi-instance deployment, this would be replaced with a Redis-backed rate limiter. For the single-instance hackathon deployment, an in-memory limiter introduces zero infrastructure dependencies and zero latency.

---

## 9. Testing Strategy (100% Offline with Real JWT Decoding)

Rather than merely asserting mock function calls, our testing strategy utilizes **genuine offline JWT generation and claim verification**:
1. **Offline JWT Decoding:** The backend token service uses test credentials (`devkey`, `secret32`) to sign tokens via `livekit-server-sdk`.
2. **Claim Verification:** The test suite decodes the raw JWT string and asserts on actual claims:
   - `sub`: Valid UUID v4 string matching server-generated identity.
   - `name`: Matches user's requested display name.
   - `video.room`: Matches requested UUID v4 meeting ID.
   - `video.roomJoin`: Strictly `true`.
   - `video.canPublish`: Strictly `true`.
   - `video.canSubscribe`: Strictly `true`.
   - `video.canPublishData`: Strictly `true`.
   - `video.roomAdmin`: Strictly `false`.
   - `video.roomCreate`: Strictly `false`.
   - `video.roomList`: Strictly `false`.
   - `video.roomRecord`: Strictly `false`.
   - `exp - iat`: Exactly `7200` seconds.
3. **Identity Unit Tests:**
   - Verifies `crypto.randomUUID()` format.
   - Verifies sequential calls return distinct UUIDs.
   - Verifies identity cannot be injected via client payload.
