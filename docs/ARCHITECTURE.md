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
- WebRTC data channels for low-latency in-meeting chat and reactions.

## Key Architectural Principles
- **No Database:** No user rows, no credential storage, no persistent chat logs.
- **Ephemeral Rooms:** Rooms instantiate on participant arrival and tear down upon departure.
- **Environment Isolation:** LiveKit API secrets exist solely on the server side.

