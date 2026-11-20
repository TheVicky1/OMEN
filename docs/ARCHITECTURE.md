# OMEN — System Architecture

## Architecture Diagram

```
                 +---------------------------+
                 |       Client Browser      |
                 |  (React 18 + LiveKit SDK) |
                 +-------------+-------------+
                               |
         +---------------------+---------------------+
         | HTTP (Token Gen)                          | WebRTC (Media Streams / Data)
         v                                           v
+------------------+                       +-------------------+
|  Token Server    |                       |   LiveKit Cloud   |
| (Node / Express) |                       |     (SFU Mesh)    |
| - Signs JWT via  |                       | - Video / Audio   |
|   Server SDK     |                       | - Screen share    |
+------------------+                       | - Data channels   |
                                           +-------------------+
```

## Boundaries & Responsibilities

### 1. Frontend Client (`platform/client` or `platform/src`)
- **UI Framework:** React with TypeScript, Vite, Tailwind CSS.
- **Media Controller:** LiveKit React Components (`@livekit/components-react`) and Client SDK (`livekit-client`).
- **Core Screens:**
  - Home / Lobby: Generate new meeting UUID or join via meeting link; enter guest display name; device preview (camera/mic).
  - Meeting Room: Adaptive video grid, participant tiles, control bar (mic, cam, screen share, leave), side drawer (ephemeral chat, participant list), device settings modal.
- **State Management:** LiveKit Room connection events, local React state for UI overlays.

### 2. Backend Token Service (`platform/server` or `platform/api`)
- **Runtime:** Node.js with Express.
- **Core Role:** Issue scoped LiveKit Access Tokens (`AccessToken`) containing:
  - Participant identity (sanitized display name / guest ID).
  - Room name (validated UUID).
  - Permissions: `canPublish: true`, `canSubscribe: true`, `canPublishData: true`.
- **Validation:** Zod schema validation on incoming join requests.

### 3. Media & Real-Time Engine (LiveKit Cloud)
- WebRTC Selective Forwarding Unit (SFU).
- Audio level detection for active speaker indication.
- WebRTC data channels for low-latency in-meeting chat and reactions:
  - `omen-chat` (reliable transport): UUID-based message tracking, optimistic client echo, 200-message memory bound, original UUID retry action.
  - `omen-reaction` (lossy transport): Ephemeral emoji delivery, 30-element visual concurrency cap, 3.5s auto-expiration, and 1,000-ID bounded deduplication cache.
  - Zero-Trust Identity Authority: Wire JSON strictly omits sender identity; receivers bind sender metadata exclusively to verified LiveKit packet headers (`participant.identity`).
  - Wire Defense: 16KB pre-parse size limit prevents malformed buffer overruns.

## Key Architectural Principles
- **No Database:** No user rows, no credential storage, no persistent chat logs.
- **Ephemeral Rooms:** Rooms instantiate on participant arrival and tear down upon departure.
- **Environment Isolation:** LiveKit API secrets exist solely on the server side.



## Production Deployment & Scaling Architecture

### 1. API Routing in Production vs. Development
- **Development:** Vite's development server proxy routes `/api` directly to `http://localhost:3001`, enabling developers to write relative `fetch('/api/...')` calls with zero CORS friction.
- **Production (Unified Domain / Reverse Proxy):** If frontend static assets and the backend API are fronted by NGINX, Cloudflare, or a unified platform (e.g. Docker container serving client assets with an Express fallback), all API requests remain relative (`/api/...`) with zero CORS overhead.
- **Production (Split Domains):** If the frontend (e.g., Vercel) and backend (e.g., Render/Railway) reside on distinct origins, `VITE_API_URL` is set to the backend domain (`https://api.omen.video`). Express CORS middleware dynamically validates the incoming `Origin` against `FRONTEND_URL`, rejecting or omitting CORS reflection for unauthorized origins.

### 2. Rate Limiting Scaling Strategy
- **Current Architecture (Single-Instance):** `express-rate-limit` utilizes an in-memory sliding window limiter (5 requests per minute per IP on `POST /api/token`). This incurs zero latency and requires no third-party infrastructure.
- **Distributed Scaling Path:** In-memory rate limiting is node-local and not synchronized across horizontally scaled backend processes. When deploying multiple backend instances behind a round-robin load balancer, the limiter should be transitioned to a shared store via `rate-limit-redis` without altering the endpoint API contract.


### 3. Real-Time Collaboration Subsystem (Milestone 3)
- **Data Channels Architecture:** Uses native LiveKit data channels (`room.localParticipant.publishData`) multiplexed over existing WebRTC peer connections without separate WebSocket servers.
  - **Topic `omen-chat` (Reliable):** Ephemeral text messages (`reliable: true`). Max payload 16KB. Memory bounded strictly to 200 items in React state. Incoming rate limited to 10 msgs/sec per participant. Zero persistence.
  - **Topic `omen-reaction` (Lossy):** Ephemeral emoji reactions (`reliable: false`). Curated emoji set (`👍`, `👏`, `❤️`, `😂`, `😮`, `🎉`). Max 30 visual elements rendered simultaneously. 3.5s auto-expiration timers with unmount garbage collection.
- **Zero-Trust Identity Resolution:** Wire JSON excludes sender identity and name. The receiving client binds identity strictly to the verified LiveKit `DataReceived` participant object, eliminating spoofing and identity tampering.
- **Client-Side Calendar Scheduling:** Deep-link generation via RFC-compliant Google Calendar template URLs (`https://calendar.google.com/calendar/render?action=TEMPLATE...`). Converts local date/time into explicit UTC ISO strings (`YYYYMMDDTHHmmssZ`), natively resolving DST and timezone offsets with zero backend state.
