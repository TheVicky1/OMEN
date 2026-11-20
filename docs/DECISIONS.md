# Architectural Decision Records (ADR)

## ADR-001: WebRTC Infrastructure Selection
- **Status:** Approved
- **Context:** OMEN requires low-latency, cross-platform audio/video conferencing, active speaker tracking, screen sharing, and real-time data messaging without requiring our team to manage low-level WebRTC SFU infrastructure during a hackathon.
- **Decision:** Adopt **LiveKit Cloud** with the official LiveKit Client SDK (`livekit-client`, `@livekit/components-react`) and Server SDK (`livekit-server-sdk`).
- **Alternatives Considered:**
  - *Raw WebRTC Mesh:* Does not scale beyond 3-4 participants due to upstream bandwidth constraints.
  - *PeerJS:* Limited production stability, lack of built-in SFU capability, lacks native active-speaker and track subscription abstractions.
  - *Agora / Twilio:* Higher setup friction and proprietary constraints; LiveKit is developer-first, open-source compatible, and provides first-class React components.
- **Consequences:** Low development overhead, enterprise-grade media routing, clean React hooks, requirement for server-side token minting.

---

## ADR-002: Guest-First Ephemeral Architecture
- **Status:** Approved
- **Context:** To ensure instant access with zero onboarding friction, users should be able to create or join a call within seconds.
- **Decision:** Do not implement a database, authentication service, or user accounts in Layer 1. Meetings are identified by UUIDs; participants supply a temporary display name. Chat messages are transmitted over LiveKit WebRTC data channels and evaporate when the room closes.
- **Alternatives Considered:**
  - *Supabase / Firebase Auth:* Adds unnecessary sign-up friction, migration overhead, and database maintenance during the hackathon.
- **Consequences:** Maximum privacy and speed; no persistence across sessions.

---

## ADR-003: Subdirectory Isolation for Marketing vs Platform
- **Status:** Approved
- **Context:** The repository contains an external team's marketing landing page (`omen-landing/`), while our engineering focus is the conferencing platform.
- **Decision:** Restrict all conferencing platform engineering, backend token services, and tests to the `platform/` directory. `omen-landing/` remains protected and untouched.
- **Consequences:** Prevents merge collisions, dependency conflicts, and accidental regressions.



---

## ADR-004: Strict UUID v4 Meeting Identifiers & crypto.randomUUID() Participant Identities
- **Status:** Approved
- **Context:** Predictable meeting identification and secure participant identification are essential to prevent room collision, URL routing bugs, and participant spoofing.
- **Decision:**
  - All meeting IDs are strictly validated as **UUID v4** format via Zod (`z.string().uuid()`).
  - Participant identities are generated exclusively on the server using `crypto.randomUUID()`. Clients cannot supply or override their participant ID. Display names (1–32 characters) are attached to token metadata.
- **Consequences:** Clean, standardized UUID routing across Milestone 1 token issuance and Milestone 2 URL handling; zero identity spoofing risks.

---

## ADR-005: Explicit VideoGrant Permissions & Database-less Room Lifecycle
- **Status:** Approved
- **Context:** LiveKit SDK permissions can default to open publishing if omitted. Furthermore, database-less architecture requires clarity on how rooms instantiate and persist.
- **Decision:**
  - Explicitly define all VideoGrant permissions on token creation (`roomJoin: true`, `room: meetingId`, `canPublish: true`, `canSubscribe: true`, `canPublishData: true`, and all admin flags set to `false`).
  - No separate LiveKit room-creation administrative API calls. LiveKit automatically creates the room upon first participant join with a valid token.
  - Token TTL is 2 hours; token expiration governs the initial connection attempt. Connected participants are not severed merely by token TTL expiry.
- **Consequences:** Zero privilege escalation risks; minimal backend architecture with no database dependencies.

---

## ADR-006: Relative API Architecture with Vite Development Proxy
- **Status:** Approved
- **Context:** Hardcoding `http://localhost:3001` across frontend components creates deployment fragility and CORS friction.
- **Decision:**
  - Configure Vite's development server proxy to forward `/api` requests to `http://localhost:3001`.
  - Frontend services use clean relative paths (`/api/token`, `/api/health`).
- **Consequences:** Frontend code is portable between local development and production reverse proxies.


---

## ADR-007: Rate Limiting Scope & Multi-Instance Migration Strategy
- **Status:** Approved
- **Context:** `POST /api/token` requires abuse prevention without introducing heavy database or cache infrastructure dependencies during the initial single-instance hackathon deployment.
- **Decision:**
  - Implement an in-memory sliding window rate limiter (5 requests/minute per IP) attached exclusively to the `/api/token` route.
  - Exclude `GET /api/health` from the rate limiter to prevent false positives from container health probes or heartbeat monitors.
  - Document the scaling limitation: when horizontally scaling backend instances, migrate the storage layer to Redis using `rate-limit-redis`.
- **Consequences:** Zero infrastructure overhead for single-instance deployments; clear, non-disruptive migration path for distributed production scale.


---

## ADR-008: Zero-Trust Identity on WebRTC Data Channels & Ephemeral Collaboration
- **Status:** Approved
- **Context:** Milestone 3 adds in-meeting chat and floating emoji reactions over LiveKit data channels. Allowing clients to self-report `senderIdentity` or `senderName` in JSON payloads opens a critical spoofing vector where one participant could impersonate another. Furthermore, persistent chat storage creates privacy and compliance risks for an ephemeral guest-only platform.
- **Decision:**
  - **Zero Identity on the Wire:** Completely omit `senderIdentity` and `senderName` from transmitted JSON over both reliable (`omen-chat`) and lossy (`omen-reaction`) topics.
  - **Verified Receiver Binding:** Receivers derive sender identity and display name exclusively from the cryptographic LiveKit `DataReceived` participant object (`participant.identity`, `participant.name`).
  - **Strict Payload Guard:** Wire payloads exceeding 16,384 bytes (16KB) are dropped prior to JSON parsing.
  - **Pure Ephemeral State:** In-memory chat history is capped at 200 messages in React state. No storage in `localStorage`, `sessionStorage`, or `indexedDB`. Late joiners receive zero history, preserving complete ephemeral meeting privacy.
  - **Lossy Floating Reactions:** Reactions use lossy WebRTC data channel packets with a 30-element visual concurrency cap and 3.5s auto-expiration to prevent visual flooding.
  - **Stateless Calendar Scheduling:** Google Calendar links are generated client-side via RFC-compliant prefilled URL templates, converting local dates natively to UTC ISO strings without any OAuth tokens or backend storage.
- **Consequences:** Eliminates impersonation attacks; maintains zero database overhead; preserves the privacy-first ephemeral conferencing promise.
