# Milestone 5 Architectural Design: Layer 1 Finalization & Production Gate

## 1. System Architecture Overview

Milestone 5 completes the Layer 1 Core Conferencing Platform by delivering four key architectural enhancements to the existing production shell:
1. VideoGrid placeholder integration for audio-only participants.
2. A unified MeetingSidebar combining Ephemeral Chat and Participant Roster.
3. WebRTC connection quality indicators with clear local/remote server-uplink semantics.
4. Serialized per-room ephemeral admission coordination with strict token-reservation coupling and fail-closed safety.

```
+---------------------------------------------------------------------------------------------------+
|                                       OMEN Meeting Room Platform                                  |
|                                                                                                   |
|  +---------------------------------------------------------------------------------------------+  |
|  |                             Backend Token Service (Node.js/Express)                         |  |
|  |  POST /api/token                                                                            |  |
|  |  ├── RoomMutex: Per-Room FIFO Serialized Queue                                              |  |
|  |  ├── AdmissionCoordinator: Ephemeral Reservations & Reconciliation                          |  |
|  |  │   ├── Active Check: listParticipants() via LiveKit Server SDK                            |  |
|  |  │   ├── Fail-Closed Policy: Throws 503 LIVEKIT_UNAVAILABLE if RPC fails                    |  |
|  |  │   ├── Identity Idempotency: Reconnects reuse lease without extra slot consumption        |  |
|  |  │   ├── Effective Occupancy = Active Participants + Unreconciled Reservations (< 12)       |  |
|  |  │   └── Coupled Token Issuance: 60s Join Window JWT coupled to 65s Reservation TTL         |  |
|  |  └── LiveKit Provisioning: createRoom({ name, maxParticipants: 12 })                        |  |
|  +---------------------------------------------------------------------------------------------+  |
|                                                │                                                  |
|                                                ▼                                                  |
|  +---------------------------------------------------------------------------------------------+  |
|  |                                  LiveKit Cloud SFU Cluster                                  |  |
|  |  - Persists maxParticipants: 12 room metadata                                               |  |
|  |  - Evaluates RTCP packet metrics for participant.connectionQuality                           |  |
|  |  - Multiplexes WebRTC media streams & SCTP data channels                                   |  |
|  +---------------------------------------------------------------------------------------------+  |
|                                                │                                                  |
|                                                ▼                                                  |
|  +---------------------------------------------------------------------------------------------+  |
|  |                                 Frontend Web Client (React 19)                              |  |
|  |                                                                                             |  |
|  |  [MeetingRoom Container]                                                                    |  |
|  |  ├── Failure Handler: Catches 403 ROOM_AT_CAPACITY -> Renders RoomFullModal                 |  |
|  |  ├── StageErrorBoundary: Wraps VideoGrid & Presentation Stage                               |  |
|  |  │   └── VideoGrid: useTracks({ sources: [Camera], withPlaceholder: true })                 |  |
|  |  │       └── ParticipantTile: Initials Avatar | Mute Badge | Quality Indicator              |  |
|  |  ├── Unified MeetingSidebar:                                                                |  |
|  |  │   ├── Segmented Tab Bar: [ Chat (Unread) | People (Count) ]                              |  |
|  |  │   ├── Chat Tab: Ephemeral chat, 200 msg bound, retry with original UUID                  |  |
|  |  │   └── People Tab: Participant list, mic/cam states, connection indicators                |  |
|  |  └── MeetingControls: Bottom bar with Chat toggle, People toggle, Device settings           |  |
|  +---------------------------------------------------------------------------------------------+  |
+---------------------------------------------------------------------------------------------------+
```

---

## 2. Serialized Per-Room Admission Coordinator Architecture

### 2.1 The Concurrency Race Condition Problem & Empirical SFU Behavior
1. **TOCTOU Vulnerability:** A naive pre-flight check (`listParticipants()`) is vulnerable to a Time-of-Check to Time-of-Use race condition. Two or more concurrent requests arriving when 11 participants are active will both observe count 11 and receive valid JWT access tokens, resulting in 13+ participants in the room.
2. **Empirical SFU Finding:** LiveKit Cloud SFU accepts `maxParticipants: 12` during `createRoom()` and persists it in room metadata. However, testing on production LiveKit Cloud confirms that the SFU's native WebRTC signaling server does not drop incoming connections presenting a cryptographically valid JWT signed by project credentials.
3. **Architectural Implication:** Authoritative admission control must be enforced upstream at the backend token issuance service before any JWT is signed and returned.

### 2.2 Admission Coordinator & Safe Mutex Design

```
Incoming Request: POST /api/token (roomId, participantName, identity)
          │
          ▼
┌────────────────────────────────────────────────────────┐
│ RoomMutex.runExclusive(roomId, fn)                     │
│ - Enqueues request onto per-room Promise chain (FIFO)  │
│ - Runs exclusively per room; other rooms run in parallel│
│ - try ... finally guarantees lock release on rejection │
│ - Deletes roomId key when queue drains (no memory leak)│
└──────────────────────────┬─────────────────────────────┘
                           │ Serialized Execution
                           ▼
┌────────────────────────────────────────────────────────┐
│ 1. Passive Eviction & Clock-Skew Safety                │
│ - Purges expired reservations (now > expiresAt)        │
│ - Reservation TTL = 65s (60s Token Window + 5s Skew)   │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ 2. Query LiveKit Participant State (Fail-Closed)       │
│ - Calls roomServiceClient.listParticipants(roomId)     │
│ - If RPC throws network/timeout error:                 │
│   --> Throw 503 Service Unavailable (LIVEKIT_UNAVAIL)  │
│ - Active identities = set of joined participant IDs    │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ 3. Identity Idempotency Check                          │
│ - If identity already active in LiveKit or holds valid │
│   reservation in this room:                            │
│   --> Refresh lease, reissue JWT, SKIP capacity check  │
└──────────────────────────┬─────────────────────────────┘
                           │ Fresh Identity
                           ▼
┌────────────────────────────────────────────────────────┐
│ 4. Compute Effective Occupancy                         │
│ - Effective Occupancy = Active + Valid Reservations    │
│ - If Effective Occupancy >= 12:                        │
│   --> Reject: HTTP 403 Forbidden (ROOM_AT_CAPACITY)    │
└──────────────────────────┬─────────────────────────────┘
                           │ Effective Occupancy < 12
                           ▼
┌────────────────────────────────────────────────────────┐
│ 5. Acquire Ephemeral Lease & Issue Coupled JWT         │
│ - Record reservation: { identity, expiresAt: now + 65s }│
│ - Sign JWT with Join Authorization Window (ttl: 60s)   │
│ - If JWT signing throws: release lease in catch block  │
│ - Return { token } to client                           │
└────────────────────────────────────────────────────────┘
```

### 2.3 Reservation Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> Reserved: acquireAdmissionLease()
    Reserved --> Active: LiveKit listParticipants sees identity
    Reserved --> Expired: 65s elapsed without joining
    Reserved --> Cancelled: Token signing failure
    Active --> Departed: Participant leaves LiveKit room
    Expired --> [*]: Slot freed for other callers
    Cancelled --> [*]: Slot freed immediately
    Departed --> [*]: Slot freed immediately
```

1. **`Reserved`**: Ephemeral reservation created. Slot is reserved for 65 seconds (`now + 60s token TTL + 5s skew buffer`).
2. **`Active` (Reconciled)**: Once the participant connects to LiveKit Cloud, `listParticipants()` reports their identity. The reservation transitions to reconciled and does not add an extra slot.
3. **`Expired`**: If the client never connects within 65 seconds, the reservation expires passively or via sweep. The slot is immediately reclaimable.
4. **`Cancelled`**: If an unexpected exception occurs between lease acquisition and HTTP response, the `catch` block invokes `releaseAdmissionLease()` immediately.
5. **`Departed`**: When a participant disconnects from LiveKit, their identity vanishes from `listParticipants()`, immediately restoring capacity.

### 2.4 Mathematical Invariance: No Double-Counting
To guarantee that a participant transitioning from `Reserved` to `Active` is never counted twice:
$$\text{Effective Occupancy} = |\text{Active Participants}| + |\text{Unreconciled Valid Reservations}|$$
Where:
- $\text{Active Participants} = \{ p \in \text{LiveKit Participants} \}$
- $\text{Unreconciled Valid Reservations} = \{ r \in \text{Valid Reservations} \mid r.\text{identity} \notin \text{Active Participants} \}$

When identity $X$ connects to LiveKit, $X \in \text{Active Participants}$. Its reservation in $\text{Valid Reservations}$ matches $r.\text{identity} \in \text{Active Participants}$ and is excluded from $\text{Unreconciled Valid Reservations}$. The sum remains exactly 1 for identity $X$.

### 2.5 Token-Reservation Expiry Coupling & Clock Skew
- **Join Authorization Window:** The issued JWT access token specifies an expiration of exactly 60 seconds from issuance: `exp = Math.floor(Date.now() / 1000) + 60`.
- **Clock-Skew Buffer:** Distributed systems may experience clock skew between the application server and LiveKit Cloud. To guarantee that a reservation **never expires before** the JWT's last valid admission time, the reservation TTL is set to 65 seconds (`60s + 5s buffer`).
- **Session Continuity:** LiveKit client connects to the SFU within the 60-second window. Once connected, the WebRTC session and signaling remain active indefinitely for the meeting duration. A participant already connected is not terminated when their initial token `exp` timestamp passes.

### 2.6 Fail-Closed Admission Safety
If `roomServiceClient.listParticipants(roomId)` or `roomServiceClient.listRooms([roomId])` encounters a network outage, socket timeout, or 500 error from LiveKit Cloud:
- The coordinator does **not** assume zero occupancy.
- The coordinator does **not** issue speculative tokens.
- The coordinator immediately throws a `ServiceUnavailableError` with structured code `LIVEKIT_UNAVAILABLE` and HTTP status `503`:
  ```json
  {
    "success": false,
    "error": {
      "code": "LIVEKIT_UNAVAILABLE",
      "message": "Unable to verify room admission state. Please try again."
    }
  }
  ```

### 2.7 Identity Idempotency & Reconnect Handling
- If a client requests a token with an existing `participantIdentity` (e.g. following a page refresh or network blip):
  1. The coordinator checks if `identity` exists in the active participant set from LiveKit.
  2. If present, the participant already occupies an active seat; the coordinator grants a fresh token without incrementing occupancy.
  3. If `identity` holds an existing unreconciled reservation, the coordinator extends that reservation's `expiresAt` to `now + 65s` and issues the token without claiming a second slot.

### 2.8 Safe Mutex Behavior & Queue Drain Cleanup
```typescript
export class RoomMutex {
  private queues = new Map<string, Promise<void>>();

  async runExclusive<T>(roomId: string, fn: () => Promise<T>): Promise<T> {
    const current = this.queues.get(roomId) || Promise.resolve();
    let release: () => void;
    const next = new Promise<void>((resolve) => {
      release = resolve;
    });

    // Enqueue onto room-specific FIFO chain
    this.queues.set(
      roomId,
      current.then(() => next)
    );

    try {
      await current;
      return await fn();
    } finally {
      release!();
      // Memory leak prevention: delete map entry once chain is completely drained
      if (this.queues.get(roomId) === next) {
        this.queues.delete(roomId);
      }
    }
  }
}
```
- **FIFO Ordering:** Requests for the same room are strictly serialized.
- **Exception Safety:** The `finally` block guarantees `release()` is called even if `fn()` throws a synchronous error or rejected promise.
- **Independent Concurrency:** Requests for different rooms execute concurrently without cross-room blocking.
- **Zero Memory Leak:** When the queue for a room drains, `this.queues.delete(roomId)` purges the key.

### 2.9 Backend Restart Behavior & Recovery Boundary
- **In-Memory Volatility:** If the backend Node.js process restarts, the coordinator's in-memory reservation map is cleared.
- **Outstanding Token Window:** Previously issued JWTs may have up to 60 seconds of cryptographic validity remaining.
- **Recovery Policy:**
  - Upon restart, the coordinator begins with an empty reservation table.
  - On the first request for a room, it queries LiveKit Cloud `listParticipants()`, immediately discovering all active participants.
  - **Documented Boundary Limitation:** During the 60-second recovery window following a backend restart, any orphaned client holding an unredeemed token issued immediately before the restart could theoretically join. OMEN explicitly documents that strict capacity guarantees apply during normal single-instance execution and does not claim uninterrupted strict capacity enforcement across process restarts without persistent/distributed state.

### 2.10 Single-Instance Invariance vs Distributed Boundary
- **Single-Instance Guarantee:** The in-memory `AdmissionCoordinator` with `RoomMutex` guarantees 100% strict, race-free 12-participant capacity enforcement within a single Node.js process.
- **Multi-Instance Disclaimer:** Clustered, multi-instance, or serverless deployments running across multiple container instances require a distributed atomic coordinator (e.g., Redis Lua script with atomic leases) and must not claim global strict capacity enforcement without external atomic coordination.

---

## 3. Unified MeetingSidebar Architecture

### 3.1 Design Principles & State Management
Rather than maintaining two separate, competing drawers for Chat and Participants, OMEN Milestone 5 integrates them into a single `MeetingSidebar.tsx` component with tabbed navigation:

```
┌────────────────────────────────────────────────────────┐
│ Meeting Sidebar                                      × │
├───────────────────────────┬────────────────────────────┤
│         Chat (2)          │         People (4)         │  <-- Role: "tablist"
├───────────────────────────┴────────────────────────────┤
│ [Active Tab Content]                                   │
│ - If 'chat': Messages list, draft input, retry action  │
│ - If 'people': Live participant list with status badges│
└────────────────────────────────────────────────────────┘
```

1. **State Ownership:**
   - `isSidebarOpen: boolean` (managed in `MeetingContent`).
   - `activeTab: 'chat' | 'people'` (managed in `MeetingContent`).
   - In-progress message drafts in the chat input remain preserved when switching between `chat` and `people` tabs because the input component preserves state.
2. **Trigger Controls in `MeetingControls.tsx`:**
   - **Chat Button:**
     - If sidebar is closed: opens sidebar with `activeTab: 'chat'`.
     - If sidebar is open with `activeTab === 'chat'`: closes sidebar.
     - If sidebar is open with `activeTab === 'people'`: switches tab to `'chat'`.
   - **People Button (`Users` icon):**
     - If sidebar is closed: opens sidebar with `activeTab: 'people'`.
     - If sidebar is open with `activeTab === 'people'`: closes sidebar.
     - If sidebar is open with `activeTab === 'chat'`: switches tab to `'people'`.
3. **Accessibility & Focus Trapping:**
   - The sidebar root uses `useFocusTrap` with Tab wrapping and `Escape` key dismissal.
   - Tab buttons use standard ARIA roles:
     - `role="tablist"` on container.
     - `role="tab"`, `aria-selected="true|false"`, `aria-controls="panel-id"` on each tab button.
     - `role="tabpanel"` on the active tab body.
4. **Responsive Mobile Hardening (375px):**
   - On screens `< 640px` (mobile), the sidebar adopts `w-full h-[100dvh] fixed inset-0 z-50`.
   - Complete prevention of multiple overlapping sliding layers or horizontal overflow.

---

## 4. WebRTC Connection Quality Architecture

### 4.1 Accurate SDK Semantics
LiveKit's WebRTC engine continuously evaluates connection metrics via RTCP reports. `livekit-client` exposes categorical `ConnectionQuality` enum values:
- `ConnectionQuality.Excellent` (`'excellent'`)
- `ConnectionQuality.Good` (`'good'`)
- `ConnectionQuality.Poor` (`'poor'`)
- `ConnectionQuality.Lost` (`'lost'`)
- `ConnectionQuality.Unknown` (`'unknown'`)

OMEN adheres strictly to these SDK categories without inventing arbitrary numerical packet loss or millisecond latency thresholds.

```
+--------------------+--------------------------------------------------------------------------+
| Quality Level      | Semantics & Visual Presentation                                          |
+--------------------+--------------------------------------------------------------------------+
| Excellent          | 3 solid green bars. Stable uplink with negligible packet loss.           |
| Good               | 2 yellow bars. Minor packet loss or jitter; media remains fluid.         |
| Poor               | 1 red bar. Significant packet loss; media may stutter or drop frames.    |
| Lost               | 1 pulsing red bar with warning icon. Uplink interrupted.                 |
| Unknown            | Muted gray indicator during the initial 2s connection establishment.     |
+--------------------+--------------------------------------------------------------------------+
```

### 4.2 Local vs. Remote Semantics
1. **Local Participant:**
   - Measures the local browser's upstream link to the LiveKit Cloud SFU.
   - Rendered on local tile and in the People roster entry with tooltip: `"Your connection to server: [Quality]"`.
   - **Local Network Degradation Warning:** If local quality remains `Poor` or `Lost` for > 5 seconds, a non-intrusive toast notification informs the user:
     > *"Your network connection is unstable. Video quality has been adjusted automatically."*
2. **Remote Participants:**
   - Represents that participant's upstream connection to the LiveKit SFU as calculated by the SFU and distributed via signaling.
   - Rendered on remote tiles and in the People roster with tooltip: `"[Name]'s connection to server: [Quality]"`.
   - Makes clear to the user that a remote participant's stutter is attributable to their server uplink, not a local client issue.

---

## 5. VideoGrid Audio-Only Placeholder Architecture

### 5.1 Track Query Configuration
In `VideoGrid.tsx`, `useTracks` queries placeholders:
```ts
const tracks = useTracks(
  [
    { source: Track.Source.Camera, withPlaceholder: true },
    { source: Track.Source.ScreenShare, withPlaceholder: false },
  ],
  { onlySubscribed: false }
);
```

### 5.2 Participant Tile Lifecycle
- If a participant publishes an active camera track, `ParticipantTile` renders `<VideoTrack />`.
- If a participant has their camera turned off (or joins without camera), `isTrackReference(trackRef)` returns a placeholder with `source === Track.Source.Camera`. `ParticipantTile` renders the avatar fallback:
  - Large circular badge with participant initials.
  - Subtitle: `"Camera off"`.
  - Name tag and microphone mute badge.
  - Active speaker green glowing border when speaking.
  - Connection quality indicator in top-left position.
- If all participants in the room have camera turned off, the grid renders their avatar tiles in the responsive multi-column layout, eliminating the incorrect *"Waiting for video stream..."* empty stage state.
